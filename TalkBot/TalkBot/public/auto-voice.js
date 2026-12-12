// One clip per spoken turn. Release the microphone before processing or speaking.
export async function listenOnce(signal, heard, failed){
  let stream,ctx,rec,interval
  function cleanup(){
    clearInterval(interval)
    if(rec?.state==='recording')rec.stop()
    stream?.getTracks().forEach(t=>t.stop())
    if(ctx && ctx.state!=='closed')ctx.close().catch(()=>{})
  }
  signal.addEventListener('abort',cleanup,{once:true})
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})
    if(signal.aborted){cleanup();return}
    ctx=new AudioContext()
    await ctx.resume()
    if(signal.aborted){cleanup();return}
    const analyser=ctx.createAnalyser()
    ctx.createMediaStreamSource(stream).connect(analyser)
    const samples=new Uint8Array(analyser.fftSize)
    rec=new MediaRecorder(stream)
    const chunks=[]
    let active=false,last=0,started=performance.now()
    rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    rec.onstop=async()=>{
      cleanup()
      if(signal.aborted)return
      try{
        if(!active){heard('');return}
        const r=await fetch('/api/voice',{method:'POST',body:new Blob(chunks,{type:rec.mimeType}),signal})
        if(!r.ok)throw Error()
        const data=await r.json()
        if(!signal.aborted)heard(data.text,data.language)
      }catch{if(!signal.aborted)failed()}
    }
    rec.start()
    interval=setInterval(()=>{
      analyser.getByteTimeDomainData(samples)
      let sum=0
      for(const n of samples)sum+=((n-128)/128)**2
      const now=performance.now()
      if(Math.sqrt(sum/samples.length)>.018){active=true;last=now}
      if((active && now-last>1000)||now-started>15000){clearInterval(interval);if(rec.state==='recording')rec.stop()}
    },100)
  }catch{cleanup();if(!signal.aborted)failed()}
}
