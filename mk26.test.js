import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Vector3} from 'three'
import {deckSun,mk26Mount,navalModel} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}

for(const model of ['kidd','ticonderoga','virginia']){
  const asset=hulls[model]
  const rails=asset.batteries.filter(m=>Math.abs(m.joint[1]-2.82)<1e-6)
  test(model+' keeps the Mk 26 arms and pedestal at both distances',()=>{
    assert.equal(rails.length,2)
    assert.equal(mk26Mount({model}),rails[0])
    assert.ok(rails[0].base[2]<0&&rails[1].base[2]>0)
    const ship=navalModel({model})
    const g=ship.children[0].geometry
    for(const near of [false,true]){
      ship.userData.detail(near)
      const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
      for(const {base:[,y],range:[start,arm,end]} of rails){
        const p=g.attributes.position
        const points=(a,b)=>Array.from({length:b-a},(_,i)=>a+i).filter(i=>visible.has(i))
        const pedestal=points(start,arm)
        const top=points(arm,end)
        assert.ok(pedestal.some(i=>p.getY(i)<y+.6))
        assert.ok(pedestal.some(i=>p.getY(i)>y+3.7))
        for(const side of [-1,1]){
          const onArm=i=>side*p.getX(i)
          // The turned cheek and root disc must bridge the air gap.
          assert.ok(pedestal.some(i=>onArm(i)>.9&&onArm(i)<1))
          assert.ok(top.some(i=>onArm(i)>.91&&onArm(i)<1.1))
          assert.ok(top.some(i=>onArm(i)>1.25&&p.getY(i)>y+4.4))
          assert.ok(top.some(i=>onArm(i)>1.25&&p.getY(i)<y+1.1))
        }
      }
    }
  })

  test(model+' uses the tight shadow only while inspecting the selected launcher',()=>{
    const ship=navalModel({model})
    ship.userData.naval=model
    const sun=new DirectionalLight(),draw=deckSun({shadowMap:{}},sun)
    const point=new Vector3(...rails[0].base)
    const [hull,flag]=ship.children
    draw(ship,point,'mk26')
    assert.ok(hull.castShadow&&hull.receiveShadow&&sun.castShadow)
    assert.ok(!flag.castShadow&&!flag.receiveShadow)
    assert.equal(sun.shadow.camera.right,9)
    sun.shadow.needsUpdate=false
    draw(ship,point,'mk26')
    assert.equal(sun.shadow.needsUpdate,false)
    ship.userData.animateDeck(3,8,0,true,0)
    draw(ship,point,'mk26')
    assert.ok(sun.shadow.needsUpdate)
    sun.shadow.needsUpdate=false
    draw(ship,point,'detail')
    assert.equal(sun.castShadow,model==='virginia')
    if(sun.castShadow){
      assert.equal(sun.shadow.camera.right,34)
      assert.ok(sun.shadow.needsUpdate)
      sun.shadow.needsUpdate=false
      draw(ship,point,'mk26')
      assert.equal(sun.shadow.camera.right,9)
      assert.ok(sun.shadow.needsUpdate)
    }
    draw(null,point,false)
    assert.ok(!sun.castShadow&&!hull.castShadow&&!hull.receiveShadow)
  })
}
