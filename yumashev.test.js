import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight, Vector3} from 'three'
import {navalModel, deckSun} from './models/naval.js'

test('Yumashev keeps both overhanging wings, four lids per bank and all three pennant digits at distance',()=>{
  const ship=navalModel({model:'kresta2'})
  const g=ship.children[0].geometry,p=g.attributes.position
  for(const near of [true,false]){
    ship.userData.detail(near)
    const vertices=new Set(g.index.array.subarray(0,g.drawRange.count))
    for(const side of [-1,1]){
      let wing=0
      const lids=[0,0,0,0],digits=[0,0,0]
      for(const i of vertices){
        const x=side*p.getX(i),y=p.getY(i),forward=-p.getZ(i)
        if(x>5.7&&y>16&&forward>21.5&&forward<27.8)wing++
        // Project onto the tilted front face, excluding the body of the bank.
        const along=(forward-14.1)*.933+(y-10.11)*.36
        const rise=(y-10.11)*.933-(forward-14.1)*.36
        if(along>5.15&&along<5.42&&Math.abs(rise)<1.6&&Math.abs(x-6.37)<1.6)
          lids[(x>6.37?1:0)+(rise>0?2:0)]++
        if(x>7.5&&y>1.1&&y<4.55){
          const j=Math.round((forward-29.3225+(y-2.8)*.35)/2.36)+1
          if(j>=0&&j<3)digits[j]++
        }
      }
      assert.ok(wing>60,'bridge projects beyond the deckhouse')
      assert.ok(lids.every(n=>n>=20),'all lid faces remain visible')
      assert.ok(digits.every(n=>n>100),'strokes survive on both sides')
    }
  }
})

test('bridge shadows reframe for the bow mount and release on return to deck detail',()=>{
  const sun=new DirectionalLight()
  const shade=deckSun({shadowMap:{}},sun)
  const root=navalModel({model:'kresta2'})
  root.userData.naval='kresta2'
  const point=new Vector3(4.8,13.5,-21.8)
  shade(root,point,'bridge')
  assert.ok(sun.castShadow&&root.children[0].receiveShadow)
  const span=sun.shadow.camera.right
  sun.shadow.needsUpdate=false
  shade(root,point,'bridge')
  assert.equal(sun.shadow.needsUpdate,false)
  shade(root,point,'shtorm')
  assert.ok(sun.shadow.needsUpdate&&sun.shadow.camera.right<span)
  shade(root,point,'detail')
  assert.ok(!sun.castShadow&&!root.children[0].receiveShadow)
  root.userData.naval='kresta1'
  shade(root,point,'bridge')
  assert.equal(sun.castShadow,false)
})
