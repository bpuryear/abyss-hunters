// Run from the checkout root. This measures CPU unpack and animation work,
// excluding module load, shaders, rendering, input and browser scheduling.
import {performance} from 'node:perf_hooks'
import {waveTwo} from '../../naval-register.js'
import {navalModel} from '../../models/naval.js'
const summarize=values=>{
  values.sort((a,b)=>a-b)
  const q=k=>+values[Math.ceil(k*values.length)-1].toFixed(6)
  return {samples:values.length,median:q(.5),p95:q(.95)}
}
const load=[],moving=[],paused=[],far=[]
for(let pass=0;pass<5;pass++){
  for(const unit of waveTwo){
    const t0=performance.now()
    const root=navalModel(unit)
    const t1=performance.now()
    const {animate,detail}=root.userData
    function run(samples,playing){
      const start=performance.now()
      for(let frame=1;frame<=120;frame++)animate((playing?frame:120)/60)
      if(pass)samples.push((performance.now()-start)/120)
    }
    if(pass)load.push(t1-t0)
    detail(true)
    run(moving,true)
    run(paused,false)
    detail(false)
    run(far,true)
    for(const mesh of root.children){
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
  }
}
console.log(JSON.stringify({
  node:process.version,os:process.platform,arch:process.arch,
  unpackMs:summarize(load),movingMs:summarize(moving),
  pausedMs:summarize(paused),distantMs:summarize(far)
},null,2))
