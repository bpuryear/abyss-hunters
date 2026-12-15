import {test} from 'node:test'
import assert from 'node:assert/strict'
import {breachHistory} from './breach.js'
import {integrity} from './integrity.js'
import {startEncounter} from './planner.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'
import {decodeBattle,encodeBattle} from './single-check.js'

const boat=()=>({x:12,y:-8,depth:110,heading:36,speed:9,time:73,
  battle:{own:integrity(),footprint172:true,pressure:{grounded:true}}})

test('legacy or clear hulls leave no sediment trail',()=>{
  const h=breachHistory(),s=boat()
  delete s.battle.footprint172
  h.sample(s)
  s.time++
  s.battle.footprint172=true
  s.battle.pressure.grounded=false
  h.sample(s)
  assert.deepEqual(h.silt,[])
})

test('grounding stamps persist at their own positions until eight seconds old',()=>{
  const h=breachHistory(),s=boat()
  h.sample(s)
  Object.assign(s,{time:74,x:16,y:-4,heading:38,speed:8,depth:111})
  h.sample(s)
  s.time=80
  s.battle.pressure.grounded=false
  h.sample(s)
  assert.deepEqual(h.silt,[
    {x:16,y:-4,heading:38,speed:8,depth:111,time:74},
    {x:12,y:-8,heading:36,speed:9,depth:110,time:73}
  ])
  s.time=81
  h.sample(s)
  assert.deepEqual(h.silt.map(p=>p.time),[74])
  s.time=114
  h.sample(s)
  assert.deepEqual(h.silt,[])
})

test('continuous contact is bounded and rewind clears the previous timeline',()=>{
  const h=breachHistory(),s=boat()
  for(;s.time<=100;s.time++)h.sample(s)
  assert.deepEqual(h.silt.map(p=>p.time),[100,99,98,97,96,95,94,93])
  s.time=75
  h.sample(s)
  assert.deepEqual(h.silt.map(p=>p.time),[75])
  s.battle.pressure.grounded=false
  h.sample(s)
  assert.deepEqual(h.silt,[])
})

test('a replay restores the same sediment as a live dive and ascent',()=>{
  const mode='ocean172-2', h=breachHistory()
  const s=startEncounter(1987,false,0,true,mode,'manual')
  const inputs=[[0,mode,0,'manual'],[0,'depth',220]]
  h.sample(s)
  order(s,'depth',220)
  for(let t=1;t<=85;t++){
    step(s)
    respond(s)
    h.sample(s)
    if(t===77||t===80||t===85){
      const restored=decodeBattle(encodeBattle(s,inputs))
      assert.deepEqual(restored.breaches.silt,h.silt)
      assert.equal(h.silt.length,t===85?0:5)
    }
    if(t===77){
      inputs.push([t,'depth',38])
      order(s,'depth',38)
    }
  }
})
