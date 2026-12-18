// node tools/pack-naval.mjs path/to/exported/models
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
import {navalRegister,flaggedHulls} from '../naval-register.js'
import {bakeCovers,covered} from './deck-cover.mjs'
import {packMesh} from './pack-mesh.mjs'

// Optional model names rebuild only the selected boats in the packed register.
const selected=new Set(process.argv.slice(3))
for(const id of selected)assert(navalRegister.some(unit=>unit.model===id),id)
const entries=selected.size?JSON.parse(readFileSync('models/naval.json','utf8')):{}
for(const unit of navalRegister){
  if(selected.size&&!selected.has(unit.model))continue
  const path=join(process.argv[2],unit.model+'.glb')
  const bytes=readFileSync(path)
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
  scene.updateMatrixWorld(true)
  const meshes=[]
  scene.traverse(o=>{if(o.isMesh)meshes.push(o)})
  assert.equal(meshes.length,1,path)
  const [mesh]=meshes
  const bounds=new Box3().setFromObject(mesh,true)
  const size=bounds.getSize(new Vector3())
  console.log(unit.model,size.toArray().map(n=>n.toFixed(2)),bounds.min.y.toFixed(1),mesh.geometry.attributes.position.count,mesh.geometry.index.count/3)
  assert(Math.abs(size.z-unit.length)<unit.length*.05&&bounds.min.y<0&&bounds.max.y>0)
  // Drop only small, disconnected fittings. Removing individual triangles
  // from a curved hull opens visible holes along the waterline.
  const geo=mesh.geometry,idx=geo.index.array,p=geo.attributes.position
  const duplicate=new Map(),parent=[]
  const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(n=>Math.round(n*10000)).join(',')
  for(let i=0;i<p.count;i++){
    const k=key(i)
    if(!duplicate.has(k))duplicate.set(k,i)
    parent.push(duplicate.get(k))
  }
  function root(i){
    while(i!==parent[i])i=parent[i]=parent[parent[i]]
    return i
  }
  for(let i=0;i<idx.length;i+=3){
    const a=root(idx[i])
    parent[root(idx[i+1])]=a
    parent[root(idx[i+2])]=a
  }
  const pieces=new Map(),pt=new Vector3()
  for(let i=0;i<p.count;i++){
    const r=root(i)
    if(!pieces.has(r))pieces.set(r,new Box3())
    pieces.get(r).expandByPoint(pt.fromBufferAttribute(p,i))
  }
  // On short hulls a metre-wide fitting still carries a visible part of the profile.
  const carrier=['nimitz','forrestal','kittyhawk','kiev'].includes(unit.model)
  const nuclear=['longbeach','california','virginia'].includes(unit.model)
  const orlan=unit.model==='kirov',kynda=unit.model==='kynda'
  const largeEscort=['type21','bristol','leander','kashin','belknap','leahy','kresta1','kresta2'].includes(unit.model)
  const boat=['viic','tclass','gato','b1'].includes(unit.model)
  const flattop=unit.model==='essex'||unit.model==='casablanca'
  const support=unit.model==='cimarron'||unit.model==='lst'
  const wartime=support||flattop||boat||['tribal','river','z36','flower'].includes(unit.model)
  const coastal=unit.model==='grisha'||unit.model==='petya'
  const tender=unit.model==='emory'||unit.model==='yellowstone'
  const kresta=unit.model==='kresta1'||unit.model==='kresta2'
  const cutoff=flattop ? 2.1 : boat ? 1.17 : carrier||orlan?2.4:kynda?1.86:tender?2:unit.model==='flower'?1.04:wartime?1.38:nuclear?2.15:largeEscort?1.8:coastal?1.25:Math.min(1.2,unit.length*.013)
  const bearing=geo.attributes._battery
  // On the guided cruisers and escorts, the moving vertices and the static pedestals between
  // mounts form a contiguous suffix. Preserve the bearings and their seats
  // while dropping individual fasteners, grips and links on the reduced hull.
  // The narrowest 20 mm trunnion on Leander spans just over .22 m.
  const movingLimit=flattop ? .38 : support ? .27 : wartime ? .14 : unit.model==='leander' ? .2 : .3
  const stations=largeEscort||coastal||wartime?bearing.array.findIndex(v=>v>0):Infinity
  if(largeEscort||coastal||wartime)assert(stations>0)
  // The first launcher or gun pedestal precedes the first moving range.
  // Retain entire fittings crossing its centreline up to the bearing.
  let pedestal
  if(kresta||support){
    const [{base}]=JSON.parse(mesh.userData.batteries)
    const bottom=new Vector3(...base)
    pedestal=new Box3(bottom,bottom.clone().add(new Vector3(0,.37,0)))
      .applyMatrix4(mesh.matrixWorld.clone().invert())
  }
  // The two halves of a painted 3 each fall below the fitting cutoff.
  // Keep every stroke on both sides, including the smaller quarter numbers.
  // AO-59 carries a small bow number. LST-340 carries two sizes side by side.
  const marks=unit.model==='rommel'?[
    new Box3(new Vector3(-7.5,1.5,-39.5),new Vector3(7.5,4.7,-30.5)),
    new Box3(new Vector3(-5,4,-59),new Vector3(5,6.8,-55)),
    new Box3(new Vector3(-3,1.7,66.6),new Vector3(3,4.2,67))
  ].map(box=>box.applyMatrix4(mesh.matrixWorld.clone().invert())):nuclear?[new Box3(new Vector3(-12,3.7,-unit.length*.399-3),new Vector3(12,7.95,-unit.length*.399+3))
    .applyMatrix4(mesh.matrixWorld.clone().invert())]:kynda?[new Box3(new Vector3(-9,1.1,-21),new Vector3(9,4.8,-13))
    .applyMatrix4(mesh.matrixWorld.clone().invert())]:orlan?[new Box3(new Vector3(-15,2.6,-82),new Vector3(15,8.1,-68))
    .applyMatrix4(mesh.matrixWorld.clone().invert())]:unit.model==='kiev'?[-1,1].map(side=>
    new Box3(new Vector3(side*14-3,3,-69),new Vector3(side*14+3,9,-57))
      .applyMatrix4(mesh.matrixWorld.clone().invert())):mesh.userData.lift?
    [new Box3(new Vector3(-8,19,-161),new Vector3(8,20,-143))
      .applyMatrix4(mesh.matrixWorld.clone().invert())]:support?[unit.model==='lst'?
    new Box3(new Vector3(-9,3.4,-40),new Vector3(9,6.5,-30)):
    new Box3(new Vector3(-9,5,-69),new Vector3(9,6.8,-66))
  ].map(box=>box.applyMatrix4(mesh.matrixWorld.clone().invert())):flattop?[-1,1].map(end=>{
    const cv=unit.model==='essex',z=end*(cv?123:66),h=cv?17.4:13.4
    return new Box3(new Vector3(-6,h,z-6),new Vector3(6,h+.2,z+6))
      .applyMatrix4(mesh.matrixWorld.clone().invert())
  }):unit.model==='tclass'?[
    new Box3(new Vector3(-1.5,2.4,.85),new Vector3(1.5,4.56,5.62))
  ]:unit.model==='flower'?[
    new Box3(new Vector3(-5.2,1,-20),new Vector3(5.2,3.5,-13)),
    new Box3(new Vector3(-2.5,.32,28),new Vector3(2.5,1.95,32))
  ]:unit.model==='river'?[
    new Box3(new Vector3(-6,1.45,-29),new Vector3(6,3.7,-21))
  ]:tender?[
    new Box3(new Vector3(-14,9,-81),new Vector3(14,12.5,-76)),
    new Box3(new Vector3(-14,6.5,91),new Vector3(14,8.7,94.5))
  ].map(box=>box.applyMatrix4(mesh.matrixWorld.clone().invert())):[]
  // The cases, supporting legs and upper lifelines are individually
  // shorter than Kirov’s 2.4 m cutoff. Keep the two banks and both sets of rail runs.
  if(orlan)for(const side of [-1,1]){
    const local=mesh.matrixWorld.clone().invert()
    marks.push(
      new Box3(new Vector3(side*11.4-1,8.21,-36.8),new Vector3(side*11.4+1,9.68,-32.8)).applyMatrix4(local),
      // Keep the support below the rounded dome, knee feet and lower posts.
      new Box3(new Vector3(side*5.99-1.06,15.97,53.3),new Vector3(side*5.99+1.06,19.74,55.47)).applyMatrix4(local),
      new Box3(new Vector3(side*8.2-.95,11.92,48.28),new Vector3(side*8.2+.95,13,63.8)).applyMatrix4(local),
      new Box3(new Vector3(side*9.5-2.5,15.96,48.8),new Vector3(side*9.5+2.5,16.78,59.2)).applyMatrix4(local),
      new Box3(new Vector3(side*12.7-2.2,11.97,-51.75),new Vector3(side*12.7+2.2,13.42,-37.4)).applyMatrix4(local))
  }
  // Kirov’s stem stars and the anchor castings inside each hawse.
  if(orlan)marks.push(new Box3(new Vector3(-7,7.96,-120),new Vector3(7,10.93,-111.6))
    .applyMatrix4(mesh.matrixWorld.clone().invert()))
  // Port boat chocks, treads and handrails are smaller than the hull limit.
  if(orlan)marks.push(new Box3(new Vector3(-12.47,8.23,43.18),new Vector3(-9,12.93,51.4))
    .applyMatrix4(mesh.matrixWorld.clone().invert()))
  // Keep the screened California galleries, knees and lower racks
  // together. The normal length cutoff strips individual screen panels.
  const galleries=[]
  if(unit.model==='california')for(const side of [-1,1]){
    const local=mesh.matrixWorld.clone().invert()
    galleries.push(
      new Box3(new Vector3(side*6.45-3.02,6,14.4),new Vector3(side*6.45+3.02,16.1,20.2)).applyMatrix4(local),
      new Box3(new Vector3(side*6.45-3.02,6.06,9),new Vector3(side*6.45+3.02,14,14.3)).applyMatrix4(local))
  }
  if(unit.model==='longbeach'){
    // Keep the ladder, clipped ledges and the three outboard raft rows.
    const local=mesh.matrixWorld.clone().invert()
    galleries.push(new Box3(new Vector3(-4,10,54),new Vector3(4,20.2,69)).applyMatrix4(local))
    galleries.push(new Box3(new Vector3(-10.93,12,-1),new Vector3(-6.7,14,5)).applyMatrix4(local))
    // Preserve the whalers’ knees, davits and motor trunks at distance.
    for(const side of [-1,1]){
      // Keep the launch lights, winch and the short supports under the
      // upper port berth. The little blocks still drop with distance.
      galleries.push(new Box3(new Vector3(side*9.47-1.59,10.3,-13.1),new Vector3(side*9.47+1.59,15.84,-6)).applyMatrix4(local))
      galleries.push(new Box3(new Vector3(side*8.5-.9,6.72,59),new Vector3(side*8.5+.9,10.7,69.3)).applyMatrix4(local))
      galleries.push(new Box3(new Vector3(side*9.3-1.6,6.7,50),new Vector3(side*9.3+1.6,11,58.5)).applyMatrix4(local))
    }
  }
  // Virginia’s open platforms need the columns and short stair treads.
  // Include the stacked raft cases and retain their smaller cradle bars.
  if(unit.model==='virginia')for(const side of [-1,1]){
    const local=mesh.matrixWorld.clone().invert()
    galleries.push(
      new Box3(new Vector3(side*7.81-2.6,8,1.87),new Vector3(side*7.81+2.6,15.72,10.74)).applyMatrix4(local),
      new Box3(new Vector3(side*9.48-.79,9,-7.54),new Vector3(side*9.48+.79,12,2.5)).applyMatrix4(local))
  }
  // Preserve Drozd’s subdivided side plates, short lifeline spans
  // and cradles under the boats when small fittings disappear.
  if(unit.model==='kresta1')for(const side of [-1,1]){
    const local=mesh.matrixWorld.clone().invert()
    marks.push(
      new Box3(new Vector3(side*7.25-.91,8.17,-14.04),new Vector3(side*7.25+.91,11.55,-6.4)).applyMatrix4(local),
      new Box3(new Vector3(side*6.16-1.05,5.62,-3.67),new Vector3(side*6.16+1.05,9,2.67)).applyMatrix4(local))
  }
  // The fixed spindles below the carrier's rotating housings are shorter
  // than the hull cutoff. Keep the whole connected seat at each pivot.
  const seats=unit.model==='rommel'||nuclear||orlan||kynda||carrier?JSON.parse(mesh.userData.batteries).map(({base},index)=>{
    const bottom=new Vector3(...base)
    // Long Beach's two Mk 10 columns end at a narrow black ring above
    // the usual seat envelope. Retain it through the start of the moving head.
    const height=unit.model==='longbeach'&&index<2?2.31:1.1
    return new Box3(bottom,bottom.clone().add(new Vector3(0,height,0)))
      .applyMatrix4(mesh.matrixWorld.clone().invert())
  }):null
  // Retain the entire sweep and its pedestal at the intermediate distance.
  const sweep=!mesh.userData.batteries&&mesh.userData.scanners&&JSON.parse(mesh.userData.scanners)[0]
  const pivot=sweep&&new Vector3(...sweep.base).applyMatrix4(mesh.matrixWorld.clone().invert())
  // The last beam pairs on these hulls are AK-630s. The wraparound
  // rail is wider than the gunhouse, but only a few cm thick. Keep
  // continuous shells and jackets and omit thin attachments as a unit.
  const gunCount=orlan||unit.model==='kiev'?8:kynda||kresta?4:0
  const lastGun=kresta?8+gunCount*2:gunCount?seats.length*2:0
  // Both forward directors on Kiev are smaller than the carrier cutoff.
  // Add their static bounds after counting the gun groups.
  if(unit.model==='kiev')seats.push(
    new Box3(new Vector3(13.81,19.34,-37.11),new Vector3(13.81,21.76,-37.11))
      .applyMatrix4(mesh.matrixWorld.clone().invert()),
    new Box3(new Vector3(-17.19,12.72,-52.01),new Vector3(-17.19,14.7,-52.01))
      .applyMatrix4(mesh.matrixWorld.clone().invert()))
  // Groznyy's bridge-wing directors and gallery lifelines are built
  // from short pieces. Keep each run connected on the reduced hull.
  if(kynda)for(const side of [-1,1]){
    const local=mesh.matrixWorld.clone().invert()
    seats.push(
      new Box3(new Vector3(side*4.46-.22,12.47,-19.81),new Vector3(side*4.46+.22,14.6,-19.28)).applyMatrix4(local),
      new Box3(new Vector3(side*8.36-.03,9.25,-19.49),new Vector3(side*8.36+.03,9.95,-12.21)).applyMatrix4(local))
  }
  // Keep the Mk 10 and Mk 26 pedestals, cheeks, arms and stores together. A hull
  // cutoff would remove the visible gap-spanning discs on CG-47 and Kidd.
  const railGroup=['virginia','longbeach'].includes(unit.model)?1:['kidd','ticonderoga'].includes(unit.model)?3:0
  const large=[],small=[]
  for(let i=0;i<idx.length;i+=3){
    const size=pieces.get(root(idx[i])).getSize(pt)
    // Keep all six US carrier mounts (five on Nimitz) where the
    // carrier uses the reduced hull but the bearings still animate.
    // Groznyy's first four groups are the two twin-axis launcher banks.
    // Keep the scanner lattice beyond the last pair of gun groups.
    const group=bearing?.getX(idx[i])
    if(unit.model==='rommel'&&group>0){
      // The unbroken trunnions and the slim aft guide define the intermediate silhouette.
      const bucket=Math.max(size.x,size.y,size.z)>.32?large:small
      bucket.push(idx[i],idx[i+1],idx[i+2])
      continue
    }
    // Virginia and Long Beach Phalanx housings. Drop small treads, handles
    // and lifting loops together, preserving the full elevating barrels.
    if((unit.model==='virginia'||unit.model==='longbeach')&&(group===9||group===11)){
      const bucket=Math.max(size.x,size.y,size.z)>.29?large:small
      bucket.push(idx[i],idx[i+1],idx[i+2])
      continue
    }
    if(railGroup&&group>=railGroup&&group<railGroup+4){
      // Drop ladder runs, small hatches and fasteners at distance.
      const length=Math.max(size.x,size.y,size.z),width=Math.min(size.x,size.y,size.z)
      const keep=length>.84&&width>(length>2.9 ? .07 : .035)
      const railBucket=keep?large:small
      railBucket.push(idx[i],idx[i+1],idx[i+2])
      continue
    }
    // Keep the continuous cheek conduit on the AK-725 but drop
    // the fine lines beside each barrel, regardless of their length.
    const twin=kresta&&group>=5&&group<=8||unit.model==='grisha'&&(group===3||group===4)
    if(twin||(gunCount&&group>lastGun-gunCount*2&&group<=lastGun)){
      // The low, broad ring under the twin is only .11 m tall.
      const solid=Math.min(size.x,size.y,size.z)>.14||
        (twin&&size.x>2&&size.z>2)
      const bucket=solid?large:small
      bucket.push(idx[i],idx[i+1],idx[i+2])
      continue
    }
    const shield=kresta&&Math.max(size.x,size.y,size.z)>1.65&&Math.min(size.x,size.y,size.z)>.65
    const keep=shield||((carrier||orlan||nuclear)&&group>0)||(kynda&&group>=5)||
      (galleries.length&&Math.max(size.x,size.y,size.z)>.68&&galleries.some(box=>box.containsBox(pieces.get(root(idx[i])))))||
      (marks.length&&marks.some(box=>box.containsBox(pieces.get(root(idx[i])))))||
      (pedestal&&pieces.get(root(idx[i])).intersectsBox(pedestal))||
      (seats&&seats.some(box=>box.intersectsBox(pieces.get(root(idx[i])))))
    const limit=kynda&&group>0 ? 1.13 : idx[i]>=stations?(bearing.getX(idx[i])?movingLimit:0):cutoff
    const antenna=pivot&&(bearing.getX(idx[i])>0||pieces.get(root(idx[i])).distanceToPoint(pivot)<.8)
    const batch=keep||antenna||Math.max(size.x,size.y,size.z)>limit?large:small
    batch.push(idx[i],idx[i+1],idx[i+2])
  }
  geo.setIndex(large.concat(small))
  const {binary,...stats}=packMesh(mesh)
  if(flaggedHulls.includes(unit)){
    const pin=JSON.parse(readFileSync(join(process.argv[2],unit.model+'.rig.json'),'utf8'))
    assert.equal(pin.length,4)
    assert(pin.every(Number.isFinite)&&pin[1]>0&&pin[3]>0)
    const top=new Vector3(...pin)
    let gap=Infinity
    for(let i=0;i<p.count;i++){
      pt.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld)
      gap=Math.min(gap,pt.distanceTo(top))
    }
    assert(gap<.35,unit.model+' unattached halyard '+gap)
    stats.pin=pin
  }
  entries[unit.model]={...stats,distant:large.length/3,data:gzipSync(binary,{level:9}).toString('base64')}
}
writeFileSync('models/naval.json',JSON.stringify(entries,null,1)+'\n')
if(!selected.size||covered.some(id=>selected.has(id)))bakeCovers(entries)
