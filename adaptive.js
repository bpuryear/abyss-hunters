// Drawing-buffer width caps. The renderer still clamps to the native viewport.
const widths=[480,640,800,900,1080,1280,1600,1920]
const budget=1000/30
const downshiftMs=33.5
const recoveryMs=4000

export function adaptiveScale(){
  let level,previous,elapsed,frames,headroom,retryMs,settle,probeMs
  function interrupt(){
    previous=null
    settle=2 // Ignore startup or resume work after the first active timestamp.
    elapsed=frames=headroom=0
  }
  function reset(){
    interrupt()
    level=widths.indexOf(1080)
    retryMs=recoveryMs
    probeMs=0
  }
  function change(delta){
    // A higher resolution that immediately misses budget should be probed
    // less often. A stable interval at the new size clears the penalty.
    if(delta<0&&probeMs>0)retryMs=Math.min(60000,retryMs*2)
    probeMs=delta>0?3000:0
    level=Math.max(0,Math.min(widths.length-1,level+delta))
    elapsed=frames=headroom=0
    settle=2 // Exclude buffer allocation and the first frame at the new size.
  }
  function sample(nowMs,active){
    if(!active||!Number.isFinite(nowMs)){
      interrupt()
      return widths[level]
    }
    const dt=previous===null?0:nowMs-previous
    previous=nowMs
    if(dt<=0){
      if(dt<0)elapsed=frames=headroom=0
    }else if(settle){
      settle--
    }else if(dt>=150){
      if(level>0)change(dt>=350?-3:-2)
      else elapsed=frames=headroom=0
    }else{
      elapsed+=dt
      frames++
      if(elapsed>=500){
        const mean=elapsed/frames
        if(probeMs>0&&mean<=downshiftMs){
          probeMs=Math.max(0,probeMs-elapsed)
          if(!probeMs)retryMs=recoveryMs
        }
        headroom=mean<budget*.7?headroom+elapsed:0
        if(mean>downshiftMs&&level>0)change(-1)
        else if(headroom>=retryMs&&level<widths.length-1)change(1)
        elapsed=frames=0
      }
    }
    return widths[level]
  }
  reset()
  return {sample,reset,get width(){return widths[level]}}
}
