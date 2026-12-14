// Feed raw requestAnimationFrame timestamps, never simulation time or capped dt.
// Keep complete intervals ending in the last ten seconds. Even a long stall
// belongs to its completion frame. Only explicit pauses break the sequence.
const windowMs=10000,updateMs=500

export function frameMeter(){
  const samples=[]
  let last,view,updated,paused
  function reset(){
    samples.length=0
    last=view=updated=undefined
    paused=false
  }
  function snapshot(){
    const count=samples.length
    if(!count)return null
    const sorted=samples.map(s=>s.ms).sort((a,b)=>a-b)
    const elapsedMs=last-samples[0].start
    return {count,elapsedMs,fps:1000*count/elapsedMs,
      p95:sorted[Math.ceil(.95*count)-1],worst:sorted[count-1]}
  }
  // null means the existing HUD text is still current.
  function sample(now,active,mode){
    if(!active){
      if(paused)return null
      reset()
      paused=true
      return 'Paused'
    }
    if(!Number.isFinite(now))return null
    if(last===undefined||view!==mode){
      reset()
      view=mode
      updated=last=now
      return 'Measuring…'
    }
    if(now<=last)return null
    samples.push({start:last,ms:now-last})
    last=now
    // An interval ends where the next one starts. The newest always stays.
    while(samples.length>1&&samples[1].start<=now-windowMs)samples.shift()
    if(now-updated<updateMs)return null
    updated=now
    const {fps,p95,worst}=snapshot()
    return fps.toFixed(1)+' FPS · p95 '+p95.toFixed(1)+' ms · max '+worst.toFixed(1)+' ms'
  }
  return {sample,snapshot,reset}
}
