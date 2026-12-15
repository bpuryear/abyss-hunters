import test from 'node:test'
import assert from 'node:assert/strict'
import {currentAt,newCurrent} from './current.js'

const speed = v => Math.hypot(v.x,v.y) / .514444

test('currents replay independently of creation order and survive a JSON round trip',()=>{
  assert.deepEqual(currentAt(undefined,90),{x:0,y:0})
  for(const seed of [0,1,1987,0xffffffff]){
    const profile=newCurrent(seed,'Settled')
    newCurrent(seed+1,'Gale')
    assert.deepEqual(newCurrent(seed,'Settled'),profile)
    const saved=JSON.parse(JSON.stringify(profile))
    for(const depth of [0,38,47.5,90,122,160,220]){
      assert.deepEqual(currentAt(saved,depth),currentAt(profile,depth))
    }
    const flow=currentAt(profile,40)
    flow.x=99
    assert.deepEqual(profile,saved)
  }
})

test('opposing layers are predominantly north/south with both directions and turns represented',()=>{
  const counts=[0,0,0,0]
  let min=Infinity,max=0
  for(let seed=0;seed<256;seed++){
    const calm=newCurrent(seed,'Calm')
    const middle=newCurrent(seed,'Settled')
    const gale=newCurrent(seed,'Gale')
    assert.ok(speed(calm.shallow)<speed(middle.shallow)&&speed(middle.shallow)<speed(gale.shallow))
    const {shallow:a,deep:b,turn}=middle
    assert.ok(Math.abs(a.y)>2*Math.abs(a.x)&&Math.abs(b.y)>2*Math.abs(b.x))
    assert.ok(a.y*b.y<0&&Math.abs(a.x*b.y-a.y*b.x)<1e-12)
    counts[(a.y>0?2:0)+(turn.x>0?1:0)]++
    for(const p of [calm,middle,gale]){
      for(let d=40;d<=140;d++){
        const kn=speed(currentAt(p,d))
        assert.ok(kn>=.3&&kn<=1.7)
        min=Math.min(min,kn)
        max=Math.max(max,kn)
      }
    }
  }
  assert.ok(counts.every(n=>n>32))
  assert.ok(min<.35&&max>1.6)
})

test('smooth shear joins constant layers and passes through the transverse current',()=>{
  const profile=newCurrent(17,'Gale')
  const delta=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  assert.deepEqual(currentAt(profile,0),currentAt(profile,40))
  assert.deepEqual(currentAt(profile,140),currentAt(profile,220))
  assert.ok(delta(currentAt(profile,40.01),profile.shallow)<1e-7)
  assert.ok(delta(currentAt(profile,139.99),profile.deep)<1e-7)
  assert.ok(delta(currentAt(profile,90),profile.turn)<1e-12)
  for(let d=40;d<140;d++)assert.ok(delta(currentAt(profile,d),currentAt(profile,d+1))<.05)
})
