(() => {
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
  </style>
  <section hidden aria-label="Yasin’s AI assistant"><header><i></i><strong>Talk Bot</strong><button id="reset">Reset</button><button aria-label="Close assistant" id="close">×</button></header>
  <div style="padding:8px 14px;display:flex;gap:6px"><select aria-label="Language" id="lang"><option value="en-IN">English</option><option value="ml-IN">മലയാളം</option><option value="hi-IN">हिन्दी</option></select><select style="min-width:0;flex:1" aria-label="Voice" id="voices"></select></div><main aria-live="polite"></main>
  <form><button type="button" id="mic">Speak</button><input aria-label="Message" placeholder="Ask anything…" maxlength="1500" required><button id="send">Send</button></form>
  <footer><button id="sound"></button><small role="status"></small></footer></section>
  <button id="toggle" aria-pressed="false"><i></i><span>AI off</span></button>`
  const $ = selector => root.querySelector(selector)
  function status(text) {
  const element = root.querySelector('small')
  if (element) {
    element.textContent = text
  }
}
  const panel = $('section'), log = $('main'), input = $('input'), mic = $('#mic')
  function status(text) {
    $('small').textContent = text
  }
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
  const voice = window.speechSynthesis

  const lang = $('#lang'), voices = $('#voices')
  const copy = {
    'en-IN':['Meet Muhammed Yasin','Ask about his engineering and software projects or any other topic. Voice uses browser services. Questions go to cloud services. Avoid private details.','What does Yasin do?', 'Show me his robotic arm','Tell me about automation','Yasin is a mechanical engineering graduate working across robotics, design and software.','Yasin designed a joystick-controlled robotic arm with an Arduino Nano in 2023.','His work includes Smart CRM and n8n workflow automation.','General chat is unavailable. Ask about Yasin, his robotic arm or automation.'],
    'ml-IN':['മുഹമ്മദ് യാസിനെ പരിചയപ്പെടാം','യാസിന്റെ പ്രോജക്ടുകളെക്കുറിച്ചോ മറ്റേതെങ്കിലും വിഷയത്തെക്കുറിച്ചോ ചോദിക്കാം. ശബ്ദത്തിനും ചോദ്യങ്ങൾക്കും ഓൺലൈൻ സേവനങ്ങൾ ഉപയോഗിക്കുന്നു. സ്വകാര്യ വിവരങ്ങൾ പങ്കിടരുത്.','യാസിൻ എന്താണ് ചെയ്യുന്നത്?', 'റോബോട്ടിക് കൈയെക്കുറിച്ച് പറയൂ','ഓട്ടോമേഷനെക്കുറിച്ച് പറയൂ','മെക്കാനിക്കൽ എൻജിനീയറിങ് ബിരുദധാരിയായ യാസിൻ റോബോട്ടിക്സ്, ഡിസൈൻ, സോഫ്റ്റ്‌വെയർ എന്നീ മേഖലകളിൽ പ്രവർത്തിക്കുന്നു.','2023ൽ യാസിൻ ജോയ്സ്റ്റിക്കും ആർഡുവിനോ നാനോയും ഉപയോഗിച്ച് നിയന്ത്രിക്കുന്ന റോബോട്ടിക് കൈ രൂപകൽപ്പന ചെയ്തു.','സ്മാർട്ട് സിആർഎം, എൻ8എൻ ഉപയോഗിച്ചുള്ള ഓട്ടോമേഷൻ എന്നിവയിൽ യാസിൻ പ്രവർത്തിച്ചിട്ടുണ്ട്.','പൊതുവായ ചോദ്യങ്ങൾക്ക് ഇപ്പോൾ മറുപടി നൽകാൻ കഴിയുന്നില്ല. യാസിന്റെ പ്രോജക്ടുകളെക്കുറിച്ച് ചോദിക്കാം.'],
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
    message(words[1],'assistant')
    for(const label of words.slice(2,5)){
      const button=document.createElement('button')
      button.textContent=label
      button.onclick=()=>ask(label)
      log.append(button)
    }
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
    const current=session=new Speech()
    current.lang=lang.value
    current.onresult=e=>{
      if(current!==session) return
      silent=0
      const text=e.results[0][0].transcript.trim()
      if(text) ask(text.slice(0,1500))
    }
    current.onerror=e=>{
      if(current!==session || e.error==='no-speech') return
      stop()
      status('Mic stopped · '+e.error)
    }
    current.onend=()=>{
      if(current!==session) return
      session=null
      timer=setTimeout(listen,Math.min(2500,350*(++silent)))
    }
    try{current.start();status('Listening…')}catch{stop();status('Tap Start to retry')}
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
  $('#reset').onclick=()=>{stop();history=[];input.value='';welcome()}
  lang.onchange=()=>{
    const resume=handsFree
    stop()
    loadVoices()
    if(!history.length) welcome()
    if(resume) start()
  }
  mic.hidden=!Speech
  mic.onclick=()=>handsFree?stop():start()
  $('#sound').hidden=true
  mic.textContent='Start'
  window.addEventListener('pagehide',stop)
  function local(q){
    const words=copy[lang.value]
    if(/robot|arm|റോബോ|रोबोट/i.test(q)) return words[6]
    if(/workflow|crm|automati|ഓട്ടോ|ऑटो/i.test(q)) return words[7]
    if(/yasin|യാസി|यासीन/i.test(q)) return words[5]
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
    let answer
    try{
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages,language:lang.value}),signal:AbortSignal.any([current.signal,AbortSignal.timeout(28000)])})
      if(!response.ok) throw Error()
      answer=(await response.json()).answer
      if(!answer) throw Error()
      if(request!==current) return
      history=[...messages,{role:'assistant',content:answer.slice(0,3000)}]
      status('Reply ready')
    }catch{
      if(request!==current){pending.textContent='Stopped';return}
      answer=local(text)
      status('Offline profile answers')
    }
    pending.textContent=answer
    pending.scrollIntoView({block:'nearest'})
    request=null
    $('#send').disabled=false

    if(!handsFree) return
    if(!voice){listen();return}
    const id=generation
    reading=true
    const utterance=new SpeechSynthesisUtterance(answer)
    utterance.lang=lang.value
    utterance.voice=voice.getVoices().find(v=>v.voiceURI===voices.value) || null
    utterance.onend=()=>{
      if(generation!==id || !reading) return
      reading=false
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
