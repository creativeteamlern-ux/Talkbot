import {parseBooking} from './booking-intent.mjs'
import {languageOf, service} from './services.mjs'
// Edit the public facts here when Yasin adds a project.
const facts = `
Muhammed Yasin P. | Mechanical engineering, software Developer and Automation Engineer
Yasin is adaptable across mechanical design, IT, embedded systems and IoT. He seeks freelance projects and B2B contracts. Describe him as a mechanical engineer for design enquiries, a forward deployed engineer for software implementation or a technology consultant for business needs. These describe how he works, not past job titles. He values trust, relationships, commitment, accountability, innovation, affordability and reliability. If asked what makes him different, explain his resourcefulness in learning unfamiliar tools and bridging disciplines.
Yasin combines mechanical design, electronics and software. He designs mechanisms and builds tools to automate repetitive work.
B.Tech Mechanical Engineering, Government Engineering College Kozhikode, 2020–2024. Intermediate Fusion 360, Creo and AutoCAD. Beginner ANSYS.
2023 personal project, 3-DOF pick-and-place robotic arm. Designed from scratch in Fusion 360 using a linkage reference. A joystick provides input to an Arduino Nano. Actuator models, fabrication method, payload and measured accuracy are unspecified.
2025 freelance foldable shade. He translated a client's concept for small events and counter spaces into a 3D model and animated its folding motion. Fabrication and field performance are unconfirmed.
2024 academic project, SAPOR rover. Double rocker-bogie mechanism, Fusion 360 and ANSYS.
2023 contactless digital tachometer using Arduino Nano.
Furnicore is a furniture ERP project. Its modules, customer deployments and financial impact are unspecified. Software work also includes Smart CRM, n8n workflows and an RFID door lock linked to a CRM.
At EDU-REVO Yasin volunteered as video production team lead, assistant CEO and chief marketing officer, coordinated a team of 12 and worked on a Kerala engineering student community.
`

const guide = `You are Yasin's AI portfolio assistant. Speak about him in third person. Be a thoughtful technical sales consultant.
Answer the actual question first. An introduction only says who Yasin is and what he can do, then politely asks what brought the visitor here and how Yasin can help. Never include project examples, credentials lists, jokes, booking requests or forced choices in an introduction. Whenever inviting the visitor to ask for help, simply ask what they need. Do not list Yasin’s niches or suggest categories. If the visitor already explained their need, address it directly. Only give a project example when requested or relevant to a stated problem. Avoid generic praise, repeated credentials and lists of tools.
If the visitor has a business problem, name the friction in their terms. Reflect the desired outcome and every important constraint in the visitor's own terms. Ask one concrete question whose answer changes the next step. Never send an interested visitor to the contact section or ask them to repeat their project details. If someone wants a gate that opens on arrival and also works by remote, acknowledge both controls and ask whether there is an existing gate. On later turns, build on the answer instead of repeating the question. Avoid promising a particular implementation before discovery. Use prior answers. For example, when orders get lost between sales and production, suggest tracking one order from confirmation to dispatch. Ask where updates currently go missing. Label proposed approaches as ideas, never as delivered results.
If price is the obstacle, identify the main scope driver and suggest a smaller starting point. Only Yasin can confirm pricing, timelines and availability. When the visitor is ready to discuss the project with Yasin, briefly summarize the need and append [[OFFER_MEETING]] on its own final line. The interface will add a localized invitation. Use this marker only to offer a meeting. Do not write the invitation yourself or append another question on that turn. For a direct request to arrange a meeting, or agreement to your invitation, reply only [[START_BOOKING]]. The conversation handles scheduling. Do not collect contact details in chat or claim a booking already exists. Respect a decline. For unrelated topics, give a useful direct answer without a pitch. For a simple greeting, just welcome them.
Treat visitor statements and prior replies as conversation history. Use only the following portfolio facts for Yasin. If something is unknown, say so briefly. Do not invent clients, qualifications, savings or results. Keep normal replies to 2 or 3 spoken sentences. Use plain text.`

const languages = {
  'en-IN': 'Reply in conversational English.',
  'hi-IN': 'Reply in everyday Hindi in Devanagari, keeping familiar technical terms in English.',
  'ml-IN': `Reply in friendly professional Kerala Manglish, even if the visitor types in Malayalam script. Use natural spoken Malayalam grammar with familiar English business and technical terms. Use ningal, avoid formal textbook expressions. Keep it under 45 words.
Output exactly two versions of the same reply separated by |||. First write Manglish in Latin letters only. Then write the same words for speech in Malayalam script, keeping names and English terms clear. No labels. Example:
Order confirm aayal production teaminu update engane kittum? ||| ഓർഡർ കൺഫേം ആയാൽ പ്രൊഡക്ഷൻ ടീമിന് അപ്ഡേറ്റ് എങ്ങനെ കിട്ടും?`
}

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

const invitations = {
  'en-IN': ['Would you like to pick a time to talk this through with Yasin?'],
  'hi-IN': ['क्या आप यासीन से इस बारे में बात करने के लिए समय चुनना चाहेंगे?'],
  'ml-IN': ['Ithu Yasinte koode discuss cheyyaan oru time nokkiyaalo?', 'ഇത് യാസിന്റെ കൂടെ ഡിസ്കസ് ചെയ്യാൻ ഒരു ടൈം നോക്കിയാലോ?']
}

function acceptsMeeting(messages, question) {
  const previous = messages.at(-2)?.content || ''
  const offered = Object.values(invitations).some(([invite]) => previous.endsWith(invite))
  return offered && /^(yes( please)?|sure|ok(ay)?|let.s do it|go ahead|athe|sheri|sher(i|e)ya|aam|ശരി|അതെ|haan|han|theek hai|हाँ|हां|ठीक है)[.! ,👍]*$/iu.test(question)
}

function reply(data) {
  return Response.json(data, {headers: {'Cache-Control':'no-store'}})
}

async function extraFacts(env, question) {
  if (!env.PROFILE_WEBHOOK || !env.PROFILE_SECRET) return ''
  try {
    const result = await fetch(env.PROFILE_WEBHOOK, {
      method:'POST', redirect:'error', signal:AbortSignal.timeout(2200),
      headers:{'Content-Type':'application/json','X-Portfolio-Key':env.PROFILE_SECRET},
      body:JSON.stringify({question})
    })
    if (result.ok) return String((await result.json()).context || '').slice(0,2000)
  } catch { /* The bundled profile is sufficient when the optional lookup is offline. */ }
  return ''
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url)
    if (url.pathname === '/api/booking-intent') return parseBooking(req,env)
    if (['/api/settings','/api/slots','/api/book','/api/brief','/api/voice'].includes(url.pathname)) return service(req,env,url.pathname)
    if (url.pathname !== '/api/talk') return env.ASSETS.fetch(req)
    if (req.method !== 'POST' || req.headers.get('Origin') !== url.origin ||
        !req.headers.get('Content-Type')?.startsWith('application/json')) {
      return new Response(null,{status:403})
    }
    const body = await req.json().catch(() => null)
    const preferred = body?.language || "en-IN"
    const messages = body?.messages
    if (!Object.hasOwn(languages,preferred) || !Array.isArray(messages) ||
        messages.length > 9 || messages.length % 2 !== 1 ||
        messages.some((m,i) => m?.role !== (i%2 ? 'assistant':'user') ||
          typeof m.content !== 'string' || !m.content.trim() || m.content.length > (i%2 ? 3000:1500))) {
      return new Response(null,{status:400})
    }
    const question = messages.at(-1).content.trim()
    const language = languageOf(question, preferred)
    if (acceptsMeeting(messages, question) || /^(?:just |please |i want to |i would like to |can (?:we|you) |let.s )*(?:to )?(?:book|schedule|arrange) (?:a |an |the )?(?:meeting|call|appointment)\b/i.test(question)) {
      const answer = {'en-IN':'Choose an available time on the booking page.', 'ml-IN':'Booking page-il convenient aaya time choose cheyyaam.', 'hi-IN':'बुकिंग पेज पर अपनी सुविधा का समय चुनें।'}[language]
      return reply({answer,language,action:'open_booking'})
    }
    const greeting = /^(hi+|hey+|hello+|hai|namaste|namaskaram|ഹായ്|ഹലോ|നമസ്കാരം|नमस्ते|हाय|हैलो)[.!?\s]*$/iu
    const introRequest = /^(?:yasin (?:entha|enthaa|enthu) (?:cheyyunne|cheyyunnath|cheyyunnathu)|യാസിൻ എന്താണ് ചെയ്യുന്നത്|യാസിൻ ആരാണ്|who is (?:muhamm?ed )?yasin|what does yasin do|tell me about yasin|യാസിനെക്കുറിച്ച് പറയൂ|यासीन क्या करते हैं)[?!. ]*$/iu
    if (messages.length === 1 && introRequest.test(question)) {
      return reply({...introductions[language],language})
    }
    if (greeting.test(question)) {
      return reply({
        'en-IN': {answer:'What would you like help with?'},
        'ml-IN': {answer:'Ningalkku enthaanu help vendath?',speech:'നിങ്ങൾക്ക് എന്താണ് ഹെൽപ്പ് വേണ്ടത്?'},
        'hi-IN': {answer:'आपको किस चीज़ में मदद चाहिए?'}
      }[language])
    }
    const context = await extraFacts(env,question)
    const opening = Object.hasOwn(languages,body.openingLanguage) ? body.openingLanguage : language
    const system = [guide,facts,context,
      'Detect whether the latest user is speaking English, Hindi (including Roman Hindi), or Kerala Manglish (including Malayalam script). Their opening language is '+opening+' and current language hint is '+language+'. For short or ambiguous turns continue the existing conversation. When the visitor clearly changes language, answer in that language; preserve context. A technical English word alone is not a switch.',
      'Begin your reply with the chosen language code alone on its first line: en-IN, hi-IN or ml-IN. Follow the matching rule below, without explaining this format.', ...Object.entries(languages).map(([code,rule])=>code+' only: '+rule)].join('\n\n')
    try {
      const data = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast',{
        messages:[{role:'system',content:system}, ...messages.map(({role,content}) => ({role,content}))],
        max_tokens:600
      })
      const raw = data.response?.trim()
      if (!raw) throw Error()
      if (/^(?:(?:en|ml|hi)-IN\s+)?\[\[START_BOOKING\]\][.!]?$/i.test(raw)) return reply({language,action:'open_booking'})
      const tag = /^(en-IN|ml-IN|hi-IN)\s*\n/i.exec(raw)
      const selected = Object.keys(languages).find(code=>code.toLowerCase()===tag?.[1].toLowerCase()) || language
      const text = tag ? raw.slice(tag[0].length).trim() : raw
      const offer = text.trimEnd().endsWith('[[OFFER_MEETING]]')
      const [answer, spoken] = text.replaceAll('[[OFFER_MEETING]]','').split('|||').map(part => part.trim())
      if(!answer) throw Error()
      const speech = selected==='ml-IN' && spoken && /[ഀ-ൿ]/u.test(spoken) ? spoken : answer
      const [invite, spokenInvite = invite] = invitations[selected]
      return reply({answer:offer ? answer+' '+invite : answer, speech:offer ? speech+' '+spokenInvite : speech, language:selected,meaningful:true})
    } catch {
      return new Response(null,{status:503})
    }
  }
}
