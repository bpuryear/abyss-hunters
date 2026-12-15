// Run with node tools/paired103.mjs > /tmp/paired103.json.
// Only adaptive plans use the dispatch and public assignment completion.
// The independently measured hull position is an audit, never a control.
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'
import {dutyEvent} from '../patrol-duty.js'

const opening=s=>({
  sable:[s.x,s.y,s.heading,s.speed,s.targetSpeed],
  convoy:s.battle.convoy.members.map(v=>[v.name,v.x,v.y,v.heading,v.speed]),
  weather:s.battle.weather,front:s.battle.convoy.front,goal:s.goal,
  route:s.battle.traffic
})

function trial(s,plan){
  const bergen=s.battle.convoy.members.find(v=>v.name==='Bergen')
  const gate=bergen.y+500
  const adaptive=plan.startsWith('dispatch')
  const stopAt=plan.endsWith('Late')?83:60
  let dispatch,decision,stop,arrival=null,idle=0,range,release=null,lateExit=false
  while(!s.result){
    step(s)
    assert.ok(s.time<=s.deadline)
    if(s.speed===0)idle++
    if(!arrival&&s.time<=240&&bergen.y>=gate)arrival=s.time
    if(s.time===60){
      dispatch=dutyEvent(s)
      assert.match(dispatch,/Bergen (held|under way)/i)
      stop=adaptive?/Bergen under way/i.test(dispatch):plan!=='sail'
    }
    if(stop&&s.time===stopAt)order(s,'speed',0)
    if(s.time>=180&&s.time<=240){
      const d=Math.hypot(s.x-s.battle.duty.x,s.y-s.battle.duty.y)
      if(s.time===180){
        decision=dutyEvent(s)
        range=d
      }else if(!release&&d>900)lateExit=true
      if(s.battle.secured===s.time)release=dutyEvent(s)
      if(stop&&!s.result&&(adaptive?s.battle.secured===s.time:s.time===180))order(s,'speed',16)
    }
  }
  const secured=s.battle.secured||null,won=s.result==='win'
  return {dispatch,decision,stop,idle,arrival,range,lateExit,secured,release,won,elapsed:s.time,loss:won?null:s.reason}
}

function sample(seeds,plans){
  const faults=[],examples=[],totals=[]
  let matched=0,reversals=0
  for(const mode of ['berth','queue'])for(const plan of plans)totals.push({
    mode,plan,runs:0,orderedStop:0,idleSeconds:0,arrivals:0,lateTransfers:0,shoreRelief:0,secured:0,wins:0,losses:{}
  })
  for(const seed of seeds){
    const runs={}
    let geometry
    for(const row of totals){
      const {mode,plan}=row
      const s=startEncounter(seed,true,0,true,mode,'auto')
      assert.equal(s.battle.duty.mode,mode)
      assert.ok(s.battle.guided)
      geometry??=structuredClone(opening(s))
      assert.deepEqual(opening(s),geometry)
      const run=trial(s,plan)
      const group=runs[mode]??={}
      group[plan]=run
      const expected=mode==='queue'?(run.range>900?180:null):
        run.range<=900&&!run.lateExit?Math.max(180,run.arrival??240):null
      if(run.dispatch!==group.sail.dispatch||!Number.isFinite(run.range)||run.secured!==expected||
         (run.secured&&mode==='berth'&&!run.arrival&&!/shore/i.test(run.release))||
         (run.won&&!run.secured))faults.push({seed,mode,plan,run})
      row.runs++
      row.orderedStop+=Number(run.stop)
      row.idleSeconds+=run.idle
      row.arrivals+=Number(!!run.arrival&&run.arrival<=180)
      row.lateTransfers+=Number(run.secured>180&&!!run.arrival)
      row.shoreRelief+=Number(/shore/i.test(run.release))
      row.secured+=Number(!!run.secured)
      row.wins+=Number(run.won)
      if(run.loss)row.losses[run.loss]=(row.losses[run.loss]||0)+1
    }
    matched++
    const {berth,queue}=runs
    if(berth.stop.won&&!berth.sail.won&&queue.sail.won&&!queue.stop.won)reversals++
    if(seed===seeds[0])examples.push({seed,runs})
  }
  return {matched,reversals,totals,faults,examples}
}

const plans=['sail','stop','dispatch']
const delayed=[0,109,159,207,208,269,367,369,418]
console.log(JSON.stringify({route:'Outer reach',helm:'Auto',
  method:'Matched departure, convoy, weather and passages. Stop at 60s (Late variants at 83s), resume at 16 kn at 180s. Dispatch plans stop only if Bergen under way and resume when released. Idle seconds sum all ticks ending at zero speed. Arrivals count Bergen reaching 500 m north by 180s. Reversals require opposite full wins for sail and stop.',
  main:{seeds:[1,96],...sample(Array.from({length:96},(_,i)=>i+1),plans)},
  stress:{seeds:delayed,selection:'Bergen behind the line at 180s among seeds 0–511. Late stopping chosen after inspection to test the 900 m boundary.',...sample(delayed,[...plans,'stopLate','dispatchLate'])}
},null,2))
