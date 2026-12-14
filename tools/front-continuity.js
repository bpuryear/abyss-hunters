// Save across watch boundaries, with crew, repair and pending-attack state in play.
import assert from 'node:assert/strict'
import {newFront,advance,threat} from '../front.js'
import {sortie,order,step} from '../sim.js'
import {loadPatrol,savePatrol} from '../save.js'
import {moves} from '../battle.js'
const total=Number(process.env.CAMPAIGNS||128)
const storage={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
const stats={campaigns:total,patrols:0,ticks:0,saves:0,pending:0,repairs:0,victories:0}
function update(s){
  const b=s.battle
  if(s.time===197)order(s,'speed',0)
  if(s.time===b.due-30){
    if(s.hull<60&&s.repairs)order(s,'repair')
    const choice=b.pending?'commit':b.ammo&&b.round%3!==1?'torpedo':b.intent==='strike'?'brace':'press'
    assert.ok(moves.includes(choice))
    order(s,'move',choice)
  }
  step(s)
}
for(let i=0;i<total;i++){
  let c=newFront(Math.imul(i,2654435761)>>>0)
  while(!c.result){
    if(c.ammo<2||c.hull<40){c=advance(c,null,null);continue}
    const index=threat(c),s=sortie(c,index)
    let clone=structuredClone(s)
    stats.patrols++
    while(!s.result){
      update(s);update(clone)
      stats.ticks++
      if(!s.result&&(s.time%67===0||s.time===s.battle.due-1)){
        assert.ok(savePatrol(clone,storage))
        const {state,recovered}=loadPatrol(storage)
        assert.ok(state&&!recovered)
        clone=state
        stats.saves++
        if(clone.battle.pending)stats.pending++
        if(clone.repairing)stats.repairs++
      }
    }
    assert.deepEqual(s,clone)
    c=advance(c,index,{win:s.result==='win',ammo:s.battle.ammo,hull:s.hull,repairs:s.repairs})
  }
  if(c.result==='win')stats.victories++
}
console.log(stats)
