import test from 'node:test'
import assert from 'node:assert/strict'
import {navalModel,akStations,twinStations} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}

for(const [model,width,height,stations] of [
  ['kresta1',6.21,10.74,[-10.21]],
  ['kresta2',7.16,8.87,[-6.67,-1.7]]
]){
  test(model+' trains and elevates every AK-630 around its original sponson',()=>{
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
