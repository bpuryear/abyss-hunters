// OUT=results/solo-check node tools/solo-check.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,writeFile} from 'node:fs/promises'
import {unit,pose,fresh,tick,marginCm} from './escort-sampling.mjs'
import {regionalBed} from '../regional-bed.js'
import {encodeBattle,decodeBattle} from '../single-check.js'

// Recorded on 115 and 116 before the respective patrol changes. Each digest covers every
// post-step [x,y,heading,speed] in order, independent of journal checksums.
const fixtures=[
  {seed:7,raw:'[115,7,0,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],282476080]',
    petrel:'34ba2f71d8d85d19fc6bd4fc8844ce1e331699a205b622b5578bae9ab4a8e45e',
    tern:'98bbe7386fedb27313aa72954c9f16aca0599a064f2f4e6576872a8a9b660a9e'},
  {seed:8,petrel116:'65dbdd677472b03b42fbf33e781c2d8f60e4f78fe697dcb47bb820ed3d6c3238',
    raw:'[115,8,0,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],3947898283]',
    petrel:'6110f22e35e585d0a7136a4f776156378fb3e9213f587d64acb9373e515404ca',
    tern:'79b5dc609e73b6126cae4ee6b7550a19f1f7cd13ed50ae1f46a9b9399e77e03a'},
  {seed:10,petrel116:'85e50c2f68de07d8d673ae24733791b8ff1584b2eeef3a720c2c75118ce3aeec',
    raw:'[115,10,0,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],189133238]',
    petrel:'bd692aeaf49eeffc83dcb8355a092378a8739d0b69d4ef01fb90c66c6c1416e5',
    tern:'22f3eb0a8dfcba2225e11c4e41c5437af894b90c37536f724c63a39f0d46d0a8'}
]
const short116='[116,7,0,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],2542284823]'
const turnAt=330,end=14400,abruptAboveDeg=1.000001

function track(s,bed,id,maxKnots){
  const hash=createHash('sha256')
  let previous=pose(unit(s,id)),minCm=1e6
  const stats={minStepM:Infinity,maxStepM:0,maxTurnDeg:0,worstAt:null,abruptTurns:0,firstAbrupt:null}
  return {
    sample(){
      const v=unit(s,id)
      const previousMin=minCm
      minCm=marginCm(bed,v,minCm)
      if(minCm<previousMin)stats.minClearanceAt=s.time
      const stepM=Math.hypot(v.x-previous[0],v.y-previous[1])
      assert.ok(stepM<=maxKnots*.514444+.001,`${id} moved ${stepM} m at ${s.time}`)
      stats.minStepM=Math.min(stats.minStepM,stepM)
      stats.maxStepM=Math.max(stats.maxStepM,stepM)
      const turn=Math.abs((v.heading-previous[2]+540)%360-180)
      if(turn>stats.maxTurnDeg){
        stats.maxTurnDeg=turn
        stats.worstAt=s.time
      }
      if(turn>abruptAboveDeg){
        stats.abruptTurns++
        stats.firstAbrupt??={time:s.time,from:previous[2],to:v.heading,turnDeg:turn}
      }
      previous=pose(v)
      hash.update(JSON.stringify(previous))
    },
    finish(){
      return {...stats,minKeelClearanceM:minCm/100,trackSHA256:hash.digest('hex')}
    }
  }
}

function run(fixture,version){
  const {seed}=fixture
  const raw=version===115?fixture.raw:seed===7&&version===116?short116:null
  const {state:s,inputs}=raw?decodeBattle(raw,'raider'):fresh(seed)
  const opening=encodeBattle(s,inputs)
  assert.equal(JSON.parse(opening)[0],version)
  if(raw)assert.equal(opening,raw)
  const group=s.battle.passage,patrol=group.petrel,bed=regionalBed(s)
  const lead=track(s,bed,'C04',6),escort=track(s,bed,'C06',12)
  let afterTurnCm=1e6,closestM=Infinity
  assert.equal(patrol.requestAt,540)
  if(version===117)assert.equal(patrol.outerTurnAt,turnAt)
  for(let time=1;time<=end;time++){
    tick(s)
    assert.equal(s.time,time)
    const transferred=seed===7&&time>=540
    assert.deepEqual(group.members,transferred?['C05']:['C05','C06'])
    assert.deepEqual(patrol.members,transferred?['C04','C06']:['C04'])
    assert.equal(patrol.phase,seed!==7&&time>=540?'unescorted':'under way')
    assert.equal(s.contacts.filter(v=>v.id==='C06').length,1)
    assert.ok(!s.battle.sweep&&!s.battle.response)
    lead.sample()
    escort.sample()
    const petrel=unit(s,'C04'),tern=unit(s,'C06')
    if(time>=turnAt)afterTurnCm=marginCm(bed,petrel,afterTurnCm)
    closestM=Math.min(closestM,Math.hypot(petrel.x-tern.x,petrel.y-tern.y))
  }
  assert.equal(group.arrived,seed===7?505:574)
  assert.equal(patrol.assigned,seed===7?540:undefined)
  assert.equal(patrol.vacant,seed===7?undefined:540)
  assert.equal(patrol.joined,seed!==7?undefined:version===117?5292:5971)
  const petrel=lead.finish(),tern=escort.finish()
  if(version!==117)assert.equal(tern.trackSHA256,fixture.tern)
  if(version===117){
    assert.ok(afterTurnCm>=1500)
    assert.ok(closestM>=575)
  }
  assert.equal(tern.abruptTurns,0)
  if(version===116&&seed===7)assert.equal(petrel.abruptTurns,9)
  if(raw)assert.equal(petrel.trackSHA256,fixture.petrel)
  else {
    if(seed!==7)assert.equal(petrel.trackSHA256,fixture.petrel116)
    assert.equal(petrel.abruptTurns,0)
    assert.ok(petrel.maxTurnDeg<=.300001)
    assert.ok(petrel.minStepM>=6*.514444-.001)
    assert.ok(petrel.minKeelClearanceM>0)
  }
  return {seed,version,opening,keldaArrivedAt:group.arrived,requestAt:patrol.requestAt,
    assignedAt:patrol.assigned??null,vacantAt:patrol.vacant??null,joinedAt:patrol.joined??null,
    closestM,minPetrelClearanceFromTurnM:afterTurnCm/100,
    patrolPhase:patrol.phase,patrolMembers:patrol.members,passageMembers:group.members,petrel,tern}
}

const runs=fixtures.flatMap(f=>f.seed===7?[run(f,115),run(f,116),run(f,117)]:[run(f,115),run(f,116)])
const report={mission:'raider',speed:0,end,turnAt,abruptAboveDeg,runs}
const out=process.env.OUT||'results/solo-check'
await mkdir(out,{recursive:true})
const json=JSON.stringify(report,null,2)
await writeFile(out+'/report.json',json+'\n')
console.log(json)
