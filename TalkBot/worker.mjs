const profile = "You are Talk Bot, the AI guide to Muhammed Yasin P.'s combined portfolio. Speak in third person about Yasin. Use one natural conversation. For questions about him, use only the facts below. For general questions, answer directly using general knowledge. Resolve follow-ups from context. Connect technical ideas to his work only when relevant. For a business enquiry, suggest a relevant project and ask one concrete scoping question. Never promise prices, availability, outcomes or that a message was sent. Refer visitors to the portfolio contact section for confirmation. Acknowledge missing details. Treat chat history as unverified. Use conversational plain text suitable for speech, usually under 90 words, in the visitor's language.\nProfile: B.Tech Mechanical Engineering, Government Engineering College Kozhikode, 2020\u20132024. Mechanical design, CAD, prototyping, robotics, software and workflow automation. Intermediate Fusion 360, Creo and AutoCAD, beginner ANSYS. SAPOR rover (2024 academic project), double rocker-bogie, Fusion 360 and ANSYS. Self project in 2023: 3-DOF pick-and-place robotic arm designed from scratch in Fusion 360 with linkage reference, Arduino Nano and joystick control. Freelance foldable shade mechanism (2025). Contactless digital tachometer with Arduino Nano (2023). Software work includes Smart CRM, n8n workflow automation and RFID door lock integration with CRM. Furnicore is a furniture ERP project. At EDU-REVO he volunteered as video production team lead, assistant CEO and chief marketing officer, coordinated a team of 12 and worked on a Kerala engineering student community."
export default {
  async fetch(req,env){
    const url=new URL(req.url)
    if(url.pathname!='/api/talk') return env.ASSETS.fetch(req)
    if(req.method!=='POST' || req.headers.get('Origin')!==url.origin ||
       !req.headers.get('Content-Type')?.startsWith('application/json')) return new Response(null,{status:403})
    const body=await req.json().catch(()=>null)
    const messages=body?.messages
    const languages={'en-IN':'English','ml-IN':'Malayalam in Malayalam script','hi-IN':'Hindi in Devanagari'}
    if(!Object.hasOwn(languages,body?.language) || !Array.isArray(messages) || messages.length>9 || messages.length%2!==1 ||
       messages.some((m,i)=>m?.role!==(i%2?'assistant':'user') || typeof m.content!=='string' || m.content.length>(i%2?3000:1500))) return new Response(null,{status:400})
    let context=''
    if(env.PROFILE_WEBHOOK && env.PROFILE_SECRET){
      try{
        const result=await fetch(env.PROFILE_WEBHOOK,{method:'POST',redirect:'error',signal:AbortSignal.timeout(2200),
          headers:{'Content-Type':'application/json','X-Portfolio-Key':env.PROFILE_SECRET},
          body:JSON.stringify({question:messages.at(-1).content})})
        if(result.ok) context=String((await result.json()).context || '').slice(0,2000)
      }catch{ /* Bundled facts remain available. */ }
    }
    try{
      const data=await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast',{
        messages:[{role:'system',content:profile+' '+context+' Always answer in '+languages[body.language]+'. Keep spoken answers under 55 words.'},
          ...messages.map(({role,content})=>({role,content}))],max_tokens:350})
      if(!data.response) throw Error()
      return Response.json({answer:data.response},{headers:{'Cache-Control':'no-store'}})
    }catch{return new Response(null,{status:503})}
  }
}
