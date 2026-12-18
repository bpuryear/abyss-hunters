// OUT=results/escort-station node tools/escort-station.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,writeFile} from 'node:fs/promises'
import {unit,pose,fresh,tick,marginCm} from './escort-sampling.mjs'
import {regionalBed} from '../regional-bed.js'
import {encodeBattle,decodeBattle} from '../single-check.js'

// Frozen before changing the default. The journal checksum covers commands,
// so also pin Tern's actual [x,y,heading,speed] at every second of the run.
const fixtures=[
  {seed:7,raw:'[114,7,0,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],1460048589]',
    track:'7414735df712cb11c2ab235355d07f42a9f882693f4b3acafbd6570b4791f178'},
  {seed:8,raw:'[114,8,0,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],2311701686]',
    track:'79b5dc609e73b6126cae4ee6b7550a19f1f7cd13ed50ae1f46a9b9399e77e03a'}
]
const short116={seed:7,raw:'[116,7,0,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],2542284823]',
  track:'98bbe7386fedb27313aa72954c9f16aca0599a064f2f4e6576872a8a9b660a9e'}
const from=6000,reloadAt=9000,end=14400,abruptAboveDeg=1.000001

function run({seed,raw,track},version){
  const replay=version===114||version===116&&seed===7
  const {state:s,inputs}=replay?decodeBattle(raw,'raider'):fresh(seed)
  const group=s.battle.passage,patrol=group.petrel,bed=regionalBed(s)
  assert.equal(patrol.stationKeeping,version>=116?true:undefined)
  assert.equal(JSON.parse(encodeBattle(s,inputs))[0],version)
  const errors=[],fromJoin=[],hash=createHash('sha256')
  let previous=pose(unit(s,'C06')),minCm=1e6,maxStepM=0,maxTurnDeg=0,abruptTurns=0
  let resumed,checkpoint
  for(let time=1;time<=end;time++){
    tick(s)
    assert.equal(s.time,time)
    const tern=unit(s,'C06'),petrel=unit(s,'C04')
    const transferred=seed===7&&time>=540
    assert.equal(s.contacts.filter(v=>v.id==='C06').length,1)
    assert.deepEqual(group.members,transferred?['C05']:['C05','C06'])
    assert.deepEqual(patrol.members,transferred?['C04','C06']:['C04'])
    assert.ok(!s.battle.sweep&&!s.battle.response)
    if(transferred){
      const error=Math.hypot(tern.x-petrel.x-180,tern.y-petrel.y-620)
      if(time>=from)errors.push(error)
      if(patrol.joined)fromJoin.push(error)
    }
    minCm=marginCm(bed,tern,minCm)
    maxStepM=Math.max(maxStepM,Math.hypot(tern.x-previous[0],tern.y-previous[1]))
    const turn=Math.abs((tern.heading-previous[2]+540)%360-180)
    maxTurnDeg=Math.max(maxTurnDeg,turn)
    if(turn>abruptAboveDeg)abruptTurns++
    previous=pose(tern)
    hash.update(JSON.stringify(previous))
    if(time===reloadAt){
      checkpoint=encodeBattle(s,inputs)
      resumed=decodeBattle(checkpoint,'raider')
      assert.deepEqual(resumed.state,s)
      assert.equal(encodeBattle(resumed.state,resumed.inputs),checkpoint)
    }else if(resumed){
      tick(resumed.state)
      assert.deepEqual(pose(unit(resumed.state,'C06')),previous)
    }
  }
  assert.deepEqual(resumed.state,s)
  assert.equal(encodeBattle(resumed.state,resumed.inputs),encodeBattle(s,inputs))
  assert.equal(seed===7?patrol.assigned:patrol.vacant,540)
  const trackSHA256=hash.digest('hex')
  if(replay||seed===8)assert.equal(trackSHA256,track)
  errors.sort((a,b)=>a-b)
  const stationErrorM=errors.length?{samples:errors.length,max:errors.at(-1),
    mean:errors.reduce((a,b)=>a+b,0)/errors.length,p95:errors[Math.ceil(errors.length*.95)-1]}:null
  const maxErrorFromJoinM=fromJoin.length?Math.max(...fromJoin):null
  assert.equal(patrol.joined,seed!==7||version===114?undefined:version===116?5971:5292)
  if(patrol.joined){
    assert.equal(fromJoin.length,end-patrol.joined+1)
    assert.ok(maxErrorFromJoinM<30)
  }
  assert.equal(abruptTurns,0)
  assert.ok(maxStepM<=12*.514444+.001)
  return {seed,version,assignedAt:patrol.assigned??null,joinedAt:patrol.joined??null,oneDuty:true,stationErrorM,maxErrorFromJoinM,
    minKeelClearanceM:minCm/100,maxStepM,maxTurnDeg,abruptTurns,trackSHA256,checkpoint,reloadMatched:true}
}

const runs=fixtures.flatMap(f=>f.seed===7
  ?[run(f,114),run(short116,116),run(f,117)]
  :[run(f,114),run(f,116)])
const report={mission:'raider',speed:0,end,stationFrom:from,reloadAt,abruptAboveDeg,runs}
const out=process.env.OUT||'results/escort-station'
await mkdir(out,{recursive:true})
const json=JSON.stringify(report,null,2)
await writeFile(out+'/report.json',json+'\n')
console.log(json)
