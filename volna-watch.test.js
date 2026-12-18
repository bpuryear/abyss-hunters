import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Vector3} from 'three'
import {navalModel,sovietMount,deckSun} from './models/naval.js'

const stations={
  kresta1:{volna:-46,volnab:38},
  kynda:{volna:-47,ak726:42,ak726b:50},
  kashin:{volna:-37.5,volnab:38,ak726:-49.5,ak726b:49},
  petya:{ak726:-21,ak726b:20.5}
}

for(const [model,anchors] of Object.entries(stations)){
  const unit={model}
  test(model+' keeps both display rounds or both gun muzzles on the reduced mesh',()=>{
    const ship=navalModel(unit),g=ship.children[0].geometry,p=g.attributes.position
    for(const near of [true,false]){
      ship.userData.detail(near)
      const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
      for(const [view,z] of Object.entries(anchors)){
        const {base,range:[house,arm,end]}=sovietMount(unit,view)
        assert.equal(base[2],z)
        const rails=view.startsWith('volna')
        const ends=new Set(),arches=new Set(),axles=new Set()
        let neck=false
        for(let i=house;i<end;i++){
          if(!visible.has(i))continue
          const x=p.getX(i),y=p.getY(i)-base[1],forward=Math.sign(z)*(p.getZ(i)-z)
          if(i<arm){
            if(y>1.7&&y<1.87)neck=true
            continue
          }
          if(rails){
            if(y>3.7)arches.add(Math.sign(x))
            if(Math.abs(x)>.9&&Math.abs(x)<1.65&&Math.abs(forward)<.27)axles.add(Math.sign(x))
          }
          if(forward>(rails?3.1:4.95))ends.add(Math.sign(x))
        }
        assert.deepEqual(ends,new Set([-1,1]),view)
        if(rails){
          assert.ok(neck)
          assert.deepEqual(arches,ends)
          assert.deepEqual(axles,ends)
        }
      }
    }
  })

  test(model+' tracks the selected deck joint and clears the depth pass on exit',()=>{
    const ship=navalModel(unit),sun=new DirectionalLight(),shade=deckSun({shadowMap:{}},sun)
    ship.userData.naval=model
    for(const view of ['volna','volnab','ak726','ak726b']){
      const mount=sovietMount(unit,view)
      if(!(view in anchors)){
        assert.equal(mount,undefined)
        continue
      }
      const point=new Vector3(...mount.base)
      sun.shadow.needsUpdate=false
      shade(ship,point,view)
      assert.ok(sun.shadow.needsUpdate&&sun.target.position.equals(point))
      assert.equal(sun.shadow.camera.right,9)
      sun.shadow.needsUpdate=false
      shade(ship,point,view)
      assert.equal(sun.shadow.needsUpdate,false)
      const p=ship.children[0].geometry.attributes.position
      const [house,arm,end]=mount.range
      ship.userData.animateDeck(3,8,0,true,0)
      const initial=p.array.slice(house*3,end*3)
      ship.userData.animateDeck(9,8,0,true,0)
      const changed=(a,b)=>p.array.subarray(a*3,b*3).some((v,i)=>Math.abs(v-initial[(a-house)*3+i])>.02)
      assert.ok(changed(house,arm)&&changed(arm,end),view)
      shade(ship,point,view)
      assert.ok(sun.shadow.needsUpdate)
    }
    shade(ship,new Vector3(),'detail')
    assert.ok(!sun.castShadow&&!ship.children[0].receiveShadow)
  })
}
