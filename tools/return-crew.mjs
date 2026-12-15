import {inside} from '../battle.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {supportState} from '../support.js'
import {patchOffer} from '../patch.js'
import assert from 'node:assert/strict'
export function play(base,file,legacy=false){
  const s=structuredClone(base),b=s.battle
  let orders=0,held=0
  function issue(key,value){
    assert.ok(order(s,key,value)||key==='repair'&&s.repairing||key==='speed'&&s.targetSpeed===value)
    orders++
  }
  if(!b.secured)issue(file?'fileDiversion':'withdraw')
  let restart=false
  while(!s.result&&s.time<s.deadline){
    if(b.own.water>0&&b.support.active<0&&supportState(s,2).available)issue('support',2)
    if(restart&&!s.repairing){
      if(!legacy&&inside(s))held++
      else issue('speed',16)
      restart=false
    }
    if(s.time-b.lastOwn>=5&&!s.repairing&&!b.patch?.remaining){
      const offer=patchOffer(s)
      if(offer&&!offer.unsafe)issue('patch')
      else if((b.own.drive||b.own.helm||b.own.trim)&&s.repairs&&s.deadline-s.time>=60){
        issue('repair')
        restart=true
      }
    }
    step(s)
    respond(s)
  }
  assert.ok(s.result)
  return {end:s.result==='win'?'credit':b.returned?'home':s.hull?'timeout':'lost',time:s.time,orders,held}
}
