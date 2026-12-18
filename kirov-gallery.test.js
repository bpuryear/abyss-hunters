import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Raycaster,Vector3} from 'three'
import {navalModel,deckSun} from './models/naval.js'

for(const near of [true,false]){
  test('Kirov keeps the sloped cheeks, forward aprons and raft banks '+(near?'near':'distant'),()=>{
    const ship=navalModel({model:'kirov'})
    ship.userData.detail(near)
    const mesh=ship.children[0]
    for(const s of [-1,1]){
      const beam=new Raycaster(new Vector3(),new Vector3(-s,0,0),0,2.5)
      const down=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,5)
      const top=(x,h,y)=>{
        down.ray.origin.set(s*x,h,-y)
        return down.intersectObject(mesh)[0]?.point.y
      }
      // Sample between the old webs, including the open apron beyond the guns.
      for(const y of [38.6,41.6,43.4,46.5,50.5]){
        for(const h of [8.65,10,11.6]){
          beam.ray.origin.set(s*16,h,-y)
          const x=beam.intersectObject(mesh)[0]?.point.x
          const expected=15.30-.51*(h-8.39)/3.44
          assert.ok(Math.abs(s*x-expected)<.025,`plate at ${s}, ${y}, ${h} hit ${x}`)
        }
      }
      assert.ok(Math.abs(top(11.4,14,39.7)-12.62)<.015,'raised aft platform')
      assert.ok(Math.abs(top(12.3,14,50.9)-12)<.015,'forward apron')
      for(const y of [33.78,35.82])for(const x of [10.96,11.84]){
        assert.ok(Math.abs(top(x,10,y)-9.63)<.025,'case')
        assert.ok(Math.abs(top(x,9.1,y)-8.956)<.015,'cradle')
      }
    }
  })
}

test('Kirov illuminates the moving pair and releases the shadow in Deck detail',()=>{
  const ship=navalModel({model:'kirov'}),sun=new DirectionalLight()
  ship.userData.naval='kirov'
  const shade=deckSun({shadowMap:{}},sun),point=new Vector3(13.2,11.73,-43.2)
  const hull=ship.children[0]
  shade(ship,point,'pairGallery')
  assert.ok(sun.castShadow&&hull.castShadow&&hull.receiveShadow)
  sun.shadow.needsUpdate=false
  ship.userData.animateDeck(3,8,0,true,0)
  shade(ship,point,'pairGallery')
  assert.ok(sun.shadow.needsUpdate)
  shade(ship,point,'detail')
  assert.ok(!sun.castShadow&&!hull.castShadow&&!hull.receiveShadow)
})
