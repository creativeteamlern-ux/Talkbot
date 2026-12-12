(() => {
  // Paste your public scheduling URL here when available.

  const endpoint = document.currentScript?.dataset.endpoint || '/api/talk'
  const host = document.createElement('div')
  document.body.append(host)
  const root = host.attachShadow({mode:'open'})
  root.innerHTML = `<style>
  :host{all:initial;font:15px/1.5 system-ui;color:#eef5ff}
  *{box-sizing:border-box} [hidden]{display:none!important}
  section,#toggle{position:fixed;right:18px;bottom:20px;z-index:2147483646}
  section{bottom:90px;width:min(395px,calc(100vw - 36px));height:min(565px,calc(100dvh - 110px));display:flex;flex-direction:column;background:#101625;border:1px solid #374058;border-radius:25px;box-shadow:0 22px 80px #080d2060;overflow:hidden}
  header,form,footer{display:flex;align-items:center;gap:8px;padding:14px}
  header{border-bottom:1px solid #2c3446}strong,input{flex:1}small{color:#abbad1;font-size:12px}
  select{background:#222d43;color:white;border:0;padding:7px;border-radius:9px}button,input{font:inherit;color:inherit;border:0;border-radius:22px;background:#222d43;padding:10px 14px;cursor:pointer}
  button:hover,button[aria-pressed=true]{background:#385476}button:disabled{opacity:.55}
  #toggle{background:#101625;display:flex;align-items:center;gap:10px;border:1px solid #465069;border-radius:35px;padding:9px 18px 9px 9px;box-shadow:0 6px 22px #070b2130}
  i{display:block;width:36px;height:36px;border-radius:50%;background:radial-gradient(circle at 32% 23%,white,transparent 22%),conic-gradient(#62eade,#6860fc,#ee94fc,#466dfe,#62eade);box-shadow:inset 0 -5px 9px #07104588,0 0 16px #796eff57}
  #toggle[aria-pressed=true] i{animation:pulse 2s infinite alternate}
  @keyframes pulse{to{box-shadow:0 0 17px #5de3ff;transform:scale(.88)}}
  main{flex:1;overflow:auto;padding:18px;overscroll-behavior:contain}
  h2{font-size:24px;line-height:1.2;margin:8px 0}p{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0 16px}
  .user{background:#284467;padding:10px 15px;border-radius:19px 19px 4px 19px;width:fit-content;max-width:90%;margin-left:auto}
  main button{margin:4px 3px 4px 0;font-size:14px;color:#bdf3ed}
  input{min-width:0;cursor:text;font-size:16px}form{padding-bottom:7px}footer{padding-top:0;flex-wrap:wrap}footer button{font-size:12px;padding:6px 10px}#send{background:#a4f4dd;color:#102336}
  nav{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 16px 0;border-top:1px solid #2c3446}
  nav a{color:#a4f4dd;font-size:13px;text-underline-offset:3px}
  @media(max-height:530px){header{padding:4px}header i,nav{display:none}section{bottom:6px;height:calc(100dvh - 12px);z-index:2147483647}}
  </style>
  <section hidden aria-label="Yasin’s AI assistant"><header><i></i><strong>Yasin’s AI assistant</strong><button id="reset">Reset</button><button aria-label="Close assistant" id="close">×</button></header>
  <div style="padding:8px 14px;display:flex;gap:6px"><select style="min-width:0;flex:1" aria-label="Voice" id="voices"></select></div><main aria-live="polite"></main>
  <nav><a href="https://muhammedyasin.vercel.app/" target="_blank" rel="noopener">Design ↗</a><a href="https://muhammedyasinp.vercel.app/" target="_blank" rel="noopener">Software ↗</a><button id="meeting" style="font-size:13px;padding:6px 10px">Request a meeting</button></nav>
  <form><button type="button" id="mic">Speak</button><input aria-label="Message" placeholder="Ask anything…" maxlength="1500" required><button id="send">Send</button></form>
  <footer><button id="sound"></button><small role="status"></small></footer></section>
  <button id="toggle" aria-pressed="false"><i></i><span>AI off</span></button>`
  const $ = selector => root.querySelector(selector)
  const panel = $('section'), log = $('main'), input = $('input'), mic = $('#mic')
  function status(text) {
    $('small').textContent = text
  }
  const Speech = window.MediaRecorder && window.AudioContext && navigator.mediaDevices
  const voice = window.speechSynthesis

  const help={'en-IN':'What would you like help with?','ml-IN':'Ningalkku enthaanu help vendath?','hi-IN':'आपको किस चीज़ में मदद चाहिए?'}
  let flow, loader
  function verifyBooking(sitekey,signal){
    if(!window.turnstile && !loader){
      loader=new Promise((resolve,reject)=>{
        const script=document.createElement('script')
        script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        script.onload=resolve
        script.onerror=()=>{loader=null;reject(Error('Verification unavailable'))}
        document.head.append(script)
      })
    }
    return Promise.resolve(loader).then(()=>new Promise((resolve,reject)=>{
      if(signal.aborted){reject(Error('Stopped'));return}
      const box=document.createElement('div')
      Object.assign(box.style,{position:'fixed',bottom:'100px',right:'24px',zIndex:'2147483647'})
      document.body.append(box)
      let widget
      const done=(ok,value)=>{
        clearTimeout(timeout)
        signal.removeEventListener('abort',abort)
        if(widget!==undefined)window.turnstile.remove(widget)
        box.remove()
        ok?resolve(value):reject(Error('Verification unavailable'))
      }
      const abort=()=>done(false)
      const timeout=setTimeout(abort,90000)
      signal.addEventListener('abort',abort,{once:true})
      try{widget=window.turnstile.render(box,{sitekey,appearance:'interaction-only',callback:t=>done(true,t),'error-callback':abort})}catch{abort()}
    }))
  }
  let openingLanguage
  const lang = {value:'en-IN'}, voices = $('#voices')
  const introductions = {
  "en-IN": {
    "answer": "Muhammed Yasin P. is a mechanical engineer who also works in IT. He designs products, builds connected devices and automates business workflows. What brought you here today, and how can Yasin help?"
  },
  "ml-IN": {
    "answer": "Muhammed Yasin P. oru mechanical engineer aanu. Product design muthal software development, embedded systems, IoT, business automation vare Yasin handle cheyyunnundu. Ningal enthaanu nokkunnathennu onnu parayaamo? Yasinu ningale engane help cheyyaan pattum?",
    "speech": "മുഹമ്മദ് യാസിൻ പി. ഒരു മെക്കാനിക്കൽ എഞ്ചിനീയറാണ്. പ്രോഡക്ട് ഡിസൈൻ മുതൽ സോഫ്റ്റ്‌വെയർ ഡെവലപ്മെന്റ്, എംബെഡഡ് സിസ്റ്റംസ്, ഐ ഓ ടി, ബിസിനസ് ഓട്ടോമേഷൻ വരെ യാസിൻ ഹാൻഡിൽ ചെയ്യുന്നുണ്ട്. നിങ്ങൾ എന്താണ് നോക്കുന്നതെന്ന് ഒന്ന് പറയാമോ? യാസിന് നിങ്ങളെ എങ്ങനെ ഹെൽപ്പ് ചെയ്യാൻ പറ്റും?"
  },
  "hi-IN": {
    "answer": "मुहम्मद यासीन पी. मैकेनिकल इंजीनियर हैं। वे प्रोडक्ट डिज़ाइन, सॉफ्टवेयर, एम्बेडेड सिस्टम और IoT पर काम करते हैं। आप आज यहाँ किस काम से आए हैं और यासीन आपकी कैसे मदद कर सकते हैं?"
  }
}
  const copy = {
    'en-IN':['Meet Muhammed Yasin','I’m Yasin’s AI assistant. What brought you here today, and how can Yasin help?','What does Yasin do?', 'How does his robotic arm work?','I want to automate a workflow','Yasin is a mechanical engineering graduate working across robotics, design and software.','Yasin designed a joystick-controlled robotic arm with an Arduino Nano in 2023.','His work includes Smart CRM and n8n workflow automation.','General chat is unavailable. Ask about Yasin, his robotic arm or automation.'],
    'ml-IN':[
      'Hi, njan Yasinte AI assistant aanu.',
      'Ningal enthaanu nokkunnathennu onnu parayaamo? Yasinu ningale engane help cheyyaan pattum?',
      'Yasin entha cheyyunne?', 'Robotic arm engane work cheyyum?', 'Oru workflow automate cheyyanam',
      'Yasin mechanical designum software automationum cheyyum. Oru example aanu joystick kondu control cheyyunna robotic arm.',
      'Yasin Fusion 360-il design cheytha robotic arm joystickum Arduino Nanoyum use cheythaanu control cheyyunnath.',
      'Yasin Smart CRM-ilum n8n automationilum work cheythittundu. Ningalude team ethokke steps aanu ippo manual aayi cheyyunnath?',
      'Ippo AI reply kittunnilla. Yasinte robotic arm, design, automation ennivaye kurichu chodikkaam.'
    ],
    'hi-IN':['मुहम्मद यासीन से मिलिए','यासीन के प्रोजेक्ट या किसी और विषय पर पूछें। आवाज़ और सवालों के लिए ऑनलाइन सेवाओं का उपयोग होता है। निजी जानकारी साझा न करें।','यासीन क्या करते हैं?', 'रोबोटिक आर्म के बारे में बताइए','ऑटोमेशन के बारे में बताइए','यासीन मैकेनिकल इंजीनियरिंग ग्रेजुएट हैं और रोबोटिक्स, डिज़ाइन और सॉफ्टवेयर पर काम करते हैं।','2023 में यासीन ने जॉयस्टिक और Arduino Nano से नियंत्रित होने वाला रोबोटिक आर्म डिज़ाइन किया।','यासीन ने Smart CRM और n8n से वर्कफ़्लो ऑटोमेशन पर काम किया है।','सामान्य चैट अभी उपलब्ध नहीं है। यासीन के प्रोजेक्ट के बारे में पूछें।']
  }
  let history=[], session, request, timer, generation=0, handsFree=false, reading=false, silent=0
  function loadVoices(){
    const selected=voices.value
    const options=(voice?.getVoices() || []).filter(v=>v.lang.toLowerCase().startsWith(lang.value.slice(0,2)))
    voices.replaceChildren(new Option('Device voice',''))
    for(const v of options) voices.add(new Option(v.name,v.voiceURI))
    const preferred=options.find(v=>/female|veena|heera|kalpana|swara|pallavi|samantha|zira|kavya|lekha|neerja|aditi/i.test(v.name))
    voices.value=options.find(v=>v.voiceURI===selected)?.voiceURI || preferred?.voiceURI || ''
  }
  voice?.addEventListener('voiceschanged',loadVoices)
  function welcome(){
    const words=copy[lang.value]
    log.replaceChildren()
    const title=document.createElement('h2')
    title.textContent=words[0]
    log.append(title)
    message(help[lang.value],'assistant')
    loadVoices()
    status(Speech?'Listening requires mic access':'Type to chat')
  }
  function stop(){
    generation++
    clearTimeout(timer)
    const active=session
    session=null
    active?.abort()
    if(reading) voice?.cancel()
    reading=false
    request?.abort()
    request=null
    $('#send').disabled=false
    handsFree=false
    mic.textContent='Start'
    status('Mic off')
  }
  function listen(){
    if(!handsFree || panel.hidden || request || session || reading) return
    const current=session=new AbortController()
    status('Listening…')
    import('/auto-voice.js').then(({listenOnce})=>{
      if(session!==current)return
      return listenOnce(current.signal,(text,detected)=>{
        if(session!==current)return
        session=null
        const locale={en:'en-IN',hi:'hi-IN',ml:'ml-IN'}[detected]
        if(locale && text.trim().split(/\s+/).length>2)lang.value=locale
        if(text.trim()) ask(text.trim().slice(0,1500))
        else timer=setTimeout(listen,250)
      },()=>{stop();status('Voice unavailable · type to chat')})
    }).catch(()=>{if(session===current){stop();status('Voice unavailable · type to chat')}})
  }
  function start(){
    if(!Speech || panel.hidden || handsFree) return
    handsFree=true
    mic.textContent='Pause'
    listen()
  }
  function setActive(on){
    panel.hidden=!on
    $('#toggle').setAttribute('aria-pressed',String(on))
    $('span').textContent=on?'AI on':'AI off'
    if(on) start()
    else stop()
    window.dispatchEvent(new CustomEvent('talkbotchange',{detail:{active:on}}))
  }
  window.TalkBot={language(value){lang.value=value;lang.onchange()},setActive,toggle:()=>setActive(panel.hidden),hideButton:()=>$('#toggle').hidden=true}
  $('#toggle').onclick=window.TalkBot.toggle
  $('#close').onclick=()=>setActive(false)
  $('#reset').onclick=()=>{stop();flow?.reset();openingLanguage=undefined;lang.value="en-IN";history=[];input.value='';welcome()}
  lang.onchange=()=>{
    window.dispatchEvent(new CustomEvent('talkbotlanguage',{detail:{language:lang.value,openingLanguage}}))
    const resume=handsFree
    stop()
    loadVoices()
    if(!log.querySelector(".user")) welcome()
    if(resume) start()
  }
  mic.hidden=!Speech
  mic.onclick=()=>handsFree?stop():start()
  $('#sound').hidden=true
  mic.textContent='Start'
  window.addEventListener('pagehide',stop)
  const meeting = $('#meeting')
  meeting.textContent='Book a meeting'
  meeting.onclick=()=>ask('Book a meeting')
  function local(q){
    const words=copy[lang.value]
    if(/^(hi|hey|hello|hai|ഹായ്|नमस्ते)[.!? ]*$/iu.test(q)) return help[lang.value]
    if(/robot|\barm\b|റോബോ|रोबोट/i.test(q)) return words[6]
    if(/workflow|crm|automati|ഓട്ടോ|ऑटो/i.test(q)) return words[7]
    if(/yasin|design|യാസി|यासीन/i.test(q)) return introductions[lang.value].answer
    return words[8]
  }
  function message(text,role){
    const p=document.createElement('p')
    p.className=role
    p.textContent=text
    log.append(p)
    log.scrollTop=log.scrollHeight
    return p
  }
  async function ask(text){
    text=text.trim()
    if(!text || request || panel.hidden) return
    const resume=handsFree
    stop()
    handsFree=resume
    mic.textContent=resume?'Pause':'Start'
    status('Thinking…')
    input.value=''
    log.querySelectorAll('button').forEach(b=>b.remove())
    message(text,'user')
    const pending=message('Thinking…','assistant')
    const current=request=new AbortController()
    $('#send').disabled=true
    const messages=[...history.slice(-8),{role:'user',content:text}]
    let answer, spokenReply, whatsapp
    try{
      let result
      if(!flow?.active){
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages,language:lang.value,openingLanguage}),signal:AbortSignal.any([current.signal,AbortSignal.timeout(28000)])})
      if(!response.ok) throw Error()
      result = await response.json()
      }
      const bookingTurn=flow?.active || result?.action==='open_booking'
      if(bookingTurn){
        if(!flow){
          const {bookingFlow}=await import('./booking-chat.mjs')
          flow=bookingFlow(verifyBooking)
        }
        result=await flow.turn({messages,language:result?.language || lang.value,signal:current.signal,start:!flow.active})
        whatsapp=result.whatsapp
      }
      answer = result.answer
      spokenReply = result.speech
      if(request===current && result.language){
        if(!openingLanguage && result.meaningful)openingLanguage=result.language
        lang.value=result.language
        loadVoices()
      }
      if(!answer) throw Error()
      if(request!==current) return
      history=[...messages,{role:'assistant',content:answer.slice(0,3000)}]
      if(bookingTurn && !flow.active)history=[]
      status('Reply ready')
    }catch{
      if(request!==current){pending.textContent='Stopped';return}
      answer=local(text)
      if(answer===introductions[lang.value].answer) spokenReply=introductions[lang.value].speech
      status('Offline profile answers')
    }
    pending.textContent=answer
    if(whatsapp && /^https:\/\/wa\.me\/\d+\?/.test(whatsapp)){
      const link=document.createElement('a')
      link.href=whatsapp;link.textContent='WhatsApp ↗';link.style.color='#a4f4dd';log.append(link)
    }else whatsapp=null
    pending.scrollIntoView({block:'nearest'})
    request=null
    $('#send').disabled=false

    if(whatsapp && (!handsFree || !voice)){location.assign(whatsapp);return}
    if(!handsFree) return
    if(!voice){listen();return}
    if(lang.value==='ml-IN' && !voice.getVoices().some(v=>/^ml[-_]/i.test(v.lang))){
      if(whatsapp){location.assign(whatsapp);return}
      status('Malayalam voice unavailable · text reply')
      timer=setTimeout(listen,2000)
      return
    }
    const id=generation
    reading=true
    const utterance=new SpeechSynthesisUtterance(spokenReply || answer)
    utterance.lang=lang.value
    utterance.voice=voice.getVoices().find(v=>v.voiceURI===voices.value) || null
    utterance.onend=()=>{
      if(generation!==id || !reading) return
      reading=false
      if(whatsapp){location.assign(whatsapp);return}
      timer=setTimeout(listen,400)
    }
    utterance.onerror=()=>{
      if(generation!==id) return
      stop()
      status('Voice unavailable · choose another voice')
    }
    status('Speaking…')
    voice.speak(utterance)
  }
  $('form').onsubmit=e=>{e.preventDefault();ask(input.value)}
  root.addEventListener('keydown',e=>{if(e.key==='Escape')setActive(false)})
  welcome()
})()
