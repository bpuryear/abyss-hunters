import {test} from 'node:test'
import assert from 'node:assert/strict'
import {navalModel} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}

// Rest direction and minimum reach in metres in Three. Positive Z is the stern, positive X is starboard.
for(const [model,axes] of Object.entries({
  perry:[[0,1,5],[0,1,2]],
  spruance:[[0,-1,5],[0,1,5],[1,0,2],[-1,0,2]],
  type42:[[0,-1,5],[0,-1,3],[1,0,3],[-1,0,3]],
  type22:[[0,-1,1.3],[0,1,1.3],[1,0,3],[-1,0,3]]
})){
  test(model+' deck assemblies lift from their own deck bearings',()=>{
    const {batteries}=hulls[model]
    const root=navalModel({model})
    assert.equal(root.children.length,1)
    assert.equal(batteries.length,axes.length)
    const g=root.children[0].geometry
    const {position,normal}=g.attributes
    const initial=position.array.slice()
    const shading=normal.array.slice()
    const pose=(t,near=true,loss=0)=>root.userData.animateDeck(t,8,0,near,loss)
    const same=(a,b)=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
      .equals(Buffer.from(b.buffer,b.byteOffset,b.byteLength))
    const tips=batteries.map(({range:[start,barrel,end],base},i)=>{
      assert.ok(start<barrel&&barrel<end&&end<=position.count)
      const [x,z,reach]=axes[i]
      const distance=v=>x*(position.getX(v)-base[0])+z*(position.getZ(v)-base[2])
      let tip=barrel
      for(let v=barrel+1;v<end;v++)if(distance(v)>distance(tip))tip=v
      assert.ok(distance(tip)>reach)
      return tip
    })
    pose(4)
    const atFour=position.array.slice()
    let last=0
    for(const [i,{range:[start,barrel,end]}] of batteries.entries()){
      const moved=(a,b)=>!same(initial.subarray(3*a,3*b),atFour.subarray(3*a,3*b))
      assert.ok(!moved(last,start)&&moved(start,barrel)&&moved(barrel,end))
      assert.ok(position.getY(tips[i])>initial[3*tips[i]+1]+.10)
      last=end
    }
    assert.equal(last,position.count)
    assert.ok(!same(shading,normal.array))
    const version=position.version
    pose(4)
    assert.equal(position.version,version)
    for(let i=0;i<144;i++)pose(i/12)
    for(const args of [[12],[4,false],[4,true,1]]){
      pose(124)
      assert.ok(same(atFour,position.array))
      pose(...args)
      assert.ok(same(initial,position.array)&&same(shading,normal.array))
    }
  })
}
