// Run with node tools/live-brief-saves.mjs. Continue verified second departures.
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {loadCaptain,saveWar} from '../captain-save.js'
import {respond} from '../combat-watch.js'
import {holdingFire} from '../escort-response.js'
import {order,step} from '../sim.js'
import {record} from '../single-check.js'
import {patrolTargets,warReport} from '../war-patrol.js'

const directory=new URL('../docs/evidence/live-brief/',import.meta.url)
mkdirSync(directory,{recursive:true})
function generate(name,departure,id,time,remaining){
  let raw=readFileSync(new URL('../faslane-service/1440-'+departure+'-sailed.json',directory),'utf8')
  const storage={getItem:()=>raw,setItem:(_,data)=>raw=data}
  const {career,journal,replay}=loadCaptain(storage)
  const {state:s,inputs}=replay
  const withdraw=name==='withdraw'
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value),key)
  }
  function wait(seconds){
    while(seconds--){
      step(s)
      assert.equal(s.result,null)
      respond(s)
    }
  }
  for(let i=0;i<4&&!s.battle.seen164[id];i++){
    issue('survey','Sonar')
    wait(12)
  }
  assert.ok(s.battle.seen164[id])
  issue('select',id)
  issue('prepare',withdraw?'single':'heavy')
  wait(withdraw?4:24)
  issue('fire')
  wait(36)
  if(withdraw)issue('breakOff')

  assert.ok(saveWar(career,journal.slice(0,1),s,inputs,raw,storage).ok)
  const restored=loadCaptain(storage).replay.state
  const b=restored.battle
  assert.equal(restored.time,time)
  assert.equal(restored.result,null)
  assert.ok(b.career.second)
  assert.equal(b.career.mission,'wolf')
  assert.equal(holdingFire(b),withdraw)
  assert.equal(b.career.heavySpent,!withdraw)
  const {sunk,damaged}=warReport(restored)
  assert.deepEqual(sunk,withdraw?[]:[id])
  assert.deepEqual(damaged,withdraw?[id]:[])
  assert.deepEqual(patrolTargets(b.career).filter(target=>!sunk.includes(target)),remaining)
  writeFileSync(new URL('second-'+name+'.json',directory),raw)
}

generate('withdraw','no-fire','C05',52,['C04','C05'])
generate('loss','no-fire','C05',72,['C04'])
generate('clear','sunk','C04',96,[])
