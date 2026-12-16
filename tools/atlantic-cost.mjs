// Warm CPU microbenchmark, excluding uploads, camera work and drawing.
import {historical} from '../historical.js'
import {vesselFor} from '../regions.js'
import {tender} from '../models/atlantic-studio.js'

for(const unit of [vesselFor({region:2},'C05'),vesselFor({region:2},'P7'),tender]){
  const {flyPennant}=historical(unit,1987).userData
  const batch=()=>{
    const t=performance.now()
    for(let i=0;i<5000;i++)flyPennant(i/60,10,.25,5)
    return (performance.now()-t)/5
  }
  batch()
  const times=Array.from({length:9},batch).sort((a,b)=>a-b)
  console.log(unit.name,times[4].toFixed(2),'µs per update')
}
