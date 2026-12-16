import {test} from 'node:test'
import assert from 'node:assert/strict'
import {breachHistory} from './breach.js'
import {integrity} from './integrity.js'
import {applyPressure,newPressure} from './pressure.js'
import {keel} from './seabed.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle} from './single-check.js'

const boat=()=>({time:0,x:0,y:0,heading:0,speed:12,depth:100,hull:100,
  battle:{own:integrity(),pressure:newPressure(),footprint172:true}})
function touch(s,bay,penetration){
  s.time++
  applyPressure(s,{bay,floor:s.depth+keel-penetration,clearance:-penetration})
}

test('contact accumulates only within each affected bay and resets on rewind',()=>{
  const s=boat(),h=breachHistory()
  h.sample(s)
  touch(s,2,.75)
  const before=structuredClone(s)
  const projection=structuredClone(s)
  touch(projection,1,5)
  h.sample(s)
  assert.deepEqual(s,before)
  assert.deepEqual(h.grounding,[{bay:2,severity:.25,time:1,previous:0,changed:1}])
  const first=h.grounding[0]
  touch(s,0,4)
  h.sample(s)
  touch(s,2,.75)
  h.sample(s)
  assert.equal(first.severity,.25)
  assert.deepEqual(h.grounding,[{bay:2,severity:.5,time:1,previous:.25,changed:3},
    {bay:0,severity:1,time:2,previous:0,changed:2}])
  for(let i=0;i<36;i++){
    touch(s,i%3,.5)
    h.sample(s)
  }
  assert.equal(h.grounding.length,3)
  assert.ok(h.grounding.every(g=>g.severity===1))
  assert.deepEqual(h.grounding.map(g=>g.time),[1,2,5])
  h.sample(boat())
  assert.deepEqual(h.grounding,[])
})

test('pressure alone leaves no scuff and contributes nothing to simultaneous contact',()=>{
  const s=boat(),h=breachHistory()
  s.battle.pressure.load=1
  s.depth=200
  touch(s,1,0)
  h.sample(s)
  assert.ok(s.hull<100)
  assert.deepEqual(h.grounding,[])
  const hull=s.hull
  touch(s,2,.75)
  h.sample(s)
  assert.ok(hull-s.hull>.75)
  assert.deepEqual(h.grounding,[{bay:2,severity:.25,time:2,previous:0,changed:2}])
})

test('Norway stern scrape intensifies, persists after the silt settles and replays identically',()=>{
  const mode='ocean207-2',s=startEncounter(1987,false,0,true,mode,'manual')
  const inputs=[[0,mode,0,'manual'],[0,'depth',220]],h=breachHistory()
  s.battle.wake.automatic=true
  h.sample(s)
  order(s,'depth',220)
  let previous
  for(let t=1;t<=86;t++){
    step(s)
    respond(s)
    h.sample(s)
    if(t===72)assert.deepEqual(h.grounding,[])
    if(t===73)assert.ok(h.grounding[0].severity>0&&h.grounding[0].severity<.1)
    if(t===73||t===77||t===86){
      assert.deepEqual(decodeBattle(encodeBattle(s,inputs)).breaches.grounding,h.grounding)
    }
    if(t===76)previous=h.grounding[0].severity
    if(t===77){
      assert.equal(h.grounding[0].severity,1)
      inputs.push([t,'depth',38])
      order(s,'depth',38)
    }
  }
  assert.deepEqual(h.silt,[])
  assert.deepEqual(h.grounding,[{bay:0,severity:1,time:73,previous,changed:77}])
})
