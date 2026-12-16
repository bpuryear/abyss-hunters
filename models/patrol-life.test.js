import {test} from 'node:test'
import assert from 'node:assert/strict'
import {showAtlanticLife} from './patrol-life.js'
import {startEncounter} from '../planner.js'

test('wildlife follows the patrol chart independently of the boat',()=>{
  for(const area of [0,1,2,3]){
    const {battle}=startEncounter(7,false,0,true,'ocean207-'+area,'manual')
    assert.equal(battle.c.region,2)
    assert.equal(showAtlanticLife(battle,true,false,false),[0,2].includes(area))
  }
})
test('only the submerged own-boat exterior draws wildlife',()=>{
  for(const battle of [undefined,{c:{region:0}},{c:{region:2}}]){
    assert.ok(showAtlanticLife(battle,true,false,false))
    assert.ok(!showAtlanticLife(battle,false,false,false))
    assert.ok(!showAtlanticLife(battle,true,true,false))
    assert.ok(!showAtlanticLife(battle,true,false,true))
  }
})

import * as T from 'three'
import {pod} from './pod.js'
import {shoal} from './shoal.js'

for(const make of [pod,shoal]){
  test(make.name+' keeps clear of the raised exterior hull',()=>{
    const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1.6,.25,6000)
    cam.position.set(42,10,-28)
    cam.lookAt(0,0,0)
    const update=make(scene,new T.Vector3(-6,12,5))
    const count=()=>scene.children.reduce((total,m)=>total+m.count,0)
    const bed={elevation:()=>-140}
    const lift=4
    let hidden=0
    for(let i=0;i<1600;i++){
      const args=[i*8.2,i*2.3,0,50,cam,i*.3,bed,[],1]
      update(...args)
      const before=count()
      update(...args,lift)
      hidden+=Math.max(0,before-count())
      for(const mesh of scene.children)for(let j=0;j<mesh.count;j++){
        const a=mesh.instanceMatrix.array,k=16*j
        assert.ok(Math.hypot(a[k+12],a[k+13]-lift,Math.max(0,Math.abs(a[k+14])-52))>10)
      }
    }
    assert.ok(hidden>0)
  })
}
