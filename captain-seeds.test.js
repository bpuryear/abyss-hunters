import test from 'node:test'
import assert from 'node:assert/strict'
import {campaignSeeds} from './captain-calendar.js'
import {campaignExits} from './captain-ui.js'
import {newCaptain,saveCaptain,loadCaptain,settleCaptain,nextCaptain,endCaptain} from './captain-save.js'
import {startCareerPatrol} from './captain-patrol.js'
import {campaignHistory} from './captain-timeline.js'
import {serviceLedger} from './captain-review.js'
import {record} from './single-check.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

test('Campaign excludes unsupported ocean and training seeds',()=>{
  for(const seed of ['8',-1,9,null,7.1,11]){
    assert.equal(newCaptain('Reid','free',seed),null)
    assert.throws(()=>startCareerPatrol('free',false,seed),/seed/)
  }
})

for(const seed of campaignSeeds){
  for(const [mission,heading] of [['ferry',22],['free',36],['free',22]]){
    test('Seed '+seed+' · '+mission+' · '+heading+'° through two departures and accord',()=>{
      let raw=null
      const store={getItem:()=>raw,setItem:(k,v)=>{raw=v}}
      function voyage(c,course){
        const state=startCareerPatrol(c.mission,c.events.includes('lark-sailing'),seed)
        const inputs=[[0,'ocean207-2',0,'manual']]
        const exits=campaignExits(seed)
        const gate=exits[state.goal.name==='East exit'?'east':'west']
        assert.equal(gate.km,(Math.hypot(state.goal.x,state.goal.y)/1000).toFixed(1))
        assert.equal(gate.hold,state.goal.hold)
        order(state,'heading',course)
        record(inputs,state,'heading',course)
        while(!state.result&&state.time<2700){
          if(state.time===899||state.time===1200){
            const saved=saveCaptain(c,state,inputs,raw,store)
            assert.ok(saved.ok,saved.reason)
            const loaded=loadCaptain(store)
            assert.equal(loaded.career.seed,seed)
            assert.deepEqual(loaded.replay.state,state)
          }
          if(state.time===1200)order(state,'guide')
          step(state)
          respond(state)
        }
        assert.equal(state.result,'win')
        assert.ok(settleCaptain(c,state,raw,store).ok)
        return loadCaptain(store).career
      }
      const first=voyage(newCaptain('Reid',mission,seed),heading)
      const helped=heading===22,mail=helped&&seed!==8
      assert.equal(first.portReport.responder,helped?'Sable':seed===8?'none':'Lark')
      assert.equal(first.portReport.reliefAvailable,seed!==8)
      assert.equal(nextCaptain(first,mail?'replacement':'onward'),null)
      const second=voyage(nextCaptain(first,mail?'onward':'replacement'),mail?22:335)
      assert.ok(second.secondReport.collectedAt>0)
      assert.ok(endCaptain(second,null,raw,store).ok)
      const {career}=loadCaptain(store)
      assert.deepEqual(career.portReport,first.portReport)
      assert.equal(career.events.includes('lark-sailing'),mail)
      assert.equal(serviceLedger(career).assisted,Number(mission==='free'&&helped))
      assert.equal(campaignHistory(career).some(e=>e.source==='Lark'),seed!==8)
    })
  }
}
