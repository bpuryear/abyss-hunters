// Compare the same vertices before and after loss or a change in detail.
// Measurements are model-space displacement, not apparent motion in pixels.
import assert from 'node:assert/strict'
import {historical} from '../historical.js'
import {vesselFor} from '../regions.js'
import {weatherHull} from '../weathering.js'

const model=weatherHull(historical(vesselFor({region:2},'C06'),1987))
const {battery,screen,animateDeck}=model.userData
const geometry=model.children[0].geometry
const position=geometry.attributes.position
const sample=(time,near,loss)=>{
  animateDeck(time,13,.2,near,loss)
  return position.array
}
const rest=sample(0,true,0).slice()
const parts=[screen,...battery,...battery.flatMap(m=>m.rifles)]
const peaks=parts.map(()=>({metres:0,time:0}))
const frames=12*24
for(let i=0;i<frames;i++){
  const time=i/24
  const pose=sample(time,true,0).slice()
  for(const [j,part] of parts.entries()){
    for(const [start,end] of part.ranges){
      for(let k=start*3;k<end*3;k+=3){
        const metres=Math.hypot(pose[k]-rest[k],pose[k+1]-rest[k+1],pose[k+2]-rest[k+2])
        if(metres>peaks[j].metres)peaks[j]={metres,time}
      }
    }
  }
  for(const [near,loss] of [[false,0],[true,1],[true,2]]){
    const reset=sample(time,near,loss)
    for(const {ranges} of parts)for(const [start,end] of ranges){
      assert.ok(end<=geometry.drawRange.count)
      assert.deepEqual(reset.subarray(start*3,end*3),rest.subarray(start*3,end*3))
    }
    assert.deepEqual(sample(time,true,0),pose)
  }
}
console.log(JSON.stringify({frames,screen:peaks[0],mounts:peaks.slice(1,3),barrels:peaks.slice(3)},null,2))
