import {packDeck} from './wave3/pack.mjs'
// node tools/pack-naval.mjs path/to/exported/models
import {readFileSync,writeFileSync} from 'node:fs'
import {packFleetMesh} from './pack-fleet.mjs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
import {componentSpan} from './component-span.mjs'
import {navalRegister,waveTwo,yardShips,europeanStudies,canadianStudies,northernStudies,frenchSurface,northernPatrol,northernSubs,waveSixSurface,portugueseStudies,supportStudies,coastalSix,balticDecks,balticNorth} from '../naval-register.js'

const yard=process.argv.includes('--yard')
const entries={}
// Whole-component cutoffs from the fleet profile comparisons.
const profileLimits={skram:1.5,wielingen:1.65,hamburg:1.35,zuiderkruis:2,
  daphne:.98,agosta:1.15,rubis:1.5,redoutable:2,
  jeanne:3.5,tourville:2,leygues:3,durance:2,
  castle:1.3,island:1.8,hunt:.95,hvid:.95,agdlek:.65,sierra:2.7,akula:2.3,
  clemenceau:1.8,slava:3.5,ouragan:3,estienne:.85,descubierta:1.3,
  belo:1.3,coutinho:1,cacine:1,gabriel:1.65,
  kaiser:2.7,sliva:1.3,
  tarantul:1.1,osa:.85,nanuchka:1.2,zhuk:.65,stenka:.65,turya:.75,
  parchim:1.5,koni:1.65,kondor:.85,frosch:1.3,polnocny:1,piast:1.3,
  nacken:1.3,vastergotland:.95,stockholm:.65,norrkoping:.95,atle:2.3,
  helsinki:1.3,turunmaa:1.2,pohjanmaa:1.5,wodnik:1.3,p206f:.85}
for(const unit of navalRegister){
  if(yardShips.includes(unit)!==yard)continue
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
  if(yard)assert(bounds.min.y>-18,unit.model+' below expected hull envelope')
  // Drop only small, disconnected fittings. Removing individual triangles
  // from a curved hull opens visible holes along the waterline.
  const geo=mesh.geometry,idx=geo.index.array,p=geo.attributes.position
  const span=componentSpan(geo)
  // On short hulls a metre-wide fitting still carries a visible part of the profile.
  const cutoff=profileLimits[unit.model]??Math.min(1.2,unit.length*.013)
  const large=[],small=[]
  for(let i=0;i<idx.length;i+=3){
    const batch=span(idx[i])>cutoff?large:small
    batch.push(idx[i],idx[i+1],idx[i+2])
  }
  geo.setIndex(large.concat(small))
  const packed=packFleetMesh(mesh)
  if(waveTwo.includes(unit)){
    const pin=JSON.parse(readFileSync(join(process.argv[2],unit.model+'.rig.json'),'utf8'))
    assert.equal(pin.length,4)
    assert(pin.every(Number.isFinite)&&pin[1]>0&&pin[3]>0)
    const top=new Vector3(...pin),pt=new Vector3()
    let gap=Infinity
    for(let i=0;i<p.count;i++){
      pt.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld)
      gap=Math.min(gap,pt.distanceTo(top))
    }
    assert(gap<.35,unit.model+' unattached halyard '+gap)
    packed.pin=pin
  }
  if(yard){
    const trim=[europeanStudies,canadianStudies,northernStudies,frenchSurface].some(group=>group.includes(unit))
    packed.deck=await packDeck(process.argv[2],unit.model,trim ? .4 : 0,
      northernPatrol.includes(unit)||northernSubs.includes(unit)||waveSixSurface.includes(unit)||portugueseStudies.includes(unit)||supportStudies.includes(unit)||coastalSix.includes(unit)||balticDecks.includes(unit)||balticNorth.includes(unit))
  }
  entries[unit.model]={...packed,distant:large.length/3}
}
writeFileSync(yard?'models/yard.json':'models/naval.json',JSON.stringify(entries,null,1)+'\n')
