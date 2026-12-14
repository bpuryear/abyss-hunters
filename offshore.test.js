import test from 'node:test'
import assert from 'node:assert/strict'
import {newTheatre} from './breakwater.js'
import {prepareCrossing} from './crossing.js'
import {spreadFleet} from './offshore.js'
import {sortie,step} from './sim.js'

const near=seed=>prepareCrossing(sortie(newTheatre(seed,2),0))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)

test('offshore spacing applies once to a fresh Single and leaves other modes alone',()=>{
  const patrol=sortie(newTheatre(1987,2),0),running=near(1987)
  step(running)
  for(const s of [patrol,running,spreadFleet(near(1987))]){
    const copy=structuredClone(s)
    assert.equal(spreadFleet(s),s)
    assert.deepEqual(s,copy)
  }
})

test('offshore positions preserve passages, dimensions, transit and the Skeld hazard',()=>{
  for(const seed of [0,1987,4294967295,...Array.from({length:256},(_,i)=>i+1)]){
    const before=near(seed),s=spreadFleet(structuredClone(before))
    assert.equal(s.battle.offshore,true)
    for(const c of s.contacts){
      const original=before.contacts.find(v=>v.id===c.id)
      if(c.role==='Traffic')continue
      const ratio=distance(s,c)/distance(before,original)
      if(c.kind==='site'){
        assert.ok(ratio>2.39&&ratio<2.42)
        const bank=s.hazards.find(h=>h.name==='Skeld')
        assert.equal(distance(c,bank),0)
        Object.assign(before.hazards.find(h=>h.name==='Skeld'),{x:c.x,y:c.y})
      }else assert.ok(ratio>=3&&ratio<=4)
      Object.assign(original,{x:c.x,y:c.y})
    }
    before.battle.offshore=true
    assert.deepEqual(s,before)
  }
})

test('reset chart fits offshore markers with distinct western and northern lanes',()=>{
  for(let seed=1;seed<=256;seed++){
    const s=spreadFleet(near(seed))
    const get=id=>s.contacts.find(c=>c.id===id)
    assert.ok(distance(get('C05'),get('C06'))>1900)
    for(const [width,height] of [[980,512],[600,400]]){
      const scale=1.62*Math.min((width-36)/12400,(height-82)/10200)
      for(const [i,v] of s.contacts.entries()){
        assert.ok(Math.abs(v.x-180)*scale<width/2-50)
        assert.ok(Math.abs(v.y-460)*scale<height/2-50)
        assert.ok(Math.abs(v.x-180)*scale*1.3<width/2-5)
        for(const other of s.contacts.slice(i+1))
          assert.ok(distance(v,other)*scale>32,'overlapping markers on seed '+seed)
      }
    }
  }
})
