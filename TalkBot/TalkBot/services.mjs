export function languageOf(text,fallback){
  if(/[ഀ-ൿ]/u.test(text))return 'ml-IN'
  if(/[ऀ-ॿ]/u.test(text))return 'hi-IN'
  if(/\b(enikku|enik|njan|ente|ningal|entha\w*|oru|venam|vend\w*|aanu|cheyy\w*|cheyya\w*|paray\w*|undu|engane|pattumo|ippo|alle|kurav\w*|athe)\b/i.test(text))return 'ml-IN'
  if(/\b(mujhe|mera|meri|kaise|kya|chahiye|hai|hain|aap|humko|karo|batao|bataye)\b/i.test(text))return 'hi-IN'
  if(/\b(i need|i am|i want|we are|could you|can you|how do|what is|who is|we need|tell me|in english)\b/i.test(text))return 'en-IN'
  return fallback
}
const send=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
export async function service(req,env,path){
  const origin=new URL(req.url).origin
  if(path==='/api/settings')return send({enabled:Boolean(env.SCRIPT_URL && env.SCRIPT_SECRET && /^\+?[1-9]\d{6,14}$/.test(env.WHATSAPP_NUMBER || '') && env.TURNSTILE_SECRET && env.TURNSTILE_SITE_KEY),siteKey:env.TURNSTILE_SITE_KEY || ''})
  if(req.method!=='POST'||req.headers.get('Origin')!==origin)return send({error:'Invalid request'},403)
  if(path==='/api/voice'){
    const audio=await req.arrayBuffer()
    if(!audio.byteLength || audio.byteLength>1500000)return send({error:'Voice clip too long'},400)
    let raw=''
    const bytes=new Uint8Array(audio)
    for(let offset=0;offset<bytes.length;offset+=8192)raw+=String.fromCharCode(...bytes.subarray(offset,offset+8192))
    try{
      const r=await env.AI.run('@cf/openai/whisper-large-v3-turbo',{audio:btoa(raw),task:'transcribe'})
      return send({text:r.text || '',language:r.transcription_info?.language})
    }catch{return send({error:'Voice unavailable. Type your question.'},503)}
  }
  const p=await req.json().catch(()=>null)
  if(!p)return send({error:'Invalid request'},400)
  if(path==='/api/brief'){
    if(typeof p.brief!=='string'||p.brief.length>900)return send({error:'Invalid brief'},400)
    try{
      const r=await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast',{messages:[{role:'system',content:'Summarize the provided business problem and desired outcome in one plain sentence for a meeting brief. Match the input language. Use only stated facts.'},{role:'user',content:p.brief}],max_tokens:120})
      return send({summary:r.response || p.brief})
    }catch{return send({summary:p.brief})}
  }
  if(!env.SCRIPT_URL||!env.SCRIPT_SECRET)return send({error:'Calendar connection pending.'},503)
  if(path==='/api/book'){
    if(!env.TURNSTILE_SECRET || !/^\+?[1-9]\d{6,14}$/.test(env.WHATSAPP_NUMBER || ''))return send({error:'Booking configuration incomplete'},503)
    const verified=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:p.token || ''})}).then(r=>r.json())
    if(!verified.success || verified.hostname!==new URL(origin).hostname)return send({error:'Please complete the verification and try again.'},403)
  }
  try{
    const r=await fetch(env.SCRIPT_URL,{method:'POST',body:JSON.stringify({...p,secret:env.SCRIPT_SECRET,action:path==='/api/book'?'book':'slots'}),headers:{'Content-Type':'application/json'}})
    const result=await r.json()
    if(result.error)return send(result,result.error==='Slot taken'?409:400)
    if(result.ref)result.whatsapp='https://wa.me/'+env.WHATSAPP_NUMBER.replace(/^\+/,'')+'?text='+encodeURIComponent('Hi Yasin, my meeting reference is TB-'+result.ref+'.')
    return send(result)
  }catch{return send({error:'Calendar response unavailable. Retry to recover your booking.'},503)}
}
