// node tools/fleet-rig-audit.mjs /path/to/play > checks.json
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {ShaderLib,Vector3} from 'three'

const file=name=>pathToFileURL(resolve(process.argv[2],name))
const {navalModel,pennantPin,skySheen}=await import(file('models/naval.js'))
const {navalRegister,waveTwo,flaggedHulls,crossingHull}=await import(file('naval-register.js'))
const {weatherHull}=await import(file('weathering.js'))
const {default:hulls}=await import(file('models/naval.json'),{with:{type:'json'}})
const turns={alfa:[6],kilo:[4],resolution:[3],typhoon:[-3,3]}
// #408 (a9dbd4f9) adds Ugra's scanner and four twin gun mounts.
// #415 (934c76a5) adds the RN pair to the five US escort refits.
const sweeps={perry:[-1,-2],spruance:[-2,-1],ugra:[-1],emory:[-2],yellowstone:[-1]}
const tenders=['emory','yellowstone']
// Searchlights occupy the last stations in the wartime surface batteries.
const lamps={tribal:1,river:1,flower:2,z36:1}
const pacific={gato:'48-star ensign',b1:'Japanese naval ensign'}
const boats=['viic','tclass',...Object.keys(pacific)]
const carriers=['essex','casablanca']
const wartime=[...Object.keys(lamps),...boats,...carriers]
const sides={viic:[0,0,0],tclass:[0],gato:[0,0,0],b1:[0,0],tribal:[0,0,0,0,-1,1,0],river:[0,0,-1,1,0],
  essex:[0,0,0,0,-1,-1,-1,-1,-1,1,-1,1,1,1,1,1],casablanca:[0,-1,-1,1,1],
  flower:[0,-1,1,0,-1,1],z36:[0,0,0,0,-1,1,0],
  ticonderoga:[0,0,0,0],perry:[0,0],spruance:[0,0,1,-1],type42:[0,0,1,-1],type22:[0,0,1,-1],
  udaloy:[0,0,1,1,-1,-1],sovremenny:[0,0,1,1,-1,-1],nimitz:[-1,-1,-1,1,1,1],
  ugra:[0,0,0,0],brooke:[0,0],garcia:[0,0],kidd:[0,0,0,0,1,-1],adams:[0,0,0],knox:[0,0],
  kresta1:[0,0,-1,1],kresta2:[0,0,-1,1],
  belknap:[0,0,-1,1],leahy:[0,0,-1,1],
  leander:[0,0,-1,1],kashin:[0,0,0,0],grisha:[0,0,0],petya:[0,0],type21:[0,0,-1,1],bristol:[0,0,-1,1,-1,1]}
const whiteEnsign=['type21','bristol','leander','tribal','river','flower','tclass']
const navalCross=['z36','viic']
const soviet=['grisha','petya','kashin','kresta1','kresta2']
const ensigns=['ticonderoga','nimitz','brooke','garcia','kidd','adams','knox','belknap','leahy',...tenders,...whiteEnsign,...navalCross,...soviet,...carriers,...Object.keys(pacific)]
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
const vector=(attr,i)=>new Vector3().fromBufferAttribute(attr,i)

// Reconstruct the active pose from the authored bearings with Three rotations.
function checkAxes(parts,rest,live,t){
  const x=new Vector3(1,0,0),y=new Vector3(0,1,0),z=new Vector3(0,0,1)
  let last=0
  for(const part of parts){
    const [start,barrel,end=barrel]=part.range??[part.start,part.end]
    assert.ok(last<=start&&start<barrel&&barrel<=end&&end<=rest[0].count)
    const base=new Vector3(...(part.base??part.pivot))
    // Scanners sweep around Y over 12 seconds. Shafts spin around Z over 8.
    let yaw=t*part.turns*Math.PI/(part.range?6:4),pitch,joint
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
        v.applyAxisAngle(part.range?y:z,yaw)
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
  assert.equal(!!pin,flaggedHulls.includes(unit))
  if(id==='ugra')assert.deepEqual([unit.length,unit.beam,unit.crossingSeconds],[144.8,18.1,91])
  const root=weatherHull(navalModel(unit))
  skySheen(root)
  const {animate,animateDeck,detail,screws}=root.userData
  const {batteries,scanners}=asset
  assert.equal(!!animate,!!pin)
  assert.equal(!!animateDeck,!!(turns[id]||sides[id]||sweeps[id]))
  assert.deepEqual(screws?.map(s=>s.turns),turns[id])
  assert.deepEqual(batteries?.map(b=>b.side??0),sides[id])
  assert.deepEqual(scanners?.map(s=>s.turns),sweeps[id])
  const [mesh,cloth]=root.children
  const {material,geometry}=mesh
  if(id==='nimitz')assert.ok(pin&&geometry.index.array instanceof Uint32Array)
  assert.equal(root.children.length,pin?2:1)
  assert.equal(geometry.groups.length,0)
  assert.equal(material.defines.ABYSS_NORTHERN,screws?1:undefined)
  assert.equal(material.defines.ABYSS_GALLERY,pin?1:undefined)
  if(pin)assert.equal(material.defines.ABYSS_ATLANTIC,['kidd','adams','knox','belknap','leahy',...tenders,...whiteEnsign,...navalCross,...soviet,...carriers,...Object.keys(pacific)].includes(id)?1:undefined)
  assert.equal(material.defines.SUB_FINISH,unit.kind==='sub'?1:undefined)
  const shader={...ShaderLib.standard,uniforms:{}}
  material.onBeforeCompile(shader)
  // Both paint hooks must survive the combined onBeforeCompile chain.
  assert.match(shader.fragmentShader,/float shoulder=/)
  assert.match(shader.fragmentShader,/float transitRim=/)
  assert.match(shader.fragmentShader,/#ifdef ABYSS_GALLERY/)
  const {yardLoss,yardScars,yardLength}=shader.uniforms
  const hull=geometry.boundingBox
  assert.equal(yardLength.value,hull.max.z-hull.min.z)
  const marks=new Float32Array([0,1,2])
  for(const damage of [1,2]){
    root.userData.setDamage(damage,marks)
    assert.equal(yardLoss.value,damage)
    assert.deepEqual(yardScars.value,marks)
  }
  root.userData.setDamage(0)
  assert.equal(yardLoss.value,0)
  assert.deepEqual([...yardScars.value],[0,0,0])
  if(pin){
    if(boats.includes(id))assert.equal(pin[3],pacific[id]?1.55:1.3)
    const ensign=ensigns.includes(id)
    assert.equal(cloth.name,carriers.includes(id)?'48-star ensign':pacific[id]??(soviet.includes(id)?'Soviet ensign':whiteEnsign.includes(id)?'White Ensign':navalCross.includes(id)?'Naval cross':ensign?'U.S. ensign':'Yard pennant'))
    assert.equal(!!cloth.material.map,ensign)
    assert.equal(cloth.geometry.hasAttribute('uv'),ensign)
    const fabric={...ShaderLib.standard,uniforms:{}}
    cloth.material.onBeforeCompile(fabric)
    assert.equal(fabric.uniforms.yardLoss,undefined)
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
  if(id==='essex'){
    const [aft,rear,front,bow]=batteries.map(m=>m.base)
    assert.ok([aft,rear,front,bow].every(([x])=>x>0),'twins must flank the starboard island')
    assert.ok(aft[2]>rear[2]&&rear[2]>0&&front[2]<0&&front[2]>bow[2])
    assert.ok(rear[1]>aft[1]&&front[1]>bow[1],'missing stepped twin gun platforms')
  }
  if(id==='casablanca'){
    const [x,y,z]=batteries[0].base
    assert.equal(x,0)
    assert.ok(z>unit.length*.45&&batteries.slice(1).every(m=>m.base[1]>y),'low stern mount')
  }
  if(pacific[id]){
    // Packed axes are starboard, up and aft. Check the actual seats, including
    // the reversed main battery on I-36 and Pargo's stepped AA platforms.
    const seats=id==='gato'?[[0,1.98,-10.4],[0,4.14,-5.6],[0,4.61,5.6]]:
      [[0,2.29,18.65],[0,5.28,6.65]]
    for(const [i,seat] of seats.entries()){
      assert.ok(new Vector3(...seat).distanceTo(new Vector3(...batteries[i].base))<.001,'station '+i)
    }
    const visible=new Set(geometry.index.array.subarray(0,geometry.drawRange.count))
    const p=geometry.attributes.position
    const fixed=[...visible].filter(i=>i<batteries[0].range[0]).map(i=>vector(p,i))
    if(id==='gato'){
      assert.ok(fixed.some(v=>v.y>11.4&&Math.abs(v.z+1.63)<.7&&Math.abs(v.x)>.25),'missing SJ dish')
      assert.ok(fixed.some(v=>v.y>15&&Math.abs(v.z-1.95)<.7),'missing SD antenna')
      assert.ok(!fixed.some(v=>v.z>12&&v.z<35&&v.y>3),'obstructed afterdeck')
    }else{
      assert.ok(fixed.some(v=>Math.abs(v.z+14.36)<.25&&v.y>3.7&&Math.abs(v.x)<1),'missing hangar door')
      for(const side of [-1,1]){
        const rail=fixed.filter(v=>Math.abs(v.x-side*.52)<.12&&Math.abs(v.y-2.77+.025*(v.z+16))<.15)
        assert.ok(rail.some(v=>v.z<-42)&&rail.some(v=>v.z>-16&&v.z<-13),'missing catapult rail')
      }
      assert.ok(!fixed.some(v=>v.z<-18&&v.z>-40&&v.y>4),'occupied catapult')
    }
  }else if(boats.includes(id))assert.ok(batteries[0].base[2]<0,'forward gun must be ahead of midships')
  if(id==='viic'){
    const [,upper,lower]=batteries.map(b=>b.base)
    assert.ok(upper[2]>0&&lower[2]>upper[2])
    assert.ok(Math.abs(upper[1]-lower[1]-.7)<.001,'expected a 70 cm step between AA platforms')
  }
  if(id==='tclass'){
    // P317 sits on the parallel bridge sides. Isolate the pale strokes
    // from their dark backing, then read each side from left to right.
    const visible=new Set(geometry.index.array.subarray(0,geometry.drawRange.count))
    const p=geometry.attributes.position
    for(const side of [-1,1]){
      const counts=[0,0,0,0]
      for(let i=0;i<p.count;i++){
        if(Math.abs(side*p.getX(i)-1.466)>.002||Math.abs(p.getY(i)-3.48)>1.15||Math.abs(p.getZ(i)-3.24)>2.2)continue
        const d=side*(3.24-p.getZ(i))/.169
        counts[d<-5.5?0:d<2.5?1:d<5.5?2:3]++
        assert.ok(visible.has(i),'lost P317 marking vertex '+i)
      }
      assert.ok(counts.every((n,i)=>n>=[14,22,4,6][i]),'incomplete P317 marking '+counts)
    }
  }
  if(id==='flower'){
    // K166 uses wide strokes on both bows and smaller strokes on the transom.
    // Test the reduced index buffer against each letter's full vertex count.
    const visible=new Set(geometry.index.array.subarray(0,geometry.drawRange.count))
    const p=geometry.attributes.position
    for(const side of [-1,0,1]){
      const counts=[0,0,0,0]
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
        if(side){
          if(side*x<3.1||y<1.2||y>3.2||Math.abs(z+16.75)>2.1)continue
        }else if(Math.abs(x)>1.28||z<29.6||y<.6||y>1.86)continue
        const d=side?side*(-z-16.75)/.145:x/.093
        counts[d<-5.5?0:d<-2.1?1:d<6?2:3]++
        assert.ok(visible.has(i),'lost Snowberry marking vertex '+i)
      }
      assert.deepEqual(counts,side?[12,4,44,44]:[10,4,25,29],'incomplete K166 marking')
    }
  }
  if(id==='river'){
    // K232 is painted in separate strokes. Check all four glyphs in the
    // bow panel on each side, including the disconnected bars of the K.
    const visible=new Set(geometry.index.array.subarray(0,geometry.drawRange.count))
    const {position:p}=geometry.attributes
    for(const side of [-1,1])for(let glyph=0;glyph<4;glyph++){
      const centre=25+side*(glyph-1.5)*7.4*.145
      let count=0
      for(let i=0;i<p.count;i++){
        if(side*p.getX(i)<3.9||Math.abs(p.getZ(i)+centre)>.48||p.getY(i)<1.72||p.getY(i)>3.37)continue
        assert.ok(visible.has(i),'lost River marking vertex '+i)
        count++
      }
      assert.ok(count>=(glyph?30:12),'missing River glyph '+glyph)
    }
  }
  if(screws){
    const indices=new Set(geometry.index.array.subarray(0,geometry.drawRange.count))
    for(let i=screws[0].start;i<geometry.attributes.position.count;i++)assert.ok(indices.has(i))
  }
  detail(true)
  assert.equal(geometry.drawRange.count,3*asset.triangles)
  if(pin)assert.ok(cloth.visible)
  const parts=screws??batteries?.concat(scanners??[])??scanners
  const row={name:unit.name,year:unit.year,nation:unit.nation,role:unit.role,length:unit.length,beam:unit.beam,
    rig:scanners&&!batteries?'sweep':pin&&batteries?'mixed':pin?'cloth':screws?'screw':batteries?'battery':'static',
    parts:(parts?.length??0)+Number(!!pin),
    near:asset.triangles+(cloth?.geometry.index.count??0)/3,far:asset.distant,calls:[root.children.length,1],bytes:0}
  // A changed attribute can belong entirely to culled fittings. Check
  // how many triangles can actually appear at the intermediate distance.
  if(batteries||scanners){
    const indices=geometry.index.array.subarray(0,3*asset.distant)
    function triangles(start,end,indicesToCount=indices){
      const inside=a=>a>=start&&a<end
      let count=0
      for(let i=0;i<indicesToCount.length;i+=3){
        if(!inside(indicesToCount[i]))continue
        assert.ok(inside(indicesToCount[i+1])&&inside(indicesToCount[i+2]))
        count++
      }
      assert.ok(count>0,'reduced hull lost a moving part at '+start)
      return count
    }
    if(lamps[id])row.searchlights=lamps[id]
    if(batteries)row.distantMounts=batteries.map(({range:[a,b,c]})=>[triangles(a,b),triangles(b,c)])
    if(scanners){
      row.scanners=scanners.length
      row.distantScanners=scanners.map(({range})=>triangles(...range))
      assert.deepEqual(row.distantScanners,scanners.map(({range})=>triangles(...range,geometry.index.array)))
    }
  }
  // Count backing stores once. Hull indices and attributes share a buffer.
  const buffers=new Set()
  for(const {geometry:g} of root.children){
    for(const attr of [g.index,...Object.values(g.attributes)])buffers.add(attr.array.buffer)
  }
  row.meshBytes=[...buffers].reduce((n,b)=>n+b.byteLength,0)
  if(!parts&&!pin)return row

  const other=navalModel(unit)
  const clone=attrs=>attrs.map(a=>a.clone())
  const compare=(left,right)=>left.forEach((a,i)=>assert.ok(bytes(a.array).equals(bytes(right[i].array))))
  const channels=[]
  function track(child,sample,start){
    const attrs=r=>['position','normal'].map(k=>r.children[child].geometry.attributes[k])
    const live=attrs(root),peer=attrs(other),rest=clone(live)
    const channel={live,peer,rest,sample,start}
    channels.push(channel)
    return channel
  }
  const deck=parts&&track(0,t=>animateDeck(t,8,0,true,0),3*(parts[0].start??parts[0].range[0]))
  const flag=pin&&track(1,animate,0)
  const pose=(t,near=true,loss=0,speed=8)=>{
    animateDeck?.(t,speed,0,near,loss)
    animate?.(t)
  }
  const versions=()=>channels.flatMap(c=>c.live.map(a=>a.version))
  function paused(sample){
    const before=versions()
    sample()
    assert.deepEqual(versions(),before)
  }
  const t=screws ? .79 : 3.5
  pose(t)
  for(const c of channels){
    compare(c.peer,c.rest)
    c.active=clone(c.live)
    c.bytes=0
    for(const a of c.live){
      const {start}=c,count=a.array.length-start
      if(c===deck)assert.deepEqual(a.updateRanges,[{start,count}])
      c.bytes+=count*a.array.BYTES_PER_ELEMENT
    }
    row.bytes+=c.bytes
  }
  if(deck)checkAxes(parts,deck.rest,deck.live,t)
  if(flag){
    const [p]=flag.live,[initial]=flag.rest
    assert.ok(!bytes(p.array).equals(bytes(initial.array)))
    for(let i=0;i<10;i+=2)assert.deepEqual(vector(p,i),vector(initial,i))
  }
  paused(()=>pose(t))
  // Between 650 and 900 m, only the deck still samples the patrol clock.
  detail(false)
  pose(5)
  if(deck)checkAxes(parts,deck.rest,deck.live,5)
  if(flag)compare(flag.live,flag.active)
  paused(()=>pose(5))
  pose(5,false)
  if(deck)compare(deck.live,deck.rest)
  if(flag)compare(flag.live,flag.active)
  detail(true)
  pose(5)
  if(deck){
    if(batteries||scanners){
      pose(12)
      compare(deck.live,deck.rest)
      pose(12+t)
      compare(deck.live,deck.active)
    }
    pose(5.25,true,1)
    compare(deck.live,deck.rest)
    paused(()=>pose(5.25,true,1))
    if(flag){
      other.userData.animate(5.25)
      compare(flag.live,flag.peer)
    }
    if(screws){
      pose(5)
      pose(5,true,0,0)
      compare(deck.live,deck.rest)
    }
  }
  pose(t)
  for(const c of channels)compare(c.live,c.active)
  const fresh=other.userData
  fresh.detail(true)
  fresh.animateDeck?.(t,8,0,true,0)
  fresh.animate?.(t)
  for(const c of channels)compare(c.peer,c.active)
  function timing(sample){
    const activeUs=median(sample)
    sample(t)
    return {activeUs,quietUs:median(()=>sample(t))}
  }
  Object.assign(row,timing(pose))
  if(deck&&flag){
    row.deck={bytes:deck.bytes,...timing(deck.sample)}
    compare(flag.live,flag.active)
    row.flag={bytes:flag.bytes,...timing(flag.sample)}
    compare(deck.live,deck.active)
  }
  for(const c of channels)compare(c.peer,c.active)
  return row
}

assert.equal(navalRegister.length,63)
assert.equal(waveTwo.length,25)
assert.equal(flaggedHulls.length,37)
assert.deepEqual(new Set(flaggedHulls.map(u=>u.model)),new Set([...waveTwo.map(u=>u.model),...tenders,...wartime]))
const models={}
for(const unit of navalRegister){
  try{models[unit.model]=audit(unit)}
  catch(error){console.error(unit.model);throw error}
}
const count=rig=>Object.values(models).filter(m=>m.rig===rig).length
const mixed=count('mixed'),sweep=count('sweep'),batteries=count('battery')+mixed,cloth=count('cloth')+mixed+sweep
const mounts=Object.values(sides).flat().length
const searchlights=Object.values(models).reduce((n,m)=>n+(m.searchlights??0),0)
const result={choices:Object.keys(models).length,animated:navalRegister.length-count('static'),
  cloth,screws:count('screw'),shafts:Object.values(turns).flat().length,
  batteries,mounts,armament:mounts-searchlights,searchlights,mixed,sweep,
  radar:Object.values(models).filter(m=>m.scanners).length,
  scanners:Object.values(models).reduce((n,m)=>n+(m.scanners??0),0)}
assert.deepEqual(result,{choices:63,animated:48,cloth:37,screws:4,shafts:5,batteries:34,mounts:149,armament:144,searchlights:5,mixed:27,sweep:2,radar:5,scanners:7})
console.log(JSON.stringify({...result,models},null,1))
