// Measure the detailed 1987 player hull. BASELINE=1 reads the committed 0.129 generator.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {regions,vesselFor} from '../regions.js'

const base=process.env.BASELINE==='1'
const path='docs/evidence/core130/profile'
const source=base?execFileSync('git',['show','e0f291db2a9f2f02147742510ec9979b8f778a22:historical.js'],{encoding:'utf8'}):await readFile('historical.js','utf8')
const {historical}=base?await import('data:text/javascript;base64,'+Buffer.from(source.replace("'three'",JSON.stringify(import.meta.resolve('three')))).toString('base64')):await import('../historical.js')
const unit=vesselFor({region:regions.findIndex(r=>r.year===1987)},'Sable')
const root=historical(unit,1987,true)
assert.equal(root.children.length,1)
const g=root.children[0].geometry
g.computeBoundingBox()
const {position:p}=g.attributes
assert.equal(g.index,null)
assert.ok(p.array.every(Number.isFinite))
const {length:L,beam:B}=unit
const nose=-.5*L, shoulder=-.4*L
assert.equal(g.boundingBox.min.z,nose)
assert.equal(g.boundingBox.max.z,.5*L)
// Only the continuous first skin, before trim and deck details.
const rings=new Map()
let bowTriangles=0
for(let i=0;i<p.count;i+=3){
  if([i,i+1,i+2].some(j=>p.getZ(j)>shoulder+1e-5))break
  bowTriangles++
  for(let j=i;j<i+3;j++){
    const z=p.getZ(j),x=p.getX(j),y=p.getY(j)
    if(!rings.has(z))rings.set(z,new Map())
    rings.get(z).set(Math.atan2(y,x),Math.hypot(x,y))
  }
}
const profile=[...rings].sort(([z],[w])=>z-w).map(([z,row])=>[z,Math.max(...row.values())])
assert.equal(profile[0][0],nose)
assert.equal(profile.at(-1)[0],shoulder)
const angles=[...rings.get(shoulder).keys()].sort((a,b)=>a-b)
const maxAngle=Math.max(...angles.map((a,i)=>(angles[i+1]??angles[0]+Math.PI*2)-a))
const beamSagitta=B/2*(1-Math.cos(maxAngle/2))
// Compare a meridian of the actual skin against its original analytic curve.
// Project onto each chord's perpendicular to avoid exaggerating error near the nose.
function chordDeviation(points,reference){
  let peak=0
  for(let i=1;i<points.length;i++){
    const [a,ra]=points[i-1],[b,rb]=points[i]
    assert.ok(Math.abs(rb-reference(b))<1e-4,'reference curve has changed')
    const cosine=(b-a)/Math.hypot(b-a,rb-ra)
    for(let k=0;k<=4096;k++){
      const t=k/4096
      peak=Math.max(peak,Math.abs(reference(a+t*(b-a))-(ra+t*(rb-ra)))*cosine)
    }
  }
  return 1000*peak
}
const maxSampledBowChordDeviationMm=chordDeviation(profile,z=>B/2*Math.sqrt(Math.max(0,1-((shoulder-z)/(shoulder-nose))**3)))
// Cylinder followed by the aft taper. Only axial rings, excluding the planar stern cap.
const aft=new Map()
for(let i=bowTriangles*3;i<p.count;i+=3){
  if([i,i+1,i+2].every(j=>p.getZ(j)===L/2))break
  for(let j=i;j<i+3;j++){
    const z=p.getZ(j)
    if(z>=.24*L-1e-5)aft.set(z,Math.hypot(p.getX(j),p.getY(j)))
  }
}
const aftProfileMetres=[...aft].sort(([z],[w])=>z-w)
assert.ok(Math.abs(aftProfileMetres[0][0]-.24*L)<1e-5)
assert.equal(aftProfileMetres.at(-1)[0],L/2)
const maxSampledSternChordDeviationMm=chordDeviation(aftProfileMetres,z=>B/2*(1-.89*Math.max(0,(z/L-.24)/.26)**2.4))
const result={generatorSha256:createHash('sha256').update(source).digest('hex'),meshes:root.children.length,triangles:p.count/3,boundsMetres:[g.boundingBox.min.toArray(),g.boundingBox.max.toArray()],bowTriangles,bowSegments:profile.length-1,beamSegments:angles.length,beamSagittaMm:1000*beamSagitta,maxSampledBowChordDeviationMm,maxSampledSternChordDeviationMm,profileMetres:profile,aftProfileMetres}
await mkdir(path,{recursive:true})
await writeFile(path+'/'+(base?'old':'new')+'.json',JSON.stringify(result,null,2)+'\n')
console.log(result)
