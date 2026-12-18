import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Vector3} from 'three'
import {navalModel,sovietMount,deckSun} from './models/naval.js'

// Each row identifies a physical location independently of the battery order.
const positions={
  kresta2:{shtorm:[0,-43],shtormb:[0,39]},
  kiev:{shtorm:[0,-94],shtormb:[20.45,59],ak726:[0,-110],ak726b:[9,122]}
}
for(const [model,anchors] of Object.entries(positions)){
  const unit={model}
  test(model+' keeps the two open Shtorm guides and the gun tips at both distances',()=>{
    const root=navalModel(unit),g=root.children[0].geometry,p=g.attributes.position
    for(const near of [true,false]){
      root.userData.detail(near)
      const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
      for(const [view,[x,z]] of Object.entries(anchors)){
        const {base,joint,range:[,arm,end]}=sovietMount(unit,view)
        const rails=view.startsWith('shtorm'),beam=model==='kiev'&&view==='shtormb'
        assert.deepEqual([base[0],base[2]],[x,z])
        assert.equal(joint[1],rails?3.68:1.94)
        assert.equal(joint[0],beam ? .82 : 0)
        const tips=new Set(),tails=new Set(),links=new Set()
        for(let i=arm;i<end;i++){
          if(!visible.has(i))continue
          const dx=p.getX(i)-x,dz=p.getZ(i)-z
          const forward=beam?dx:dz*Math.sign(z),across=beam?dz:dx
          if(forward>(rails?3.5:4.95))tips.add(Math.sign(across))
          if(rails){
            if(forward< -2.3)tails.add(Math.sign(across))
            if(Math.abs(across)>.9&&Math.abs(across)<1.6&&Math.abs(forward-.82)<.4)links.add(Math.sign(across))
            assert.ok(p.getY(i)-base[1]>3.18,'space below the empty shoe')
          }
        }
        assert.deepEqual(tips,new Set([-1,1]),view)
        if(rails){
          assert.deepEqual(tails,tips,view)
          assert.deepEqual(links,tips,view)
        }
      }
    }
  })

  test(model+' follows the moving Shtorm pair and clears its local shadow on exit',()=>{
    const root=navalModel(unit),sun=new DirectionalLight(),shade=deckSun({shadowMap:{}},sun)
    root.userData.naval=model
    for(const view of Object.keys(anchors)){
      const {base,range:[house,arm,end]}=sovietMount(unit,view)
      const point=new Vector3(...base)
      const p=root.children[0].geometry.attributes.position.array
      root.userData.animateDeck(3,8,0,true,0)
      shade(root,point,view)
      assert.ok(sun.castShadow&&sun.target.position.equals(point))
      sun.shadow.needsUpdate=false
      shade(root,point,view)
      assert.equal(sun.shadow.needsUpdate,false)
      const old=p.slice(3*house,3*end)
      root.userData.animateDeck(9,8,0,true,0)
      shade(root,point,view)
      assert.ok(sun.shadow.needsUpdate)
      for(const [a,b] of [[house,arm],[arm,end]]){
        assert.ok(p.subarray(3*a,3*b).some((v,i)=>Math.abs(v-old[(a-house)*3+i])>.02))
      }
    }
    shade(root,new Vector3(),'quarter')
    assert.ok(!sun.castShadow&&!root.children[0].receiveShadow)
    assert.equal(sovietMount(unit,'volna'),undefined)
    if(model==='kresta2')assert.equal(sovietMount(unit,'ak726'),undefined)
  })
}
