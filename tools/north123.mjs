// node tools/north123.mjs > docs/evidence/core123/north.json
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {comparePassages} from '../passage-review.js'
import {recalled} from '../patrol-duty.js'

function select(s,lane){
  if(!!s.battle.traffic.diverted!==(lane==='outer'))assert.equal(order(s,'divert'),true)
  if(!s.battle.guided)order(s,'guide')
  order(s,'speed',16)
  assert.ok(s.battle.guided)
  assert.equal(s.targetSpeed,16)
}
function staffed(s){
  return s.battle.traffic.main.hold===12?'north':'outer'
}
function finish(start,policy){
  const s=structuredClone(start)
  select(s,['follow','review'].includes(policy)?staffed(s):policy)
  let switched=null
  while(!s.result&&s.time<s.deadline){
    step(s)
    if(!s.result&&['follow','review'].includes(policy)&&s.battle.transfer?.time===s.time){
      if(policy==='review'){
        const view=comparePassages(s)
        if(!view.current.noWindow||!view.alternate.finish)continue
      }
      switched=s.time
      select(s,staffed(s))
    }
  }
  assert.ok(['win','loss'].includes(s.result))
  const b=s.battle
  const lane=b.traffic.diverted?'outer':'north'
  if(['north','outer'].includes(policy))assert.equal(lane,policy)
  return {lane,switched,result:s.result,time:s.time,reason:s.reason,credit:b.plan.seconds,required:s.goal.hold,transfer:b.transfer?.time??null}
}
function trial(seed){
  const s=startEncounter(seed,false,0,true,'ocean112','auto')
  assert.equal(s.battle.duty.mode,'sealed')
  const initial=staffed(s)
  select(s,initial)
  for(let i=0;i<60;i++)step(s)
  const recall=recalled(s)
  if(!recall)order(s,'speed',0)
  while(!s.result&&s.time<180)step(s)
  assert.ok(!s.result&&s.battle.secured)
  const north=finish(s,'north'),outer=finish(s,'outer'),follow=finish(s,'follow'),review=finish(s,'review')
  return {seed,initial,recall,north,outer,follow,review}
}

export {select,staffed,finish,trial,summary}
function run(){
  const first=process.argv.includes('--holdout')?412345002:300123000
  const rows=Array.from({length:96},(_,i)=>trial(first+3*i))
  console.log(JSON.stringify({
    method:'96 consecutive Sealed watch seeds from '+first+', standard Auto to the posted 12-second lane. On relief stop at 60 s, on recall continue. Clone at 180 s after assignment. Order 16 kn Auto to North or Outer until end. Stay picks the initially posted lane, follow begins there and switches on a public pilot transfer. Review switches on transfer only if the current route lacks a full hold and the alternate gives a finite finish. No additional crew orders. All times in simulation seconds.',
    all:summary(rows),northStart:summary(rows.filter(r=>r.initial==='north')),outerStart:summary(rows.filter(r=>r.initial==='outer')),rows
  }))
}
function summary(list){
  const count=f=>list.filter(f).length
  const wins=v=>v.result==='win'
  return {n:list.length,north:count(r=>wins(r.north)),outer:count(r=>wins(r.outer)),stay:count(r=>wins(r[r.initial])),follow:count(r=>wins(r.follow)),
    review:count(r=>wins(r.review)),reviewSwitches:count(r=>r.review.switched!==null),reviewCost:count(r=>!wins(r.review)&&wins(r[r.initial])),
    northOnly:count(r=>wins(r.north)&&!wins(r.outer)),outerOnly:count(r=>!wins(r.north)&&wins(r.outer)),
    both:count(r=>wins(r.north)&&wins(r.outer)),neither:count(r=>!wins(r.north)&&!wins(r.outer)),
    switched:count(r=>r.follow.switched!==null),rescued:count(r=>wins(r.follow)&&!wins(r[r.initial])),cost:count(r=>!wins(r.follow)&&wins(r[r.initial]))}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)run()
