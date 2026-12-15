import test from 'node:test'
import assert from 'node:assert/strict'
import {regionalBed,navigable} from './regional-bed.js'
import {startEncounter} from './planner.js'
import {placeFleet,protectFleet} from './coast-motion.js'

test('all regional starting positions respect land and water after placement',()=>{
  for(let i=0;i<4;i++)for(const seed of [1,8,1987]){
    const s=placeFleet(startEncounter(seed,false,0,true,'ocean164-'+i))
    const bed=regionalBed(s)
    if(!bed)continue
    for(const v of [...s.contacts,...s.battle.convoy.members]){
      if(v.kind==='site')assert.ok(bed.elevation(v.x,v.y)>0)
      else assert.ok(navigable(bed,v.x,v.y,v.heading,5+v.depth))
    }
    const before=structuredClone(s)
    placeFleet(s)
    assert.deepEqual(before,s)
  }
})
test('invalid vessel movement retains a legal previous position, even after cloning',()=>{
  const s=structuredClone(placeFleet(startEncounter(1987,false,0,true,'ocean164-2')))
  const v=s.battle.convoy.members[0],{x,y,heading}=v
  v.x+=1
  protectFleet(s)
  const site=s.contacts.find(c=>c.kind==='site')
  v.x=site.x;v.y=site.y
  protectFleet(s)
  assert.deepEqual([v.x,v.y,v.heading,v.groundSpeed],[x+1,y,(heading+180)%360,0])
  v.x=5e6
  protectFleet(s)
  assert.equal(v.x,x+1)
})
test('legacy starts are unaffected by the regional guard',()=>{
  const s=startEncounter(1987,false,0,true,'ocean160')
  const before=structuredClone(s)
  assert.deepEqual(protectFleet(placeFleet(s)),before)
})
