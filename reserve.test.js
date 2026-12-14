import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advance,newFront,outlook,standing,threat} from './front.js'
import {validFront,command} from './campaign.js'
import {readFront,writeFront} from './checkpoint.js'

const victory={win:true,hull:73,ammo:1,repairs:0}
test('covered refit costs one turn and clears damage without moving the line',()=>{
  const c={...newFront(3),hull:73,ammo:1,repairs:0,systems:{drive:1,helm:0,trim:0,water:50,work:0}}
  const next=advance(c,null,null,true)
  assert.deepEqual(next.front,c.front)
  assert.equal(next.turn,2)
  assert.equal(next.reserveUsed,true)
  assert.equal(next.hull,100)
  assert.equal(next.ammo,6)
  assert.equal(next.repairs,2)
  assert(!next.systems)
  assert.throws(()=>advance(next,null,null,true))
  assert.throws(()=>advance(c,0,victory,true))
  assert.equal(c.reserveUsed,undefined)
  const second=advance(next,threat(next),victory)
  assert(second.reserveUsed)
  assert(advance(second,null,null).reserveUsed)
})
test('reserve can prevent an immediate loss but cannot extend the campaign',()=>{
  const c={...newFront(2),front:[2,1,-1,-2,-2],turn:10}
  assert.equal(threat(c),2)
  assert.equal(outlook(c,'refit').success.result,'loss')
  assert.equal(outlook(c,'cover').success.result,null)
  assert.equal(outlook({...c,turn:12},'cover').success.result,'loss')
  const last={...c,turn:12,front:[2,1,0,-1,-1]}
  assert.equal(outlook(last,'cover').success.result,'win')
  assert.equal(outlook(last,'refit').success.result,'loss')
})
test('forecast agrees with every resolved survivor branch without changing the checkpoint',()=>{
  for(let seed=1;seed<=64;seed++){
    let c=newFront(seed)
    while(!c.result){
      const snapshot=structuredClone(c)
      for(let i=0;i<5;i++){
        const prediction=outlook(c,i)
        for(const win of [true,false]){
          const after=advance(c,i,{...victory,win})
          assert.deepEqual(win?prediction.success:prediction.failure,
            {...standing(after),front:after.front,result:after.result})
        }
      }
      assert.deepEqual(c,snapshot)
      c=c.turn%2?advance(c,threat(c),victory):advance(c,null,null)
    }
  }
})
test('legacy fronts receive one reserve and checkpoints remember its use',()=>{
  const memory={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
  const c=newFront()
  assert(validFront(c))
  assert(!validFront({...c,reserveUsed:'yes'}))
  const spent=advance(c,null,null,true)
  assert(writeFront(spent,memory))
  assert.deepEqual(readFront(memory).front,spent)
  assert.match(command(spent,true,false),/Reserve spent/)
})
