import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newTheatre,assemble,nextDay} from './breakwater.js'
import {order,sortie,step} from './sim.js'
import {pilotShift,seaState,weatherAt} from './weather.js'
import {savePatrol,loadPatrol} from './save.js'
const store=()=>({getItem(k){return this[k]},setItem(k,v){this[k]=v}})
test('weather advances consistently after deployment or refit without consuming RNG',()=>{
 for(let region=0;region<4;region++){
  const c=newTheatre(0xffffffff,region)
  const s=sortie(c,1)
  const before=structuredClone(s)
  const upcoming=[0,1,2].map(i=>seaState(c,i,2))
  assert.deepEqual([...upcoming].sort(),['Calm','Gale','Settled'])
  assert.deepEqual(s,before)
  for(const next of [nextDay(c,null),nextDay(c,s)]){
    assert.deepEqual([0,1,2].map(i=>seaState(next,i)),upcoming)
  }
 }
})
test('both circles move by the advertised amount and the alternate survives reload',()=>{
 for(let i=0;i<3;i++){
  const c=newTheatre(1943,0)
  const s=sortie(c,i),old=sortie(c,i)
  assemble(old,false,5)
  const b=s.battle
  assert.equal(b.version,6)
  for(const k of ['main','alternate']){
    const distance=g=>Math.hypot(g.x,g.y)
    const shift=distance(b.traffic[k])-distance(old.battle.traffic[k])
    assert(Math.abs(shift-pilotShift[b.weather])<.72)
  }
  order(s,'divert')
  for(let j=0;j<31;j++)step(s)
  const memory=store()
  assert(savePatrol(s,memory))
  assert.deepEqual(loadPatrol(memory).state,s)
  b.weather='Invalid'
  assert(!savePatrol(s,memory))
 }
})
test('v5 weather, crossing and pilot gates survive loading a pre-forecast patrol',()=>{
 const c=newTheatre(1943,0)
 const s=sortie(c,0),memory=store()
 assemble(s,false,5)
 assert.equal(s.battle.version,5)
 assert.equal(s.battle.weather,undefined)
 step(s)
 assert.equal(s.storm,weatherAt(c,undefined,1))
 assert(savePatrol(s,memory))
 assert.deepEqual(loadPatrol(memory).state,s)
})
test('refit report mentions other repairs only when a surviving unit recovered',()=>{
 const c=newTheatre(1943,0)
 assert.equal(nextDay(c,null).report,'Sable refitted.')
 c.fleet[0]=1
 assert.match(nextDay(c,null).report,/Enemy supply/)
 c.fleet[1]=2
 assert.equal(nextDay(c,null).report,'Sable refitted.')
})
