// Replay untouched Open ocean departures. No clock jumps or fixture edits.
// BASELINE=1 records the ambiguous wording on 0.126 before the UI change.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {clock} from '../operations.js'
import {encodeBattle,decodeBattle} from '../single-check.js'
import {updateWatchLine} from '../watch-line.js'

function display(s){
  const nodes={}
  const get=id=>nodes[id]??={firstElementChild:{},lastElementChild:{},flags:{},
    classList:{toggle(k,v){nodes[id].flags[k]=Boolean(v)}},setAttribute(){}}
  updateWatchLine(s,get,get,true)
  const {firstElementChild,lastElementChild,flags}=nodes.mainLane
  return {time:s.time,title:firstElementChild.textContent,status:lastElementChild.textContent,
    closed:flags.closed,inbound:flags.inbound}
}

const baseline=process.env.BASELINE==='1'
const log=[]
for(const seed of [1987,1,6]){
  const s=startEncounter(seed,false,0,true,'ocean112')
  const {closes,opens}=s.battle.traffic
  const inputs=[[0,'ocean112',0]]
  const checks=new Set([0,closes-1,closes,closes+1,opens-1,opens,opens+1])
  const snapshots=[]
  let restored
  while(!s.result&&s.time<=opens+1){
    const row=display(s)
    assert.equal(row.closed,s.time>=closes&&s.time<opens,JSON.stringify(row))
    if(restored)assert.deepEqual(display(restored),row)
    if(checks.has(s.time)){
      restored=decodeBattle(encodeBattle(s,inputs)).state
      assert.ok(restored)
      assert.deepEqual(display(restored),row)
      snapshots.push(row)
    }
    step(s)
    step(restored)
  }
  if(seed!==1987)assert.equal(snapshots.length,checks.size)
  log.push({seed,closes,opens,verifiedTo:s.time-1,result:s.result,snapshots})
}
const dir='docs/evidence/core127/bound'
await mkdir(dir,{recursive:true})
await writeFile(dir+'/'+(baseline?'old':'current')+'.json',JSON.stringify(log,null,2)+'\n')
for(const {seed,closes,opens,verifiedTo,snapshots} of log){
  console.log({seed,closes,opens,verifiedTo},snapshots.map(r=>r.status))
  if(!baseline)for(const row of snapshots){
    if(row.time<closes){
      assert.match(row.status,/open|clear/i)
      assert.ok(row.status.includes(clock(closes)),row.status)
    }else if(row.closed){
      assert.match(row.status,/left|until|opens|closed/i)
      assert.ok(row.status.includes(clock(opens-row.time))||row.status.includes(clock(opens)),row.status)
    }else{
      assert.match(row.status,/open|clear/i)
      assert.doesNotMatch(row.status,/blocked|closed|left|\d+:\d+/i)
    }
  }
}
