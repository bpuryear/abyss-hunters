import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadCaptain} from './captain-save.js'
import {order,step} from './sim.js'
import {respond} from './combat-watch.js'

const seed=readFileSync(new URL('./docs/evidence/expired-sinking/wolf.json',import.meta.url),'utf8')
for(const [delay,evade,outcome] of [[0,false,'ended'],[4,true,'miss'],[4,false,'hit']]){
  test('Second hunt · follow-up after '+delay+' s, '+(evade?'evade':'hold')+' → '+outcome,()=>{
    const {state:s}=loadCaptain({getItem:()=>seed}).replay,b=s.battle
    function advance(seconds){
      while(seconds--&&!s.result){step(s);respond(s)}
    }
    for(let i=0;i<3;i++){
      order(s,'survey','Sonar')
      advance(12)
    }
    b.selected='C04'
    function launch(){
      order(s,'prepare','single')
      advance(4)
      order(s,'fire')
      advance(36)
    }
    launch()
    assert.equal(b.incoming.id,'incoming-88')
    assert.equal(b.incoming.orderId,b.weapon.id)
    advance(delay)
    launch()
    assert.equal(b.weapon.id,'order-'+(92+delay))
    assert.equal(b.incoming.orderId,'order-52')
    assert.equal(b.career.engagements[0].sunkAt,128+delay)
    assert.equal(b.incoming.phase,delay?'confirmed':'ended')
    if(evade)assert.ok(order(s,'evade'))
    order(s,'heading',20)
    advance(156-s.time)
    assert.equal(b.ammo,3)
    assert.equal(b.incoming.phase,outcome)
    assert.equal(b.incoming.damageId,outcome==='hit'?'damage-154':undefined)
    advance(1500)
    assert.deepEqual([s.time,s.result],outcome==='hit'?[754,'loss']:[1272,'win'])
  })
}
