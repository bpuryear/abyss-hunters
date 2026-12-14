import test from 'node:test'
import assert from 'node:assert/strict'
import {newFront, advance, sectors, threat} from './front.js'

const success = {win:true, hull:76.5, repairs:1, ammo:4}
const failure = {...success,win:false}

test('North Line replay preserves the public forecast and the prior save',()=>{
  assert.deepEqual(sectors,['Rime','Sula','Varg','Hest','Narvik'])
  const layouts=new Set()
  for(let seed=0;seed<128;seed++){
    const c=newFront(seed)
    layouts.add(c.front.join(','))
    assert.deepEqual(c,newFront(seed))
    const copy=JSON.parse(JSON.stringify(c))
    const i=threat(c)
    assert.equal(i,threat(copy))
    assert.ok(c.front[i]>-2)
    const n=advance(c,i,success)
    assert.equal(n.front[i],Math.min(2,c.front[i]+2))
    assert.equal(n.turn,2)
    assert.equal(n.hull,76.5)
    assert.equal(n.repairs,1)
    assert.equal(n.ammo,4)
    assert.deepEqual(n,advance(copy,i,success))
    assert.deepEqual(c,newFront(seed))
    assert.notEqual(c.front,n.front)
  }
  assert.ok(layouts.size>30)
})

test('winning away from the announced push leaves the threatened sector exposed',()=>{
  const c=newFront(), target=threat(c), chosen=(target+1)%5
  const won=advance(c,chosen,success), lost=advance(c,target,failure)
  const after=c.front.slice()
  after[target]--
  assert.deepEqual(lost.front,after)
  after[chosen]=Math.min(2,after[chosen]+2)
  assert.deepEqual(won.front,after)
})

test('refitting replenishes stores while the line moves without the player',()=>{
  const c={...newFront(),hull:1,repairs:0,ammo:0}
  const next=advance(c,null,null)
  assert.equal(next.hull,100)
  assert.equal(next.repairs,2)
  assert.equal(next.ammo,6)
  assert.equal(next.turn,2)
  const i=threat(c)
  assert.equal(next.front[i],c.front[i]-1)
})

test('three sectors decide control, and hull loss is final',()=>{
  const c={...newFront(1989),front:[2,2,0,0,0]}
  // Announce a push into a neutral sector for this fixture.
  assert.equal(c.front[threat(c)],0)
  const win=advance(c,threat(c),success)
  assert.equal(win.result,'win')
  const sunk=advance(c,threat(c),{...failure,hull:0})
  assert.equal(sunk.result,'loss')
  assert.deepEqual(advance(sunk,0,null),sunk)
  const bad={...newFront(),front:[-2,-2,-1,-1,-1]}
  assert.equal(advance(bad,0,null).result,'loss')
})

test('turn twelve resolves on the post-push balance and ties fail',()=>{
  for (const [front,result] of [[[1,1,0,0,0],'win'],[[1,0,0,0,0],'loss'],[[0,0,0,0,0],'loss']]) {
    const final=advance({...newFront(),turn:12,front},0,null)
    assert.equal(final.turn,12)
    assert.equal(final.result,result)
  }
})

test('contesting a push outperforms drifting through sectors over a seeded sweep',()=>{
  // An illustrative schedule: three patrols, then a refit. Outcomes are inputs.
  function run(seed,policy) {
    let c=newFront(seed)
    for (let turn=1;turn<=12;turn++) {
      const i=policy==='contest'?threat(c):(seed+turn)%5
      const outcome={...success,ammo:c.ammo-2,win:(seed+turn)%6!==0}
      c=advance(c,i,policy==='refit'||c.ammo===0 ? null : outcome)
      assert.ok(c.front.every(v=>Number.isInteger(v)&&Math.abs(v)<=2))
      if (c.result) return Number(c.result==='win')
    }
    assert.fail('campaign exceeded 12 turns')
  }
  const totals=['contest','drift','refit'].map(p=>{
    let wins=0
    for(let seed=0;seed<512;seed++) wins+=run(seed,p)
    return wins
  })
  assert.ok(totals[0]>totals[1] && totals[0]<512,JSON.stringify(totals))
  assert.equal(totals[2],0)
})
