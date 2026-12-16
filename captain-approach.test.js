import test from 'node:test'
import assert from 'node:assert/strict'
import {loadCaptain,newCaptain,nextCaptain,settleCaptain} from './captain-save.js'
import {prepareDeparture} from './captain-flow.js'
import {pickupApproach} from './captain-ui.js'
import {canTakeMail,canTakeSupplies,mailSite,pierSite} from './captain-calendar.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

function atPort(seed,help){
  const first=newCaptain('Reid','free',seed,help)
  const {state:s}=prepareDeparture(first)
  while(!s.result&&s.time<1200){step(s);respond(s)}
  order(s,'guide')
  while(!s.result&&s.time<4000){step(s);respond(s)}
  assert.equal(s.result,'win')
  let raw=null
  const store={getItem:()=>raw,setItem:(_,value)=>{raw=value}}
  assert.ok(settleCaptain(first,s,null,store).ok)
  return loadCaptain(store).career
}

for(const [seed,mail] of [[7,true],[10,true],[7,false]]){
  const port=atPort(seed,mail)
  for(const linden of [false,true]){
    const site=mail?mailSite(0):pierSite
    test(site.name+' · seed '+port.seed+' · '+(linden?'Linden':'West')+' preview matches every eligible second at 9 kn',()=>{
      const {state:s}=prepareDeparture(nextCaptain(port,'explore',linden))
      assert.equal(s.speed,9)
      const prediction=pickupApproach(port.seed,linden,mail)
      const eligible=mail?canTakeMail:canTakeSupplies
      const ticks=[]
      for(let t=0;t<=site.due;t++){
        assert.equal(s.time,t)
        if(eligible(s))ticks.push(t)
        step(s)
        respond(s)
      }
      assert.equal(ticks.length>0,linden===mail)
      if(!ticks.length)return assert.equal(prediction,undefined)
      assert.deepEqual(prediction,{start:ticks[0],end:ticks.at(-1)})
      assert.equal(ticks.length,prediction.end-prediction.start+1)
    })
  }
}
