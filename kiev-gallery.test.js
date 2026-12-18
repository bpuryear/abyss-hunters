import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {akStations,navalModel} from './models/naval.js'

test('Kiev retains both stepped starboard quarter platforms and gun clearance',()=>{
  const root=navalModel({model:'kiev'})
  const g=root.children[0].geometry,p=g.attributes.position
  const guns=akStations('kiev').filter(m=>m.side===1&&m.base[2]>0)
  assert.deepEqual(guns.map(m=>m.base),[[19.6,12.25,86],[18.82,12.25,79]])

  // Both lips project equally past their axes, with a solid partition
  // halfway between them. Check the rendered indices even at distance.
  for(const near of [true,false]){
    root.userData.detail(near)
    const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
    let partition=false
    for(const {base:[x,y,z]} of guns){
      let lip=false
      for(const i of visible){
        const u=p.getX(i),h=p.getY(i)-y,v=p.getZ(i)
        if(Math.abs(u-x-2.1)<.06&&Math.abs(v-z)<4&&Math.abs(h-.67)<.05)lip=true
        if(Math.abs(v-82.5)<.25&&u>20.5&&h>1)partition=true
        if(lip&&partition)break
      }
      assert.ok(lip,'missing gallery at '+z+' m, near='+near)
    }
    assert.ok(partition,'missing central partition, near='+near)
  }

  // The rail tops are below .72 m. Keep the moving parts between the
  // cheeks and away from the rear bulkhead throughout each keyed sweep.
  const point=new Vector3()
  for(const {base:[x,y,z],range:[house,arm,end],keys} of guns){
    for(const [time,yaw,pitch] of keys){
      root.userData.animateDeck(time,8,0,true,0)
      for(const [start,stop] of [[house,arm],[arm,end]]){
        const box=new Box3()
        for(let i=start;i<stop;i++)box.expandByPoint(point.fromBufferAttribute(p,i))
        assert.ok(!box.isEmpty()&&box.min.y>y+.72&&box.min.x>16.5&&
          box.min.z>z-2&&box.max.z<z+2,'gun clearance at '+z+' m, t='+time)
        if(start===house)assert.ok(box.max.x<x+1)
        else{
          assert.ok(box.max.x>x+2)
          assert.equal(box.max.y>y+1.4,pitch>0)
          assert.equal(box.max.z>z+.5,yaw<0)
          assert.equal(box.min.z<z-.5,yaw>0)
        }
      }
    }
  }
})
