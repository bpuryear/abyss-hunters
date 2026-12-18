// node tools/fleet-rig-audit.mjs /path/to/play > checks.json
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {ShaderLib,Vector3} from 'three'

const file=name=>pathToFileURL(resolve(process.argv[2],name))
const {navalModel,pennantPin,skySheen}=await import(file('models/naval.js'))
const {navalRegister,waveTwo,crossingHull}=await import(file('naval-register.js'))
const {weatherHull}=await import(file('weathering.js'))
const {default:hulls}=await import(file('models/naval.json'),{with:{type:'json'}})
const turns={alfa:[6],kilo:[4],resolution:[3],typhoon:[-3,3]}
const sides={perry:[0,0],spruance:[0,0,1,-1],type42:[0,0,1,-1],type22:[0,0,1,-1],
  udaloy:[0,0,1,1,-1,-1],sovremenny:[0,0,1,1,-1,-1]}
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
const vector=(attr,i)=>new Vector3().fromBufferAttribute(attr,i)

// Reconstruct the active pose from the authored bearings with Three rotations.
function checkAxes(parts,rest,live,t){
  const x=new Vector3(1,0,0),y=new Vector3(0,1,0),z=new Vector3(0,0,1)
  let last=0
  for(const part of parts){
    const [start,barrel,end]=part.range??[part.start,part.end,part.end]
    assert.ok(last<=start&&start<barrel&&barrel<=end&&end<=rest[0].count)
    const base=new Vector3(...(part.base??part.pivot))
    let yaw=t*part.turns*Math.PI/4,pitch,joint
    if(part.keys){
      assert.ok(barrel<end)
      if(part.side)assert.equal(Math.sign(base.x),part.side)
      joint=new Vector3(...part.joint)
      const k=part.keys.findIndex(([time])=>time>=t)
      const a=part.keys[k-1],b=part.keys[k],u=(t-a[0])/(b[0]-a[0])
      const angle=i=>(a[i]+(b[i]-a[i])*u*u*(3-2*u))*Math.PI/180
      yaw=angle(1)
      pitch=angle(2)
      assert.ok(yaw&&pitch)
    }
    rest.forEach((attr,j)=>{
      const same=(a,b)=>bytes(attr.array.subarray(3*a,3*b)).equals(bytes(live[j].array.subarray(3*a,3*b)))
      assert.ok(same(last,start)&&!same(start,barrel))
      if(part.keys)assert.ok(!same(barrel,end))
      for(let i=start;i<end;i++){
        const v=vector(attr,i)
        if(!j)v.sub(base)
        if(i>=barrel){
          if(!j)v.sub(joint)
          v.applyAxisAngle(part.side?z:x,pitch)
          if(!j)v.add(joint)
        }
        v.applyAxisAngle(part.keys?y:z,yaw)
        if(!j)v.add(base)
        assert.ok(v.distanceTo(vector(live[j],i))<(j ? .00006 : .00002),'vertex '+i)
      }
    })
    last=end
  }
  assert.equal(last,rest[0].count)
}

// Median CPU microseconds per call, 11 batches after warm-up. No GPU or scene traversal.
function median(sample){
  const times=[]
  for(let i=-2;i<11;i++){
    const begin=performance.now()
    for(let j=0;j<16;j++)sample(1+j/32)
    if(i>=0)times.push((performance.now()-begin)*1000/16)
  }
  return +times.sort((a,b)=>a-b)[5].toFixed(3)
}

function audit(unit){
  const id=unit.model,asset=hulls[id],pin=pennantPin(unit)
  assert.equal(crossingHull('transit-'+id),unit)
  assert.equal(!!pin,waveTwo.includes(unit))
  const root=weatherHull(navalModel(unit))
  skySheen(root)
  const {animate,animateDeck,detail,screws}=root.userData
  const {batteries}=asset
  assert.equal(!!animate,!!pin)
  assert.equal(!!animateDeck,!!(turns[id]||sides[id]))
  assert.deepEqual(screws?.map(s=>s.turns),turns[id])
  assert.deepEqual(batteries?.map(b=>b.side??0),sides[id])
  const [mesh,cloth]=root.children
  const {material,geometry}=mesh
  assert.equal(root.children.length,pin?2:1)
  assert.equal(geometry.groups.length,0)
  assert.equal(material.defines.ABYSS_NORTHERN,screws?1:undefined)
  assert.equal(material.defines.ABYSS_GALLERY,pin?1:undefined)
  assert.equal(material.defines.SUB_FINISH,unit.kind==='sub'?1:undefined)
  const shader={...ShaderLib.standard,uniforms:{}}
  material.onBeforeCompile(shader)
  assert.ok(shader.uniforms.yardLoss)
  assert.match(shader.fragmentShader,/float shoulder=/)
  if(pin){
    assert.ok(cloth.userData.fabric&&pin.every(Number.isFinite)&&pin[3]>0)
    assert.deepEqual([...cloth.position.toArray(),cloth.scale.x],pin)
    const p=geometry.attributes.position
    let gap=Infinity
    for(let i=0;i<p.count;i++){
      gap=Math.min(gap,Math.hypot(p.getX(i)-pin[0],p.getY(i)-pin[1],p.getZ(i)-pin[2]))
    }
    assert.ok(gap<.2,'pin more than 20 cm from nearest hull vertex')
  }
  detail(false)
  assert.equal(geometry.drawRange.count,3*asset.distant)
  if(pin)assert.ok(!cloth.visible)
  if(screws){
    const indices=new Set(geometry.index.array.subarray(0,geometry.drawRange.count))
    for(let i=screws[0].start;i<geometry.attributes.position.count;i++)assert.ok(indices.has(i))
  }
  detail(true)
  assert.equal(geometry.drawRange.count,3*asset.triangles)
  if(pin)assert.ok(cloth.visible)
  const parts=screws??batteries
  const row={rig:pin?'cloth':screws?'screw':batteries?'battery':'static',parts:parts?.length??Number(!!pin),
    near:asset.triangles+(cloth?.geometry.index.count??0)/3,far:asset.distant,calls:[root.children.length,1],bytes:0}
  // Count backing stores once. Hull indices and attributes share a buffer.
  const buffers=new Set()
  for(const {geometry:g} of root.children){
    for(const attr of [g.index,...Object.values(g.attributes)])buffers.add(attr.array.buffer)
  }
  row.meshBytes=[...buffers].reduce((n,b)=>n+b.byteLength,0)
  if(!parts&&!pin)return row

  const attrs=r=>['position','normal'].map(k=>r.children[pin?1:0].geometry.attributes[k])
  const live=attrs(root),rest=live.map(a=>a.clone()),other=navalModel(unit)
  const compare=(left,right)=>left.forEach((a,i)=>assert.ok(bytes(a.array).equals(bytes(right[i].array))))
  const pose=(t,near=true,loss=0,speed=8)=>pin?animate(t):animateDeck(t,speed,0,near,loss)
  const t=screws ? .79 : 3.5
  pose(t)
  compare(attrs(other),rest)
  const active=live.map(a=>a.clone())
  if(parts)checkAxes(parts,rest,live,t)
  else {
    assert.ok(!bytes(live[0].array).equals(bytes(rest[0].array)))
    for(let i=0;i<10;i+=2)assert.deepEqual(vector(live[0],i),vector(rest[0],i))
  }
  const versions=()=>live.map(a=>a.version)
  const before=versions()
  pose(t)
  assert.deepEqual(versions(),before)
  for(const a of live){
    const start=3*(screws?.[0].start??batteries?.[0].range[0]??0)
    if(parts)assert.deepEqual(a.updateRanges,[{start,count:a.array.length-start}])
    row.bytes+=(a.array.length-start)*a.array.BYTES_PER_ELEMENT
  }
  detail(false)
  pose(5,false)
  compare(live,pin?active:rest)
  detail(true)
  pose(5)
  if(parts){
    pose(5,true,1)
    compare(live,rest)
    if(screws){
      pose(5)
      pose(5,true,0,0)
      compare(live,rest)
    }
  }
  pose(t)
  compare(live,active)
  const fresh=other.userData
  fresh.detail(true)
  if(pin)fresh.animate(t)
  else fresh.animateDeck(t,8,0,true,0)
  compare(attrs(other),active)
  row.activeUs=median(pose)
  row.quietUs=median(()=>pose(t))
  compare(attrs(other),active)
  return row
}

assert.equal(navalRegister.length,63)
assert.equal(waveTwo.length,25)
const models={}
for(const unit of navalRegister){
  try{models[unit.model]=audit(unit)}
  catch(error){console.error(unit.model);throw error}
}
const count=rig=>Object.values(models).filter(m=>m.rig===rig).length
const result={choices:Object.keys(models).length,cloth:count('cloth'),screws:count('screw'),batteries:count('battery')}
assert.deepEqual(result,{choices:63,cloth:25,screws:4,batteries:6})
console.log(JSON.stringify({...result,models}))
