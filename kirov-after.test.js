import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Raycaster,Vector3} from 'three'
import {akStations,deckSun,navalModel} from './models/naval.js'

for(const near of [true,false]){
  test('Kirov carries both aft pairs above the open side decks '+(near?'near':'distant'),()=>{
    const ship=navalModel({model:'kirov'})
    ship.userData.detail(near)
    const hull=ship.children[0],g=hull.geometry,p=g.attributes.position
    const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
    const aft=akStations('kirov').filter(m=>m.base[2]>0)
    const down=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,7)
    function deck(x,y,z){
      down.ray.origin.set(x,y,z)
      return down.intersectObject(hull)[0]?.point.y
    }
    assert.equal(aft.length,4)
    for(const s of [-1,1]){
      for(const z of [51,57]){
        const mount=aft.find(m=>m.side===s&&m.base[2]===z)
        assert.deepEqual(mount?.base,[s*10,16,z])
      }
      assert.ok(Math.abs(deck(s*10.7,17,54)-16)<.015,'gallery between guns on side '+s)
      assert.ok(Math.abs(deck(s*5.99,17.35,54.38)-17.27)<.015,'radome base')
      assert.ok(Math.abs(deck(s*8.9,13,54)-12.84)<.055,'lower lifeline')
      // The first surface below the overhang must be the main deck.
      for(let z=50;z<=58;z++){
        const h=deck(s*12.6,15,z)
        assert.ok(Math.abs(h-8.25)<.015,`side ${s} walk at ${z} hit ${h}`)
      }
    }

    // A port boat with thwarts above the sole, sitting in shaped chocks.
    assert.ok(Math.abs(deck(-11.38,10,46.25)-9.227)<.015,'centre thwart')
    assert.ok(Math.abs(deck(-11.38,10,46.58)-8.81)<.015,'sole')
    assert.ok(Math.abs(deck(-12.29,8.53,47.57)-8.353)<.015,'after chock foot')
    assert.ok(Math.abs(deck(11.38,10,46.25)-8.25)<.015,'clear starboard deck')
    for(let i=0;i<14;i++){
      const t=(i+.5)/14
      assert.ok(Math.abs(deck(-9.6,12.3,51.25-3.27*t)-(8.317+3.70*t))<.015,'tread '+i)
    }

    // Check actual visible feet and housings, including the reduced mesh.
    const rest=p.array.slice()
    ship.userData.animateDeck(3,8,0,true,0)
    for(const {base:[x,y,z],range:[first,barrel]} of aft){
      let feet=0,turned=false
      for(const i of visible){
        const j=3*i
        if(i>=first&&i<barrel&&Math.abs(p.getZ(i)-rest[j+2])>.01)turned=true
        if(Math.abs(rest[j+1]-y-.815)>.002||Math.abs(Math.hypot(rest[j]-x,rest[j+2]-z)-.79)>.002)continue
        assert.deepEqual(p.array.subarray(j,j+3),rest.subarray(j,j+3))
        feet++
      }
      assert.ok(feet>=15&&turned,`fixed ring and turning housing at ${x}, ${z}`)
    }
  })
}

test('Kirov shifts the forward shadow to the aft pair and releases it on exit',()=>{
  const ship=navalModel({model:'kirov'}),sun=new DirectionalLight()
  ship.userData.naval='kirov'
  const hull=ship.children[0],shade=deckSun({shadowMap:{}},sun)
  const aft=new Vector3(-10,16,54)
  shade(ship,new Vector3(13.2,11.73,-43.2),'pairGallery')
  sun.shadow.needsUpdate=false
  shade(ship,aft,'aftPair')
  assert.ok(sun.castShadow&&hull.castShadow&&hull.receiveShadow)
  assert.ok(sun.shadow.needsUpdate&&sun.target.position.equals(aft))
  sun.shadow.needsUpdate=false
  shade(ship,aft,'aftPair')
  assert.equal(sun.shadow.needsUpdate,false)
  ship.userData.animateDeck(3,8,0,true,0)
  shade(ship,aft,'aftPair')
  assert.ok(sun.shadow.needsUpdate)
  shade(ship,aft,'detail')
  assert.ok(!sun.castShadow&&!hull.castShadow&&!hull.receiveShadow)
})
