import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight, Raycaster, Vector3} from 'three'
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

for(const near of [true,false]){
  const level=near?'near':'distant'
  test('Yumashev keeps four open Grom screens with full rims '+level,()=>{
    const ship=navalModel({model:'kresta2'})
    ship.userData.detail(near)
    const c=Math.cos(.17),s=Math.sin(.17)
    for(const [forward,height,d] of [[20.44,22.92,1],[-27.88,20.01,-1]]){
      const axis=new Vector3(0,s,-d*c),up=new Vector3(0,c,d*s)
      const ray=new Raycaster(new Vector3(),axis.clone().negate(),0,1)
      for(const side of [-1,1]){
        // Look along the tilted axis, stopping just behind the wire mesh.
        function hit(out,rise){
          ray.ray.origin.set(side*(2.76+out),height,-forward)
            .addScaledVector(up,rise).addScaledVector(axis,.8)
          return ray.intersectObject(ship.children[0]).length>0
        }
        const at=`at ${forward} m on side ${side}`
        for(const a of [-1.2,-.6,0,.6,1.2])
          assert.ok(hit(2.085*Math.cos(a),2.085*Math.sin(a)),`rim ${at}, angle ${a}`)
        for(const rise of [-.414,0,.414])
          assert.ok(hit(1.34,rise),`wire ${at}, rise ${rise}`)
        // Intermediate horizontal strands disappear on the reduced mesh.
        for(const rise of [-.61,-.207,.207,.61])
          assert.equal(hit(1.34,rise),near,`secondary wire ${at}, rise ${rise}`)
        for(const rise of [-.51,-.1,.1,.51])
          assert.ok(!hit(1.34,rise),`opening ${at}, rise ${rise}`)
      }
    }
  })

  test('Yumashev retains two pairs of recessed lights on each bridge wing and twelve supported raft cases '+level,()=>{
    const ship=navalModel({model:'kresta2'})
    ship.userData.detail(near)
    for(const side of [-1,1]){
      const ray=new Raycaster(new Vector3(),new Vector3(-side,0,0),0,1.5)
      function checkFace(forward,height,expected,label){
        ray.ray.origin.set(side*6.9,height,-forward)
        const hit=ray.intersectObject(ship.children[0])[0]
        const width=hit && side*hit.point.x
        assert.ok(Math.abs(width-expected)<.025,
          `${label} on side ${side} at ${forward} m expected ${expected} m from centre, got ${width}`)
      }
      // Halfway up the sloping face, glass sits 94 mm behind the frames.
      // Sample both edges of the wide pillar between the two pairs.
      for(const forward of [22.18,22.97,24.61,25.88])
        checkFace(forward,16.655,5.781,'glass')
      for(const forward of [22.57,23.38,23.99,25.24])
        checkFace(forward,16.655,5.875,'pillar')
      for(const forward of [-32,-30.73,-29.46,30,31.27,32.54]){
        checkFace(forward,9.75,6.57,'raft case')
        checkFace(forward,9.12,6.55,'plinth')
      }
    }
  })
}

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
