import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Raycaster,Vector3} from 'three'
import {deckSun,navalModel,akStations,twinStations} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}

for(const [model,width,height,stations] of [
  ['kresta1',6.21,10.74,[-8,-12.44]],
  ['kresta2',7.16,8.87,[-6.67,-1.7]]
]){
  test(model+' trains and elevates every AK-630 around its sponson',()=>{
    const {batteries}=hulls[model],guns=akStations(model)
    assert.deepEqual(twinStations(model),batteries.slice(2,4))
    assert.deepEqual(twinStations(model).map(m=>m.joint),[[-.22,1.47,0],[.22,1.47,0]])
    assert.deepEqual(guns,batteries.slice(4))
    assert.equal(guns.length,2*stations.length)
    const root=navalModel({model}),p=root.children[0].geometry.attributes.position
    const pose=t=>root.userData.animateDeck(t,8,0,true,0)
    const rest=p.clone()
    pose(3)
    const first=p.clone()
    pose(9)
    for(const side of [-1,1])for(const station of stations){
      const gun=guns.find(m=>m.side===side&&Math.abs(m.base[2]-station)<.001)
      const label=model+' '+side+' at '+station
      assert.ok(gun,label)
      const {base:[x,y,z],range:[house,arm,end]}=gun
      assert.ok(Math.abs(x-side*width)<.001&&Math.abs(y-height)<.001,label)
      assert.deepEqual(gun.joint,[side*.48,1.17,0])

      // Measure train from a point on the housing, independently of the keyframes.
      let edge=house
      const radius=(a,i)=>Math.hypot(a.getX(i)-x,a.getZ(i)-z)
      for(let i=house;i<arm;i++)if(radius(rest,i)>radius(rest,edge))edge=i
      const angle=a=>Math.atan2(a.getZ(edge)-z,a.getX(edge)-x)
      assert.ok(Math.abs(Math.sin(angle(first)-angle(p)))>.01,label+' train')
      let elevation=0
      for(const frame of [first,p]){
        const turn=angle(frame)-angle(rest)
        const px=x+side*.48*Math.cos(turn),pz=z+side*.48*Math.sin(turn)
        for(let i=house;i<arm;i++){
          assert.ok(Math.abs(radius(frame,i)-radius(rest,i))<.0001,label+' bearing')
          assert.equal(frame.getY(i),rest.getY(i))
        }
        for(let i=arm;i<end;i++){
          const distance=(a,u,v)=>Math.hypot(a.getX(i)-u,a.getY(i)-y-1.17,a.getZ(i)-v)
          assert.ok(Math.abs(distance(frame,px,pz)-distance(rest,x+side*.48,z))<.0001,label+' trunnion')
          elevation=Math.max(elevation,Math.abs(first.getY(i)-p.getY(i)))
        }
      }
      assert.ok(elevation>.01,label+' elevation')
    }
    pose(15)
    for(const {range:[start,,end]} of guns){
      assert.deepEqual(p.array.subarray(start*3,end*3),first.array.subarray(start*3,end*3))
    }
  })
}

test('Drozd keeps both pairs visible and clear of the gallery rails at both detail levels',()=>{
  const root=navalModel({model:'kresta1'}),mesh=root.children[0]
  const g=mesh.geometry,p=g.attributes.position,guns=akStations('kresta1')
  assert.equal(guns.length,4)
  for(const near of [true,false]){
    root.userData.detail(near)
    const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
    for(const {base:[x,y,z],side,range:[house,arm,end],keys} of guns){
      const label=[near?'near':'distant',x,z].join(' ')
      root.userData.animateDeck(0,8,0,true,0)
      // Sight both cheeks from outboard, just above the bearing.
      for(const offset of [-.3,.3]){
        const eye=new Vector3(x+side*4,y+1.1,z+offset)
        const ray=new Raycaster(eye,new Vector3(-side,0,0),0,4)
        const hit=ray.intersectObject(mesh)[0]?.face.a
        assert.ok(hit>=house&&hit<arm,label+' obstructed cheek '+offset)
      }

      let rail=-Infinity
      for(const i of visible){
        if(i>=house&&i<end)continue
        // The mast yardarms also project across this strip far overhead.
        if(p.getY(i)<y+3&&Math.abs(side*p.getX(i)-7.944)<.12&&Math.abs(p.getZ(i)-z)<2.22)
          rail=Math.max(rail,p.getY(i))
      }
      assert.ok(Math.abs(rail-11.46)<.05,label+' rail height '+rail)
      for(const [time] of keys){
        root.userData.animateDeck(time,8,0,true,0)
        for(const [start,stop] of [[house,arm],[arm,end]]){
          let low=Infinity,span=0
          for(let i=start;i<stop;i++)if(visible.has(i)){
            low=Math.min(low,p.getY(i))
            span=Math.max(span,Math.abs(p.getZ(i)-z))
          }
          // Each gun stays on its own side of the midpoint between stations.
          assert.ok(Number.isFinite(low)&&low>rail+.05&&span<2.22,
            label+' at '+time+' clearance '+(low-rail)+' span '+span)
        }
      }
    }
  }
})

test('Drozd widens the close shadow for the pair and releases it on return',()=>{
  const root=navalModel({model:'kresta1'}),sun=new DirectionalLight()
  root.userData.naval='kresta1'
  const shade=deckSun({shadowMap:{}},sun),point=new Vector3(6.21,11.74,-10.22)
  shade(root,point,'ak630')
  assert.ok(sun.castShadow&&root.children[0].receiveShadow)
  const close=sun.shadow.camera.right
  sun.shadow.needsUpdate=false
  shade(root,point,'pairGallery')
  assert.ok(sun.castShadow&&root.children[0].receiveShadow)
  assert.ok(sun.shadow.needsUpdate&&sun.shadow.camera.right>close)
  shade(root,point,'detail')
  assert.ok(!sun.castShadow&&!root.children[0].receiveShadow)
})

test('Drozd retains both weathered faces and the recess below the launch',()=>{
  const root=navalModel({model:'kresta1'}),mesh=root.children[0]
  for(const near of [true,false]){
    root.userData.detail(near)
    for(const side of [-1,1]){
      function beam(y,z){
        const ray=new Raycaster(new Vector3(10*side,y,z),new Vector3(-side,0,0))
        return side*ray.intersectObject(mesh)[0].point.x
      }
      // Each drain streak splits the casing into three strips.
      for(let i=0;i<5;i++)for(const offset of [-.42,0,.42]){
        const z=-7.54-1.34*i+offset
        for(const y of [8.62,9.64,10.27]){
          assert.ok(Math.abs(beam(y,z)-7.945)<.018,[near,side,y,z].join(' '))
        }
      }
      // At the same section the port side carries a second, smaller boat.
      assert.ok(beam(9.22,-.84)>6.7)
      const lower=beam(6.52,-.84)
      assert.ok(side<0?lower>6.7:lower<5,[near,side,lower].join(' '))
    }
  }
})
