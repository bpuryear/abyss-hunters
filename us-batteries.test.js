import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {navalModel} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}

const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
const same=(a,b)=>bytes(a).equals(bytes(b))

// Rest direction and minimum reach in metres in Three. Positive Z is the stern, positive X is starboard.
for(const [model,axes] of Object.entries({
  ugra:[[0,-1,4],[0,-1,4],[0,1,4],[0,1,4]],
  perry:[[0,1,5],[0,1,2]],
  spruance:[[0,-1,5],[0,1,5],[1,0,2],[-1,0,2]],
  type42:[[0,-1,5],[0,-1,3],[1,0,3],[-1,0,3]],
  type22:[[0,-1,1.3],[0,1,1.3],[1,0,3],[-1,0,3]]
})){
  test(model+' deck assemblies lift from their own deck bearings',()=>{
    const {batteries,scanners=[]}=hulls[model]
    const root=navalModel({model})
    assert.equal(root.children.length,1)
    assert.equal(batteries.length,axes.length)
    const g=root.children[0].geometry
    const {position,normal}=g.attributes
    const initial=position.array.slice()
    const shading=normal.array.slice()
    const pose=(t,near=true,loss=0)=>root.userData.animateDeck(t,8,0,near,loss)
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
    for(const {range:[start,end]} of scanners){
      assert.ok(last<=start&&start<end&&end<=position.count)
      assert.ok(same(initial.subarray(3*last,3*start),atFour.subarray(3*last,3*start)))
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

for(const [model,turns] of Object.entries({perry:[-1,-2],spruance:[-2,-1],ugra:[-1]})){
  test(model+' air search rotates continuously about its bearing on the patrol clock',()=>{
    const {scanners,triangles,distant}=hulls[model]
    assert.deepEqual(scanners.map(s=>s.turns),turns)
    const root=navalModel({model}),sibling=navalModel({model})
    const geometry=root.children[0].geometry
    const {position,normal}=geometry.attributes
    const rest=sibling.children[0].geometry.attributes
    const up=new Vector3(0,1,0),expected=new Vector3(),actual=new Vector3()
    const pose=(t,near=true)=>root.userData.animateDeck(t,0,0,near,0)
    for(const {base,turns,range:[start,end]} of scanners){
      assert.ok(Number.isInteger(turns)&&turns!==0)
      const pivot=new Vector3(...base)
      // Check the signed sweep through mount dwells, loop seam and rewind.
      for(const t of [.125,1.25,6,11.875,12,12.125,1.25]){
        pose(t)
        const angle=turns*2*Math.PI*t/12
        let travel=0
        for(let i=start;i<end;i++){
          actual.fromBufferAttribute(position,i)
          expected.fromBufferAttribute(rest.position,i)
          travel=Math.max(travel,actual.distanceTo(expected))
          expected.sub(pivot).applyAxisAngle(up,angle).add(pivot)
          assert.ok(actual.distanceTo(expected)<.00001)
          expected.fromBufferAttribute(rest.normal,i).applyAxisAngle(up,angle)
          assert.ok(actual.fromBufferAttribute(normal,i).distanceTo(expected)<.00004)
        }
        if(t===.125)assert.ok(travel>0)
      }
    }
    const versions=()=>[position.version,normal.version]
    const paused=versions()
    pose(1.25)
    assert.deepEqual(versions(),paused)
    assert.deepEqual([rest.position.version,rest.normal.version],[0,0])
    for(const near of [false,true]){
      root.userData.detail(near)
      pose(1.25,near)
      assert.equal(geometry.drawRange.count,3*(near?triangles:distant))
      const first=scanners[0].range[0]*3
      for(const attr of ['position','normal']){
        const current=geometry.attributes[attr].array.subarray(first)
        const initial=rest[attr].array.subarray(first)
        assert.equal(same(current,initial),!near)
      }
    }
  })
}

test('Perry surface scanner has a fixed support in both draw ranges',()=>{
  const {scanners,batteries}=hulls.perry
  const {base:[x,h,z]}=scanners[1]
  assert.ok(h>scanners[0].base[1],'surface scanner above the open reflector pivot')
  const root=navalModel({model:'perry'})
  const {geometry:g}=root.children[0],p=g.attributes.position
  // Scan only the stationary cap, never the coincident rotating foot.
  const moving=[...scanners,...batteries].map(({range})=>[range[0],range.at(-1)])
  for(const near of [false,true]){
    root.userData.detail(near)
    const cap=new Set()
    for(let i=0;i<g.drawRange.count;i++){
      const v=g.index.getX(i)
      if(Math.abs(p.getY(v)-h)>1e-4||moving.some(([a,b])=>v>=a&&v<b))continue
      const dx=p.getX(v)-x,dz=p.getZ(v)-z
      if(Math.hypot(dx,dz)<.4)cap.add(Math.sign(dx)*2+Math.sign(dz))
    }
    for(const quadrant of [-3,-1,1,3])assert.ok(cap.has(quadrant),'missing sector of bearing')
  }
})
