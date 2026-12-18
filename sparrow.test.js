import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {navalModel,sparrowMount} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}

const up=new Vector3(0,1,0),shaft=new Vector3(0,0,1),rad=Math.PI/180

for(const model of ['nimitz','forrestal','kittyhawk']){
  test(model+' retains all trainable eight-cell Mk 29s at both detail levels',()=>{
    const root=navalModel({model})
    const {attributes:{position},index,drawRange}=root.children[0].geometry
    const mounts=hulls[model].batteries.filter(m=>m.joint[1]===2.48)
    assert.equal(mounts.length,model==='nimitz'?2:3)
    assert.equal(sparrowMount({model}),mounts.find(m=>m.side===1&&m.base[2]<0))
    for(const full of [true,false]){
      root.userData.detail(full)
      const indices=index.array.subarray(0,drawRange.count),visible=new Set(indices)
      for(const {base,joint,side,range:[start,first,end],keys} of mounts){
        assert.ok(start<first&&first<end)
        for(let i=start;i<end;i++)assert.ok(visible.has(i),'missing mount vertex '+i)
        const pivot=new Vector3(...base).add(new Vector3(...joint))
        // Undo train and elevation, including the 12° baked into the packs.
        function sample([time,yaw,pitch]){
          root.userData.animateDeck(time,8,0,true,0)
          return Array.from({length:end-first},(_,i)=>new Vector3()
            .fromBufferAttribute(position,first+i).sub(pivot)
            .applyAxisAngle(up,-yaw*rad)
            .applyAxisAngle(shaft,-(side*12+pitch)*rad))
        }
        const rest=sample(keys[0])
        // Count projected face area wholly inside each door. A common end
        // plate spanning several cells cannot stand in for individual doors.
        const faces=[]
        for(let i=0;i<indices.length;i+=3){
          if(indices[i]<first||indices[i]>=end)continue
          const tri=[rest[indices[i]-first],rest[indices[i+1]-first],rest[indices[i+2]-first]]
          if(tri.every(p=>side*p.x>1.99))faces.push(tri)
        }
        for(const z of [-1.58,-.88,.88,1.58])for(const y of [-.35,.35]){
          let area=0
          for(const tri of faces){
            if(!tri.every(p=>Math.abs(p.z-z)<.37&&Math.abs(p.y-y)<.37))continue
            const [a,b,c]=tri
            area+=Math.abs((b.y-a.y)*(c.z-a.z)-(b.z-a.z)*(c.y-a.y))/2
          }
          assert.ok(area>.2,'missing cell at '+[z,y]+' on mount '+start)
          assert.ok(faces.some(tri=>tri.some(p=>side*p.x>2.20&&
            Math.abs(p.z-z)<.12&&Math.abs(p.y-y)<.12)),
            'missing raised seal at '+[z,y]+' on mount '+start)
        }
        for(const sign of [-1,1]){
          const key=keys.find(([,yaw,pitch])=>yaw&&pitch*sign>0)
          assert.ok(key,'missing sweep on mount '+start)
          const moved=sample(key)
          assert.ok(moved.every((p,i)=>p.distanceTo(rest[i])<.0001),'pack motion on mount '+start)
        }
      }
    }
  })
}

test('Nimitz has the post-overhaul pair of launchers and the island Phalanx',()=>{
  const stations=hulls.nimitz.batteries
  const launchers=stations.filter(m=>m.joint[1]===2.48)
  const guns=stations.filter(m=>!launchers.includes(m))
  assert.ok(launchers.some(({base:[x,,z]})=>x<0&&z>0))
  assert.ok(launchers.some(({base:[x,,z]})=>x>0&&z<0))
  assert.equal(guns.length,3)
  assert.ok(guns.some(({base:[x,,z]})=>x<0&&z<0))
  assert.ok(guns.some(({base:[x,,z]})=>x<0&&z>0))
  assert.ok(guns.some(({base:[x,y,z]})=>x>0&&y>launchers[0].base[1]&&Math.abs(z)<30))
  assert.equal(sparrowMount({model:'ticonderoga'}),undefined)
})
