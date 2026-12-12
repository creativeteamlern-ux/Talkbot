// Deploy as the calendar owner. Enable the advanced Google Calendar service.
const STEP = 15 * 60000
function properties(){return PropertiesService.getScriptProperties()}
function jsonResult(value){return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON)}
function doPost(e){
  try {
    const p=JSON.parse(e.postData.contents)
    if(!properties().getProperty('SECRET') || p.secret!==properties().getProperty('SECRET')) throw Error('Unauthorized')
    return jsonResult(p.action==='slots' ? slots(p) : book(p))
  } catch(err){return jsonResult({error:['Slot taken','Invalid request','Calendar busy; please retry'].includes(err.message)?err.message:'Calendar unavailable. Please retry.'})}
}
function check(value){if(!value) throw Error('Invalid request')}
function calendars(){return (properties().getProperty('CALENDARS') || 'primary').split(',').map(s=>s.trim())}
function dateOf(eventTime,zone){
  if(eventTime.dateTime) return Date.parse(eventTime.dateTime)
  return Utilities.parseDate(eventTime.date,zone,'yyyy-MM-dd').getTime()
}
function blocks(start,end){
  const result=[]
  for(const id of calendars()){
    let token
    do{
      const page=Calendar.Events.list(id,{timeMin:new Date(start).toISOString(),timeMax:new Date(end).toISOString(),singleEvents:true,maxResults:2500,pageToken:token})
      for(const e of page.items || []){
        if(e.status==='cancelled' || e.transparency==='transparent' || e.attendees?.some(a=>a.self && a.responseStatus==='declined')) continue
        const reason=e.description?.match(/^Public reason:\s*([^\r\n<]{1,160})/im)?.[1]
        result.push({a:dateOf(e.start,page.timeZone),b:dateOf(e.end,page.timeZone),reason:e.extendedProperties?.private?.talkbot?'':reason})
      }
      token=page.nextPageToken
    }while(token)
  }
  return result
}
function duration(p){check([15,30,45,60,90].includes(p.minutes));return p.minutes*60000}
function slots(p){
  const a=Math.max(Date.now(),Number(p.from)), b=Number(p.to), length=duration(p)
  check(Number.isFinite(a)&&Number.isFinite(b)&&b>a&&b-a<=32*86400000+60000)
  const busy=blocks(a,b), times=[], reasons=new Set()
  for(let t=Math.ceil(a/STEP)*STEP;t+length<=b;t+=STEP){
    const overlap=busy.find(e=>e.a<t+length && e.b>t)
    if(!overlap)times.push(t)
    else reasons.add(overlap.reason || 'There is a scheduled meeting at that time.')
  }
  return {times,reasons:times.length?[]:Array.from(reasons).slice(0,3)}
}
function book(p){
  check(p.action==='book' && /^[a-f0-9]{32}$/.test(p.id))
  const fields=['name','phone','email','subject','brief','zone']
  if(p.business)fields.push('company','summary')
  fields.forEach(k=>check(typeof p[k]==='string' && p[k].trim() && p[k].length<=900))
  check(/^\+[1-9]\d{6,14}$/.test(p.phone)&&/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(p.email)&&p.subject.length<=120)
  const length=duration(p), t=Number(p.time)
  check(Number.isFinite(t)&&t%STEP===0)
  Utilities.formatDate(new Date(t),p.zone,'yyyy')
  const id='b'+p.id, cal=calendars()[0], lock=LockService.getScriptLock()
  if(!lock.tryLock(20000))throw Error('Calendar busy; please retry')
  try{
    let event
    try{event=Calendar.Events.get(cal,id)}catch(err){if(!/not found|404/i.test(String(err))) throw err}
    if(!event){
      check(t>Date.now())
      if(blocks(t,t+length).length)throw Error('Slot taken')
      const info={talkbot:'1',email:p.email,zone:p.zone,mail:'pending'}
      const details=fields.map(k=>k+' — '+p[k]).join('\n')
      const entry={id,summary:p.subject,description:details,visibility:'private',start:{dateTime:new Date(t).toISOString()},end:{dateTime:new Date(t+length).toISOString()},extendedProperties:{private:info}}
      const allowed=Calendar.Calendars.get(cal).conferenceProperties?.allowedConferenceSolutionTypes || []
      if(allowed.includes('hangoutsMeet'))entry.conferenceData={createRequest:{requestId:p.id,conferenceSolutionKey:{type:'hangoutsMeet'}}}
      event=Calendar.Events.insert(entry,cal,{conferenceDataVersion:1})
    }
    check(event.status!=='cancelled' && event.extendedProperties?.private?.email===p.email)
    return receipt(event,cal)
  }finally{lock.releaseLock()}
}
function receipt(e,cal){
  const info=e.extendedProperties.private,ref=e.id.slice(1,13).toUpperCase()
  const start=new Date(e.start.dateTime),end=new Date(e.end.dateTime)
  const when=z=>Utilities.formatDate(start,z,'EEE, dd MMM yyyy HH:mm')+' – '+Utilities.formatDate(end,z,'dd MMM HH:mm')+' ('+z+')'
  const meet=e.hangoutLink || e.conferenceData?.entryPoints?.find(p=>p.entryPointType==='video')?.uri || ''
  if(info.mail!=='sent' && e.conferenceData?.createRequest?.status?.statusCode!=='pending'){
    try{
      if(!GmailApp.search('in:sent subject:"TB-'+ref+'"',0,1).length){
        GmailApp.sendEmail(info.email,'Meeting confirmed | TB-'+ref,[e.summary,when(info.zone),...(info.zone==='Asia/Kolkata'?[]:[when('Asia/Kolkata')]),meet].filter(Boolean).join('\n'))
      }
      Calendar.Events.patch({extendedProperties:{private:{...info,mail:'sent'}}},cal,e.id)
      info.mail='sent'
    }catch(err){ /* Retry from the owner-authorized scheduled task. */ }
  }
  return {ref,subject:e.summary,start:+start,end:+end,zone:info.zone,meet,emailSent:info.mail==='sent'}
}
function retryConfirmations(){
  const lock=LockService.getScriptLock()
  if(!lock.tryLock(1000))return
  try{
    const cal=calendars()[0],page=Calendar.Events.list(cal,{privateExtendedProperty:'mail=pending',maxResults:50})
    for(const e of page.items || [])if(e.extendedProperties?.private?.talkbot && e.status!=='cancelled')receipt(e,cal)
  }finally{lock.releaseLock()}
}
function setup(){
  const props=properties()
  if(!props.getProperty('SECRET'))props.setProperty('SECRET',Utilities.getUuid()+Utilities.getUuid())
  Calendar.Calendars.get(calendars()[0])
  GmailApp.getAliases()
  if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='retryConfirmations'))ScriptApp.newTrigger('retryConfirmations').timeBased().everyMinutes(5).create()
}
