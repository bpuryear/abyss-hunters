import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'
import {recalled} from '../patrol-duty.js'

function runTo(s,time){
  while(!s.result&&s.time<time)step(s)
}

function finish(s,divert){
  if(divert)assert.equal(order(s,'divert'),true)
  runTo(s,s.deadline)
  assert.ok(s.result==='win'||s.result==='loss')
  return {result:s.result,time:s.time,gate:s.battle.traffic.diverted?'outer':'north',hold:s.goal.hold}
}

function trial(seed){
  const s=startEncounter(seed,false,0,true,'ocean112','auto')
  const b=s.battle
  if(b.duty?.mode!=='sealed')return
  if(s.goal.hold!==12)assert.equal(order(s,'divert'),true)
  assert.equal(s.goal.hold,12)
  const initial=b.traffic.diverted?'outer':'north'
  const quiet=!b.convoy.service
  assert.ok(b.guided)
  runTo(s,60)
  const recall=recalled(s)
  if(!recall)order(s,'speed',0)
  let early=null
  const onSplit=()=>{
    if(!s.result&&b.convoy.splitAt===s.time){
      const copy=structuredClone(s)
      assert.equal(order(copy,'divert'),true)
      if(copy.time<180){
        if(!recall)order(copy,'speed',0)
        runTo(copy,180)
        if(!copy.result)order(copy,'speed',16)
      }
      early=finish(copy,false)
    }
  }
  while(!s.result&&s.time<180){step(s);onSplit()}
  if(!s.result){
    if(!b.guided)order(s,'guide')
    order(s,'speed',16)
    assert.ok(b.guided)
  }
  const secured=!!b.secured
  while(!s.result&&!b.transfer&&s.time<s.deadline){step(s);onSplit()}
  const transfer=b.transfer?.time??null
  const change=transfer&&!s.result?finish(structuredClone(s),true):null
  const stay=finish(s,false)
  return {seed,initial,quiet,recall,secured,late:b.missedPilot?.time??null,splitAt:b.convoy.splitAt??null,early,transfer,stay,change}
}

function summary(rows){
  const count=f=>rows.filter(f).length
  const pairs=rows.filter(r=>r.change)
  const pair=f=>pairs.filter(f).length
  const wins=leg=>leg.result==='win'
  return {
    starts:rows.length,late:count(r=>r.late),
    northRecall:count(r=>r.initial==='north'&&r.recall),
    northRelief:count(r=>r.initial==='north'&&!r.recall),
    outerRecall:count(r=>r.initial==='outer'&&r.recall),
    outerRelief:count(r=>r.initial==='outer'&&!r.recall),
    secured:count(r=>r.secured),
    stayWins:count(r=>wins(r.stay)),stayLosses:count(r=>!wins(r.stay)),
    changeOnTransferWins:count(r=>wins(r.change??r.stay)),
    changeOnTransferLosses:count(r=>!wins(r.change??r.stay)),
    changeOnSplitWins:count(r=>wins(r.early??r.stay)),
    changeOnSplitLosses:count(r=>!wins(r.early??r.stay)),
    recoveredByEarlySwitch:pair(r=>!wins(r.stay)&&!wins(r.change)&&r.early&&wins(r.early)),
    paired:{
      transfers:pairs.length,
      stayOnly:pair(r=>wins(r.stay)&&!wins(r.change)),
      changeOnly:pair(r=>!wins(r.stay)&&wins(r.change)),
      neither:pair(r=>!wins(r.stay)&&!wins(r.change)),
      both:pair(r=>wins(r.stay)&&wins(r.change)),
      stayFaster:pair(r=>wins(r.stay)&&wins(r.change)&&r.stay.time<r.change.time),
      changeFaster:pair(r=>wins(r.stay)&&wins(r.change)&&r.change.time<r.stay.time),
      tied:pair(r=>wins(r.stay)&&wins(r.change)&&r.change.time===r.stay.time)
    }
  }
}

const first=Number(process.argv[2]||1),length=Number(process.argv[3]||96)
const rows=Array.from({length},(_,i)=>trial(3*(i+first))).filter(Boolean)
assert.ok(rows.length,'No sealed ocean112 departures')
console.log(JSON.stringify({
  method:'Open ocean 112, every third seed from '+first*3+' through '+(first+length-1)*3+'. Sealed duty only, standard watch, Auto toward the initially staffed passage. At 60 s stop for relief or continue on recall. At 180 s continue under Auto at 16 kn. Compare staying with switching at convoy split or pilot transfer, otherwise retain the same route. Actual end results. Quiet means no scheduled convoy breakdown. No crew or other orders.',
  skipped:length-rows.length,
  all:summary(rows),quiet:summary(rows.filter(r=>r.quiet)),
  recall:summary(rows.filter(r=>r.recall)),relief:summary(rows.filter(r=>!r.recall)),rows
},null,2))
