import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {navalKite} from './models/naval-kite.js'
import {kiteWash} from './models/kite-wash.js'

function cost(root){
  let draws=0,triangles=0
  root.traverseVisible(m=>{
    if(!m.isMesh)return
    const g=m.geometry
    draws++
    triangles+=Math.min(g.drawRange.count,g.index?.count??g.attributes.position.count)/3
  })
  return [draws,triangles]
}

test('Kite stands on four wheels with painted, nondegenerate skins and clear rotor discs',()=>{
  const {airframe,upper,lower}=navalKite().userData
  const p=new Vector3(),wheels=new Set()
  for(const part of [airframe,upper,lower]){
    const {position,normal,color}=part.geometry.attributes
    assert.equal(position.count,normal.count)
    assert.equal(color.count,normal.count)
    assert.ok(color.array.every(c=>c>=0&&Number.isFinite(c)))
    for(let i=0;i<position.count;i++){
      assert.ok(Math.abs(p.fromBufferAttribute(normal,i).length()-1)<1e-5)
      p.fromBufferAttribute(position,i).add(part.position)
      assert.ok(p.y>=-1e-6&&p.y<6.04)
      const r=Math.hypot(p.x,p.z)
      if(p.y<.001)wheels.add([Math.sign(p.x),Math.sign(p.z)].join())
      if(part===airframe&&Math.abs(Math.abs(p.x)-1.962)<1e-5)
        assert.ok(normal.getX(i)*p.x>1.9,"tail star winding")
      if(part===airframe)assert.ok(r<=.09||p.y<4.21)
      else{
        assert.ok(r<=7.951)
        assert.ok(part===upper?p.y>5.4:p.y>4.26&&p.y<4.9)
      }
    }
  }
  assert.equal(wheels.size,4)
  airframe.geometry.computeBoundingBox()
  const {min,max}=airframe.geometry.boundingBox
  assert.ok(min.z< -4&&max.z>7.2&&max.x>2&&min.x< -2)
})

test('Kite seeks from rest without drift, opposing heads share no state across actors',()=>{
  const a=navalKite(),b=navalKite()
  const {upper,lower,sample}=a.userData
  assert.deepEqual(cost(a),[3,5546])
  sample(.04)
  const q=upper.quaternion.clone()
  assert.ok(upper.rotation.y>0&&upper.rotation.y===-lower.rotation.y)
  assert.deepEqual(cost(a),[5,5690])
  sample(15,.4,false)
  assert.deepEqual(cost(a),[3,2472])
  sample(2.04)
  assert.ok(q.angleTo(upper.quaternion)<1e-6)
  sample(.04)
  assert.ok(q.equals(upper.quaternion))
  assert.deepEqual(cost(a),[5,5690])
  assert.deepEqual(cost(b),[3,5546])
  assert.equal(b.userData.upper.rotation.y,0)
})

test('Kite wash fits a tilted sea, repeats on seek and stops sampling when hidden',()=>{
  const wash=kiteWash(),[foam,spray]=wash.children
  const sample=wash.userData.sample
  let calls=0
  const height=(x,z)=>.04*x-.06*z+.3
  sample(4,.8,true,(x,z)=>{calls++;return height(x,z)})
  assert.equal(calls,289)
  assert.deepEqual(cost(wash),[2,1472])
  const grid=foam.geometry.attributes.position
  for(let i=0;i<grid.count;i++)
    assert.ok(Math.abs(grid.getY(i)-height(grid.getX(i),grid.getZ(i))-.13)<1e-6)
  const {position,plume}=spray.geometry.attributes
  const start=position.array.slice(),size=plume.array.slice()
  assert.ok(start.every(Number.isFinite)&&size.every(Number.isFinite))
  sample(9,.5,false,height)
  assert.deepEqual(cost(wash),[2,704])
  assert.notDeepEqual(start,position.array)
  sample(4,.8,true,height)
  assert.deepEqual(start,position.array)
  assert.deepEqual(size,plume.array)
  sample(26,0,true,()=>assert.fail('hidden wash queried the sea'))
  assert.deepEqual(cost(wash),[0,0])
})
