// node tools/booking156.mjs [--holdout] > results.json
// Each departure branches at 03:59. With --assisted use 03:30 and 05:30. Only the adaptive decision uses the
// 05:59 queue notice. After cargo resolution, use the same return routine.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {filingIssue} from '../cargo.js'
import {play} from './return-crew.mjs'

const used=new Set()
for(const file of ['core147/paired','core147/fresh','core147/reserve','core149/pairs','core150/routes150','core151/paired','core151/holdout','core154/decisions','core154/holdout','core155/choice','core155/holdout']){
  const data=JSON.parse(readFileSync(new URL('../docs/evidence/'+file+'.json',import.meta.url)))
  for(const r of data.runs??data.rows)used.add(r.seed)
}
function seeds(seed){
  return Array.from({length:64},()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    assert.ok(!used.has(seed))
    used.add(seed)
    return seed
  })
}
const paired=seeds(0x156babe),holdout=seeds(0x156beef)
const assisted=process.argv.includes('--assisted')
const early=assisted?210:239,late=assisted?330:359
const modes=['booked','arrival','original','adaptive']
const returned=r=>r.end==='home'||r.end==='credit'
const credit=r=>r.end==='credit'
function departure(seed,outer){
  const s=startEncounter(seed,outer,2,true,'kelda155','auto')
  while(!s.result&&s.time<early)step(s)
  assert.equal(s.time,early)
  assert.ok(!s.result&&s.battle.guided&&s.battle.traffic.diverted===outer&&s.battle.support.left===30)
  function finish(mode){
    const run=structuredClone(s),b=run.battle,c=b.cargo
    const at=mode==='booked'||mode==='arrival'?early:late
    while(!run.result&&run.time<at)step(run)
    assert.equal(run.time,at)
    assert.ok(['Inbound','Waiting','Resumed'].includes(c.state))
    const state=c.state
    const watch=mode==='adaptive'?state!=='Waiting':mode!=='original'
    if(watch){
      assert.ok(order(run,mode==='booked'?'bookWatch':'arrivalWatch'))
      assert.equal(b.support.left,0)
      assert.equal(c.watchAt,at)
    }
    if(mode==='booked'){
      assert.equal(run.goal.hold,12)
      assert.equal((outer?b.traffic.main:b.traffic.alternate).hold,210)
    }
    while(!run.result&&!['Delivered','Diverted'].includes(c.state))step(run)
    assert.ok(!run.result)
    if(mode==='booked')assert.equal(run.goal.hold,12)
    const file=!filingIssue(run)
    assert.equal(!!b.secured,watch&&c.state==='Delivered')
    assert.equal(file,!watch&&c.state==='Diverted')
    const result=play(run,file)
    if(credit(result))assert.ok(b.secured||file)
    return {state,watch,cargo:c.state,resolved:run.time,hold:run.goal.hold,...result}
  }
  const branches=Object.fromEntries(modes.map(m=>[m,finish(m)]))
  for(const run of Object.values(branches)){
    assert.equal(run.cargo,branches.original.cargo)
    assert.equal(run.resolved,branches.original.resolved)
  }
  return branches
}
const rows=(process.argv.includes('--holdout')?holdout:paired).map(seed=>{
  const north=departure(seed,false),outer=departure(seed,true)
  return {seed,north,outer}
})
function median(values){
  const a=values.sort((a,b)=>a-b),n=a.length
  return n?(a[Math.floor(n/2)]+a[Math.floor((n-1)/2)])/2:null
}
function summarize(route){
  const runs=rows.map(r=>r[route]),summary={}
  for(const m of modes){
    const cases=runs.map(r=>r[m])
    const count=f=>cases.filter(f).length
    summary[m]={accepted:count(r=>r.watch),returned:count(returned),medianReturn:median(cases.filter(returned).map(r=>r.time))}
    for(const key of ['credit','home','timeout','lost'])summary[m][key]=count(r=>r.end===key)
  }
  for(const m of modes.slice(1)){
    const both=runs.filter(r=>returned(r.booked)&&returned(r[m]))
    const diff=both.map(r=>r[m].time-r.booked.time)
    function compare(test){
      const only=(a,b)=>rows.filter(r=>test(r[route][a])&&!test(r[route][b])).map(r=>r.seed)
      return {bookedOnly:only('booked',m),otherOnly:only(m,'booked')}
    }
    summary['bookedVs'+m]={returned:compare(returned),credit:compare(credit),bothHome:both.length,
      medianSecondsSaved:median(diff),faster:diff.filter(x=>x>0).length,slower:diff.filter(x=>x<0).length}
  }
  return summary
}
console.log(JSON.stringify({summary:{early,late,starts:rows.length,north:summarize('north'),outer:summarize('outer')},rows}))
