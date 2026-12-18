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

test('Kiev steps down from the island on starboard and retains the low port pair',()=>{
  const root=navalModel({model:'kiev'})
  const g=root.children[0].geometry,p=g.attributes.position
  const forward=akStations('kiev').filter(m=>m.base[2]<0)
  const [upper,lower]=forward.filter(m=>m.side===1)
  assert.deepEqual(upper.base,[10.47,22.44,-38.05])
  assert.deepEqual(lower.base,[9.91,19.34,-42.47])
  assert.ok(forward.filter(m=>m.side===-1).every(m=>m.base[1]<16))
  // Keep the clipped terrace corners, outboard dome and open hull below
  // the canisters. The earlier starboard shelf projected over the water.
  for(const near of [true,false]){
    root.userData.detail(near)
    let high=false,low=false,dome=false
    const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
    for(const i of visible){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      if(x>18&&y>9&&y<14&&z<-70&&z>-85)assert.fail('old starboard shelf')
      if(Math.abs(x-13.04)<.05&&Math.abs(y-upper.base[1])<.05&&Math.abs(z+38.42)<.05)high=true
      if(Math.abs(x-14.11)<.05&&Math.abs(y-lower.base[1])<.05&&Math.abs(z+43.6)<.05)low=true
      if(x>13&&x<15&&Math.abs(z+37.11)<.5&&y>21.64&&y<21.81)dome=true
    }
    assert.ok(high&&low&&dome,JSON.stringify({near,high,low,dome}))
  }
})

test('Kiev port guns clear the angled flight deck behind 051 at both distances',()=>{
  const root=navalModel({model:'kiev'})
  const g=root.children[0].geometry,p=g.attributes.position
  const guns=akStations('kiev').filter(m=>m.side===-1&&m.base[2]<0)
  assert.deepEqual(guns.map(m=>m.base.map(value=>+value.toFixed(3))),[[-21.18,11.47,-49.5],[-18.35,11.47,-55.5]])
  for(const near of [true,false]){
    root.userData.detail(near)
    let cheek=false,nose=false,shelf=false,director=false
    const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
    for(const i of visible){
      const x=p.getX(i),h=p.getY(i),y=-p.getZ(i)
      if(x<-17&&y>69&&y<86&&h>8&&h<14)assert.fail('old port shelf')
      if(x<-17&&y>48&&y<58&&h>15.8)assert.fail('flight deck over port guns')
      if(Math.abs(x+23.36)<.05&&Math.abs(y-45)<.05&&Math.abs(h-8.01)<.05)cheek=true
      if(Math.abs(x+20.37)<.05&&Math.abs(y-57.54)<.05&&Math.abs(h-8.01)<.05)nose=true
      if(x<-18.2&&x>-18.4&&Math.abs(h-12.72)<.05&&y>51&&y<53.1)shelf=true
      if(x<-17.3&&x>-18.4&&y>51.2&&y<52.9&&h>14.16&&h<14.82)director=true
    }
    assert.deepEqual({cheek,nose,shelf,director},{cheek:true,nose:true,shelf:true,director:true},'near='+near)
  }
})
