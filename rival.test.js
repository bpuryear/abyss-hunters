import test from 'node:test'
import assert from 'node:assert/strict'
import {plan} from './sector.js'
import {advanceRace,newRace,raceHold,validRace} from './rival.js'

function start(seed){
  return {race:newRace(seed),v:{x:1400,y:0,heading:0,speed:9,depth:38}}
}
function run({race,v},stops,limits={}){
  for(let t=1;t<=1200;t++){
    const stop=stops[race.leg]
    const event=advanceRace(race,stops,v,limits)
    if(event || race.seconds){
      assert.equal(v.speed,0)
      assert.ok(Math.hypot(stop.x-v.x,stop.y-v.y)<=stop.radius)
    }
    if(event==='win'){
      assert.ok(validRace(race,stops))
      assert.equal(advanceRace(race,stops,v,limits),null)
      return t
    }
  }
  assert.fail('crew never reached final station')
}
test('three crews reach single and double routes on a bounded schedule',()=>{
  const styles=new Set()
  for(let index=0;index<5;index++){
    const times=[]
    for(let seed=0;seed<90;seed++){
      const state=start(seed)
      styles.add(state.race.style)
      const {stops}=plan({seed,turn:1+seed%12},index)
      times.push(run(state,stops))
    }
    times.sort((a,b)=>a-b)
    const [low,high]=index===0?[215,320]:[310,440]
    assert.ok(times[4]>=low && times[85]<=high)
  }
  assert.equal(styles.size,3)
})
test('both limits delay arrival and mid-turn JSON resumes exactly',()=>{
  const {stops}=plan({seed:1987,turn:1},2)
  const state=start(1987)
  while(!advanceRace(state.race,stops,state.v)){}
  assert.equal(state.race.leg,1)
  for(let i=0;i<12;i++)advanceRace(state.race,stops,state.v)
  const copy=JSON.parse(JSON.stringify(state))
  assert.equal(run(state,stops),run(copy,stops))
  assert.deepEqual(state,copy)
  const normal=run(start(1987),stops)
  assert.ok(run(start(1987),stops,{speedLimited:true})>normal)
  assert.ok(run(start(1987),stops,{slowTurn:true})>normal)
})
test('incomplete and impossible watch states cannot resume',()=>{
  const {stops}=plan({seed:5,turn:3},1)
  const race=newRace(5)
  assert.ok(validRace(race,stops))
  for(const extra of [{style:'constructor'},{seconds:-1},{seconds:1.2},{leg:2},
    {seconds:raceHold(race,stops[0])},{leg:1,seconds:999}]){
    assert.equal(validRace({...race,...extra},stops),false)
  }
})
