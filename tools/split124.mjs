// node tools/split124.mjs > docs/evidence/core124/split.json
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {comparePassages} from '../passage-review.js'
import {recalled} from '../patrol-duty.js'

const baseline=name=>JSON.parse(readFileSync(new URL('../docs/evidence/core123/'+name+'.json',import.meta.url)))
const lane=s=>s.battle.traffic.diverted?'outer':'north'

function trial(row){
  const s=startEncounter(row.seed,false,0,true,'ocean112','auto')
  assert.equal(s.battle.duty.mode,'sealed')
  if(s.goal.hold!==12)assert.equal(order(s,'divert'),true)
  assert.equal(lane(s),row.initial)
  if(!s.battle.guided)order(s,'guide')
  order(s,'speed',16)
  while(s.time<60)step(s)
  assert.equal(recalled(s),row.recall)
  if(!recalled(s))order(s,'speed',0)
  let immediate=null
  while(s.time<180&&!s.result){
    step(s)
    if(s.time<180&&s.battle.convoy.splitAt===s.time){
      const a=structuredClone(s)
      assert.equal(order(a,'divert'),true)
      while(!a.result&&a.time<a.deadline)step(a)
      immediate={seed:row.seed,split:s.time,lane:lane(a),result:a.result,time:a.time,reason:a.reason}
    }
  }
  assert.ok(s.battle.secured&&!s.result)
  order(s,'speed',16)
  while(!s.battle.convoy.splitAt&&!s.result)step(s)
  const split=s.battle.convoy.splitAt??null
  const initial=lane(s)
  function run(plan){
    const a=structuredClone(s)
    let switched=null
    function change(){
      assert.equal(order(a,'divert'),true)
      assert.equal(a.targetSpeed,16)
      assert.ok(a.battle.guided)
      switched=a.time
    }
    if(plan==='early'&&split)change()
    while(!a.result&&a.time<a.deadline){
      step(a)
      if(!a.result&&a.battle.transfer?.time===a.time){
        if(plan==='follow')change()
        if(plan==='review'){
          const view=comparePassages(a)
          if(view.current.noWindow&&view.alternate.finish)change()
        }
      }
    }
    assert.ok(a.result)
    const b=a.battle
    const result={lane:lane(a),switched,result:a.result,time:a.time,reason:a.reason,credit:b.plan.seconds,required:a.goal.hold,transfer:b.transfer?.time??null}
    if(plan!=='early')assert.deepEqual(result,row[plan==='stay'?initial:plan])
    return result
  }
  return {seed:row.seed,initial,split,immediate:immediate??undefined,early:run('early'),stay:run('stay'),follow:run('follow'),review:run('review')}
}

const win=r=>r.result==='win'
function summary(group){
  const n=f=>group.filter(f).length
  return {n:group.length,early:n(r=>win(r.early)),stay:n(r=>win(r.stay)),follow:n(r=>win(r.follow)),review:n(r=>win(r.review)),
    earlySavesVsReview:n(r=>win(r.early)&&!win(r.review)),earlyCostsVsReview:n(r=>!win(r.early)&&win(r.review))}
}
function evaluate(name){
  const rows=baseline(name).rows.map(trial)
  const times=rows.map(r=>r.split).filter(Number.isFinite)
  return {
    all:summary(rows),split:summary(rows.filter(r=>r.split)),withTransfer:summary(rows.filter(r=>r.stay.transfer)),splitWithoutTransfer:summary(rows.filter(r=>r.split&&!r.stay.transfer)),
    first:Math.min(...times),last:Math.max(...times),beforeAssignment:times.filter(t=>t<180).length,rows
  }
}
console.log(JSON.stringify({
  method:'Same openings and commands through 180 s as core123/north.json and holdout.json respectively. For splits before 180 s, immediate tests switching before assignment completion instead. On first public convoy split (or assignment completion if later) early switches passage once. Stay never switches, follow switches only on pilot transfer, review switches only on transfer if current hold impossible and alternate has projected finish. No other intervention. Non-early results checked against all baseline fields. Times in seconds.',
  ...evaluate('north'),holdout:evaluate('holdout')
}))
