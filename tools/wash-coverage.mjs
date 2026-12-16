// node tools/wash-coverage.mjs > results/wash-coverage.json
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {Scene} from 'three'
import {submergedWash} from '../submerged-wash.js'

const scene=new Scene()
submergedWash(scene,[])
const seeds=scene.getObjectByName('Sable submerged wash').geometry.getAttribute('position')
const heightPx=900,verticalFovDeg=46,rangeM=100
const pixelsPerMetre=heightPx/(2*rangeM*Math.tan(verticalFovDeg*Math.PI/360))

// Hold the original diameters and seed assignment fixed in both columns.
// Only remove point squares whose age alone guarantees zero opacity.
function estimate(duration){
  const clock=duration
  let live=0,before=0,after=0
  for(let i=0;i<seeds.count;i++){
    const age=(seeds.getX(i)*8+clock)%8
    const z=seeds.getZ(i)
    const speck=(z*133)%1>=.30
    const diameter=speck ? .06+.10*z : 1.05+.55*age
    const size=Math.min(.09*heightPx,Math.max(2,pixelsPerMetre*diameter))
    before+=size*size
    if(age<=0||age>=Math.min(duration,6.8))continue
    live++
    after+=size*size
  }
  assert.ok(live>0&&live<seeds.count&&after>0&&after<before)
  return {clockSeconds:clock,historySeconds:duration,total:seeds.count,live,
    projectedSquarePixels:{before:Math.round(before),after:Math.round(after)},
    reductionPercent:+(100*(1-after/before)).toFixed(2)}
}

const report={
  method:'Theoretical sum of projected point-square areas at one fixed distance. Overlaps count repeatedly. Only age clipping changes. This estimate excludes occlusion, other fades and hardware rasterization. It does not measure GPU timing.',
  heightPx,verticalFovDeg,rangeM,
  seedSha256:createHash('sha256').update(seeds.array).digest('hex'),
  results:[estimate(1),estimate(8)]
}
console.log(JSON.stringify(report,null,2))
