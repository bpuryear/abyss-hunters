import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {navalModel,phalanxMount} from './models/naval.js'

test('Kidd carries canvas and an outboard rail only on the port Phalanx gallery',()=>{
  const unit={model:'kidd'},root=navalModel(unit)
  const port=phalanxMount(unit,-1),starboard=phalanxMount(unit,1)
  assert.deepEqual(port.base,[-6.24,17.47,30])
  assert.deepEqual(starboard.base,[6.23,17.56,-22])
  assert.equal(phalanxMount(unit,0),undefined)
  assert.equal(phalanxMount({model:'ticonderoga'},-1),undefined)

  root.userData.detail(true)
  const g=root.children[0].geometry,p=g.attributes.position
  const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
  for(const {base:[x,y,z],side} of [port,starboard]){
    // Sample the middle stanchion and the folds halfway along each panel.
    const has=(out,height,along)=>{
      for(const i of visible){
        if(Math.abs((p.getX(i)-x)*side-out)<.045&&Math.abs(p.getY(i)-y-height)<.045&&
          Math.abs(p.getZ(i)-z-along)<.045)return true
      }
      return false
    }
    assert.equal(has(2.04,.93,0),side===-1)
    for(const dz of [-.92,.92])assert.equal(has(2.12,.84,dz),side===-1)
  }

  // Starboard starts half a second before port.
  const barrel=({range:[,start,end]})=>p.array.slice(3*start,3*end)
  const left=barrel(port),right=barrel(starboard)
  root.userData.animateDeck(.75,8,0,true,0)
  assert.deepEqual(barrel(port),left)
  assert.notDeepEqual(barrel(starboard),right)

  const point=new Vector3()
  for(const {base:[x,y,z],side,joint,range:[,start,end],keys} of [port,starboard]){
    for(const [time,yaw,pitch] of keys){
      root.userData.animateDeck(time,8,0,true,0)
      const box=new Box3()
      for(let i=start;i<end;i++)box.expandByPoint(point.fromBufferAttribute(p,i))
      assert.ok(box.min.y>y+1&&box.min.z>z-1.2&&box.max.z<z+1.2,'rail clearance at '+time)
      assert.ok((side===1?box.max.x-x:x-box.min.x)>1.9)
      assert.equal(box.max.z>z+.5,side*yaw<0)
      assert.equal(box.min.z<z-.5,side*yaw>0)
      assert.equal(box.max.y>y+joint[1]+.18,side*pitch>0)
    }
  }
})
