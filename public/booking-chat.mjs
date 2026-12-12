const copy={
  range:['Which day or time range works for you?','Eth divasam allenkil time range aanu convenient?','कौन सा दिन या समय आपके लिए ठीक रहेगा?'],
  empty:['There are no openings in that range.','Aa samayath slot illa.','उस समय कोई स्लॉट खाली नहीं है।'],
  slot:['Would this time work?','Ee time convenient aano?','क्या यह समय आपके लिए ठीक है?'],
  name:['What’s your full name?','Full name parayaamo?','आपका पूरा नाम क्या है?'],
  email:['Which email should receive the confirmation?','Confirmation ayakkaan email parayaamo?','पुष्टि किस ईमेल पर भेजें?'],
  phone:['What’s your WhatsApp number, including the country code?','Country code koode WhatsApp number parayaamo?','कंट्री कोड सहित आपका WhatsApp नंबर क्या है?'],
  kind:['Is this for you personally or for a company?','Ithu personal project aano, companykku vendiyaano?','यह आपके लिए है या किसी कंपनी के लिए?'],
  company:['What’s the company name?','Company name enthaanu?','कंपनी का नाम क्या है?'],
  subject:['What would you like to discuss with Yasin?','Yasinumaayi enthaanu discuss cheyyendath?','आप यासीन से किस बारे में बात करना चाहेंगे?'],
  brief:['What should Yasin know about the project before the meeting?','Meetinginu munpu projectine kurichu Yasin enthaanu ariyendath?','मीटिंग से पहले यासीन को प्रोजेक्ट के बारे में क्या जानना चाहिए?'],
  review:['Is everything correct? Say “confirm” to book, or tell me what to change.','Details correct aano? Book cheyyaan “confirm” ennu parayuka, allenkil correction parayuka.','क्या विवरण सही हैं? बुक करने के लिए “पुष्टि करें” कहें या बदलाव बताएं।'],
  sent:['Booked. The confirmation email was sent.','Meeting book aayi. Confirmation email ayachu.','मीटिंग बुक हो गई। पुष्टि ईमेल भेज दिया गया है।'],
  queued:['Booked. Your confirmation email is queued.','Meeting book aayi. Confirmation email ayakkaan queue-il aanu.','मीटिंग बुक हो गई। पुष्टि ईमेल भेजना बाकी है।'],
  retry:['I couldn’t verify the result. Say “retry” to check again.','Result verify cheyyaan pattiyilla. Veendum nokkaan “retry” ennu parayaamo?','नतीजे की पुष्टि नहीं हो सकी। फिर से जाँचने के लिए “retry” कहें।'],
  setup:['Calendar booking is awaiting setup.','Calendar booking setup poorthiyaayittilla.','कैलेंडर बुकिंग का सेटअप अभी बाकी है।'],
  canceled:['I’ve stopped scheduling.','Scheduling nirthi.','बुकिंग प्रक्रिया रोक दी गई है।'],
  taken:['That slot was just taken.','Aa slot ippo book aayi.','वह स्लॉट अभी किसी और ने बुक कर लिया।']
}
const spokenMalayalam={
  range:'ഏത് ദിവസമോ സമയമോ ആണ് സൗകര്യം?',empty:'ആ സമയത്ത് സ്ലോട്ട് ഇല്ല.',slot:'ഈ സമയം സൗകര്യമാണോ?',
  name:'ഫുൾ നെയിം പറയാമോ?',email:'കൺഫർമേഷൻ അയക്കാൻ ഇമെയിൽ പറയാമോ?',phone:'കൺട്രി കോഡ് കൂടെ വാട്സ്ആപ്പ് നമ്പർ പറയാമോ?',
  kind:'ഇത് പേഴ്സണൽ പ്രോജക്ട് ആണോ, കമ്പനിക്ക് വേണ്ടിയാണോ?',company:'കമ്പനി നെയിം എന്താണ്?',
  subject:'യാസിനുമായി എന്താണ് ഡിസ്കസ് ചെയ്യേണ്ടത്?',brief:'മീറ്റിങ്ങിനു മുൻപ് പ്രോജക്ടിനെ കുറിച്ച് യാസിൻ എന്താണ് അറിയേണ്ടത്?',
  review:'ഡീറ്റെയിൽസ് കറക്ട് ആണോ? ബുക്ക് ചെയ്യാൻ കൺഫേം എന്ന് പറയുക, അല്ലെങ്കിൽ കറക്ഷൻ പറയുക.',
  sent:'മീറ്റിംഗ് ബുക്ക് ആയി. കൺഫർമേഷൻ ഇമെയിൽ അയച്ചു.',queued:'മീറ്റിംഗ് ബുക്ക് ആയി. കൺഫർമേഷൻ ഇമെയിൽ അയക്കാൻ ക്യൂവിലാണ്.',
  retry:'റിസൾട്ട് വെരിഫൈ ചെയ്യാൻ പറ്റിയില്ല. വീണ്ടും നോക്കാൻ റീട്രൈ എന്ന് പറയാമോ?',setup:'കലണ്ടർ ബുക്കിംഗ് സെറ്റപ്പ് പൂർത്തിയായിട്ടില്ല.',
  canceled:'ഷെഡ്യൂളിംഗ് നിർത്തി.',taken:'ആ സ്ലോട്ട് ഇപ്പോൾ ബുക്ക് ആയി.'
}
const confirm=/^(?:yes(?: please)?|confirm(?: it| booking)?|book it|confirm cheyyu|confirm cheyyam|കൺഫേം|കൺഫേം ചെയ്യൂ|റീട്രൈ|कन्फर्म करें|haan|go ahead|sure|okay|ok|athe|sheri|ശരി|അതെ|कन्फर्म|हाँ|हां|पुष्टि करें|बुक करें|retry)[.!?,\s]*$/iu
const yesSlot=text=>confirm.test(text) || /^(?:works for me|that works|haan|theek hai|ठीक है)[.!?,\s]*$/iu.test(text)
const dateValue=v=>typeof v==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v)?Date.parse(v):NaN
const zone=Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'
export function bookingFlow(challenge){
  let draft,lang
  const say=key=>copy[key][lang==='ml-IN'?1:lang==='hi-IN'?2:0]
  function result(answer,extra={}){
    let speech=answer
    if(lang==='ml-IN')for(const [key,wording] of Object.entries(spokenMalayalam))speech=speech.replace(copy[key][1],wording)
    if(draft?.fields.phone)speech=speech.replace(draft.fields.phone,[...draft.fields.phone].join(' '))
    return {answer,speech,language:lang,...extra}
  }
  function when(){
    return [...new Set([zone,...(['Asia/Calcutta','Asia/Kolkata'].includes(zone)?[]:['Asia/Kolkata'])])].map(z=>
      new Intl.DateTimeFormat(lang==='hi-IN'?'hi-IN':'en-IN',{timeZone:z,dateStyle:'medium',timeStyle:'short'}).format(draft.time)+' ('+z+')').join(' / ')+' · '+draft.minutes+' min'
  }
  async function api(name,data,signal){
    const r=await fetch('/api/'+name,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal}:{signal})
    if(!r.ok)throw Object.assign(Error(),{code:r.status})
    return r.json()
  }
  function details(){
    const f=draft.fields
    for(const key of ['name','email','phone','subject','brief','kind',...(f.kind==='business'?['company']:[])]){
      if(!f[key]){draft.stage='details';draft.pending=key;return result(say(key))}
    }
    draft.stage='review'
    return result([when(),f.name,f.email,f.phone,f.subject,f.brief,f.kind==='business'?f.company:'',say('review')].filter(Boolean).join('\n'))
  }
  async function offer(signal,earliest=false){
    const list=await api('slots',{from:draft.from,to:draft.to,minutes:draft.minutes},signal)
    const time=(!earliest && list.times.find(t=>new Date(t).getHours()>=9 && new Date(t+draft.minutes*60000-1).getHours()<18)) || list.times[0]
    if(!time){draft.stage='range';return result([say('empty'),...(list.reasons||[]),say('range')].join(' '))}
    draft.time=time;draft.stage='slot'
    return result(when()+'. '+say('slot'))
  }
  async function reserve(signal){
    // Preserve the same payload and key across uncertain responses.
    draft.stage='retry'
    const f=draft.fields
    const token=await challenge(draft.siteKey,signal)
    let r
    try{
      r=await api('book',{...f,business:f.kind==='business',summary:f.kind==='business'?f.brief:'',zone,time:draft.time,minutes:draft.minutes,id:draft.id,token},signal)
    }catch(e){
      if(e.code!==409)throw e
      draft.id=crypto.randomUUID().replaceAll('-','');draft.stage='range'
      return result(say('taken')+' '+say('range'))
    }
    if(!r.ref)throw Error()
    const answer=say(r.emailSent?'sent':'queued')+' '+when()+' · TB-'+r.ref
    draft=null
    return result(answer,{whatsapp:r.whatsapp})
  }
  return {
    get active(){return !!draft},
    reset(){draft=null},
    async turn({messages,language,signal,start}){
      lang=language
      const text=messages.at(-1).content.trim()
      try{
        if(start){
          const cfg=await api('settings',null,signal)
          if(!cfg.enabled)return result(say('setup'))
          draft={fields:{},stage:'opening',siteKey:cfg.siteKey,id:crypto.randomUUID().replaceAll('-',''),minutes:30,from:Date.now(),to:Date.now()+7*86400000}
        }
        if(draft.stage==='retry')return confirm.test(text)?await reserve(signal):result(say('retry'))
        if(draft.stage==='review' && confirm.test(text))return await reserve(signal)
        if(draft.stage==='slot' && yesSlot(text))return details()
        const p=await api('booking-intent',{messages,language,stage:draft.stage,pending:draft.pending,zone,minutes:draft.minutes,now:new Date().toLocaleString('sv-SE',{timeZone:zone})},signal)
        if(['en-IN','hi-IN','ml-IN'].includes(p.language))lang=p.language
        if(p.intent==='cancel'){draft=null;return result(say('canceled'))}
        const f=p.fields||{}
        for(const k of ['name','email','phone','subject','brief','kind','company']){
          if(typeof f[k]!=='string' || !f[k].trim())continue
          let v=f[k].trim().slice(0,k==='subject'?120:900)
          if(k==='phone')v=v.replace(/[\s()-]/g,'')
          if(k==='email' && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(v) || k==='phone' && !/^\+[1-9]\d{6,14}$/.test(v) || k==='kind' && !['individual','business'].includes(v)){delete draft.fields[k];continue}
          draft.fields[k]=v
        }
        const a=dateValue(p.from), b=dateValue(p.to)
        const changed=[15,30,45,60,90].includes(p.minutes) && p.minutes!==draft.minutes
        if(changed)draft.minutes=p.minutes
        if(p.from || p.to){
          if(!(b>Math.max(a,Date.now()) && b-a<=32*86400000)){draft.stage='range';return result(say('range'))}
          draft.from=a;draft.to=b;return await offer(signal,true)
        }
        if(['decline_slot','change_time'].includes(p.intent) || draft.stage==='range'){draft.stage='range';return result(say('range'))}
        if(changed || draft.stage==='opening')return await offer(signal)
        if(draft.stage==='slot')return result(when()+'. '+say('slot'))
        return details()
      }catch(e){if(signal.aborted)throw e;return result(say('retry'))}
    }
  }
}
