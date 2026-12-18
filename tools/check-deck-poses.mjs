// Compare saved patrol draw hashes against the packed model at exact subsecond
// times. The HUD rounds the opening 100 ms down to 00:00. Economy uses rest.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {navalModel} from '../models/naval.js'

const report=JSON.parse(readFileSync(process.argv[2],'utf8'))
assert.ok(report.passed&&report.patrols.length)
const times={exterior:.1,moving:1.1,beam:1.1,quarter:1.1,returned:1.1,restored:1,economy:0,gallery:4}
for(const {ship,shots} of report.patrols){
  const boat=navalModel(ship)
  const a=boat.children[0].geometry.attributes.position.array
  const bits=new Uint32Array(a.buffer,a.byteOffset,a.length)
  for(const [view,time] of Object.entries(times)){
    const file=ship.model+'-'+view+'.jpg'
    const shot=shots.find(s=>s.file===file)
    assert.ok(shot,file)
    boat.userData.animateDeck(time,8,0,true,0)
    const pose=bits.reduce((h,x)=>Math.imul(h^x,16777619),0)
    assert.equal(shot.draw.pose,pose,file+' at '+time+' s')
  }
  console.log(ship.model,Object.keys(times).length,'local poses match')
}
