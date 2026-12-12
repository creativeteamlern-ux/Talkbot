const $=id=>document.getElementById(id)
const zone=Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'
const fmt=(time,tz)=>new Intl.DateTimeFormat('en-GB',{timeZone:tz,dateStyle:'medium',timeStyle:'short'}).format(time)
const slotLabel=(time,minutes)=>[...new Set([zone,'Asia/Kolkata'])].map(tz=>fmt(time,tz)+' – '+fmt(time+minutes*60000,tz)+' '+tz).join(' · ')
const dateInput=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const today=dateInput(new Date())
const later=new Date()
later.setDate(later.getDate()+6)
$('from').min=$('to').min=today
$('from').value=today
$('to').value=dateInput(later)
$('zone').textContent='Online meeting · Your time zone is '+zone+'. Yasin uses India time.'
let selected,client,key,widget,revision=0,config
const status=text=>$('status').textContent=text
function stage(id){
  for(const name of ['schedule','details','review','done'])$(name).hidden=name!==id
  window.scrollTo(0,0)
}
async function api(path,data){
  const r=await fetch('/api/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
  const v=await r.json()
  if(!r.ok)throw Object.assign(Error(v.error||'Please retry.'),{code:r.status})
  return v
}
function times(list,limit){
  const box=$('choices')
  box.replaceChildren()
  for(const [i,t] of list.slice(0,limit).entries()){
    const l=document.createElement('label'),r=document.createElement('input')
    r.name='slot';r.type='radio';r.checked=i===0
    r.onchange=()=>selected=t
    l.append(r,' '+slotLabel(t,+$('minutes').value))
    box.append(l)
  }
  if(list.length>limit){
    const more=document.createElement('button')
    more.className='quiet';more.textContent='Show more times'
    more.onclick=()=>{times(list,limit+12);selected=list[0]}
    box.append(more)
  }
}
async function load(preferDay){
  const id=++revision
  $('accept').disabled=true
  $('choices').replaceChildren()
  try{
    if(!config?.enabled)throw Error('Calendar booking is awaiting setup. Contact Yasin through his portfolio.')
    const start=new Date($('from').value+'T00:00:00'),end=new Date($('to').value+'T00:00:00')
    end.setDate(end.getDate()+1)
    if(!(+end>+start)||end-start>32*86400000)throw Error('Choose a range of up to 31 days.')
    status('Checking Google Calendar…')
    const result=await api('slots',{from:+start,to:+end,minutes:+$('minutes').value})
    if(id!==revision)return
    const all=result.times
    if(!all.length){status('No openings in this range. '+result.reasons.join(' '));$('range').hidden=false;return}
    const preferred=all.find(t=>new Date(t).getHours()>=9 && new Date(t+ +$('minutes').value*60000-1).getHours()<18)
    const list=preferDay&&preferred?[preferred,...all.filter(t=>t!==preferred)]:all
    selected=list[0]
    times(list,preferDay?1:8)
    $('accept').disabled=false
    status(preferDay?'Would this time work for you?':'Available times, earliest first.')
  }catch(e){if(id===revision)status(e.message)}
}
$('exact').onsubmit=async e=>{
  e.preventDefault()
  const from=new Date($('at').value).getTime(), minutes=+$('minutes').value
  if(from<Date.now() || from%900000){status('Choose a future time on a quarter hour.');return}
  const id=++revision
  $('accept').disabled=true
  try{
    const r=await api('slots',{from,to:from+minutes*60000,minutes})
    if(id!==revision)return
    times(r.times,1)
    selected=r.times[0]
    $('accept').disabled=!selected
    status(selected?'This time is available. Would this work?':r.reasons.join(' '))
  }catch(err){if(id===revision)status(err.message)}
}
$('other').onclick=()=>{$('range').hidden=false;$('from').focus()}
$('range').onsubmit=e=>{e.preventDefault();load(false)}
$('minutes').onchange=()=>load($('range').hidden)
$('accept').onclick=()=>{stage('details');status('');$('chosen').textContent=slotLabel(selected,+$('minutes').value)}
$('reschedule').onclick=()=>{stage('schedule');load(false)}
const form=$('client')
form.elements.kind.onchange=()=>{
  const business=form.elements.kind.value==='business'
  $('company').hidden=!business
  form.elements.company.required=business
}
form.onsubmit=async e=>{
  e.preventDefault()
  const d=Object.fromEntries(new FormData(form))
  client={...d,business:d.kind==='business',zone,time:selected,minutes:+$('minutes').value}
  key=crypto.randomUUID().replaceAll('-','')
  $('fields').disabled=true
  try{
    $('summary').value=d.brief
    if(client.business){
      status('Preparing your business summary…')
      try{$('summary').value=(await api('brief',{brief:d.brief})).summary}catch{}
    }
    $('b2b').hidden=!client.business
    $('preview').textContent=[slotLabel(selected,client.minutes),d.name,d.phone,d.email,d.subject,client.business?d.company:'',d.brief].filter(Boolean).join('\n')
    stage('review');status('Confirm to reserve this time and receive an email.')
    if(window.turnstile && widget===undefined)widget=turnstile.render('#challenge',{sitekey:config.siteKey})
  }finally{$('fields').disabled=false}
}
$('edit').onclick=()=>{stage('details');status('')}
$('confirm').onclick=async()=>{
  const token=window.turnstile?.getResponse(widget)
  if(!token){status('Complete the verification first. If it is missing, reload the page.');return}
  if(client.business && !$('summary').value.trim()){status('Enter a short business summary.');return}
  $('confirm').disabled=$('edit').disabled=true
  status('Reserving your time…')
  try{
    const r=await api('book',{...client,id:key,token,summary:client.business?$('summary').value.trim():''})
    $('receipt').textContent=[r.subject,slotLabel(r.start,(r.end-r.start)/60000),'TB-'+r.ref,r.emailSent?'Confirmation email sent.':'Email confirmation queued.'].join('\n')
    if(r.meet){$('meet').href=r.meet;$('meet').hidden=false}
    $('wa').href=r.whatsapp
    stage('done');status('')
  }catch(e){
    turnstile.reset(widget)
    if(e.code===409){stage('schedule');await load(false);status('That slot was just taken. Choose another time.')}
    else status(e.message+' Retry this confirmation to check the same booking.')
  }finally{$('confirm').disabled=$('edit').disabled=false}
}
try{
  config=await api('settings')
  if(config.enabled){
    const script=document.createElement('script')
    script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.onload=()=>turnstile.ready(()=>{if(!$('review').hidden && widget===undefined)widget=turnstile.render('#challenge',{sitekey:config.siteKey})})
    document.head.append(script)
  }
  await load(true)
}catch{status('Booking is temporarily unavailable. Please try again.')}
