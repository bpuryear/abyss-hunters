const polar=process.argv.includes('--ice'),coast=polar||process.argv.includes('--strait')
// Re-run on decoded deliveries, including parts hidden below the surface.
import {readFileSync as read,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3,Box3} from 'three'
const root='results/'+(polar?'ice':coast?'strait':'industry')+'/',report=[]
for(const item of JSON.parse(read(root+'manifest.json'))){
 const {id,sha256}=item,file=read('results/'+(item.series??'industry')+'/'+id+'.glb')
 assert.equal(sha256,createHash('sha256').update(file).digest('hex'))
 const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(file).buffer,'')
 scene.updateMatrixWorld()
 const bounds=new Box3().setFromObject(scene,true)
 assert.ok(bounds.min.y<0&&bounds.max.y>0)
 let triangles=0,vertices=0,parts=0,smallest=Infinity
 const a=new Vector3(),b=new Vector3(),c=new Vector3()
 scene.traverse(m=>{
   if(!m.isMesh)return
   parts++
   const g=m.geometry.clone().applyMatrix4(m.matrixWorld)
   const {position:p,color,normal,uv}=g.attributes
   assert.ok(g.index&&uv&&normal&&color,m.name)
   vertices+=p.count
   for(const attr of [p,normal,uv,color]){
     assert.equal(attr.count,p.count)
     assert.ok(attr.array.every(Number.isFinite))
   }
   for(let i=0;i<p.count;i++)assert.ok(Math.abs(a.fromBufferAttribute(normal,i).length()-1)<.001)
   const arr=g.index.array
   assert.ok(arr.every(k=>k<p.count))
   for(let i=0;i<arr.length;i+=3){
     a.fromBufferAttribute(p,arr[i])
     b.fromBufferAttribute(p,arr[i+1]).sub(a)
     c.fromBufferAttribute(p,arr[i+2]).sub(a)
     smallest=Math.min(smallest,b.cross(c).length()/2)
     triangles++
   }
 })
 assert.equal(parts,item.parts)
 assert.equal(triangles,item.tris)
 assert.ok(smallest>1e-12,id+' collapsed faces')
 const clips=[]
 for(const clip of animations){
   assert.ok(clip.validate())
   let maxStep=0,maxSeam=0
   for(const channel of clip.tracks){
     const n=channel.getValueSize(),v=channel.values
     assert.ok(v.every(Number.isFinite))
     for(let i=n;i<v.length;i++)maxStep=Math.max(maxStep,Math.abs(v[i]-v[i%n]))
     // Opposite signs on quaternion endpoints encode the same orientation.
     const flip=channel.name.endsWith('.quaternion')&&v.slice(0,n).reduce((s,x,j)=>s+x*v[v.length-n+j],0)<0
     for(let j=0;j<n;j++)maxSeam=Math.max(maxSeam,Math.abs(v[j]-(flip?-1:1)*v[v.length-n+j]))
   }
   clips.push({name:clip.name,seconds:clip.duration,channels:clip.tracks.length,maxStep,maxSeam})
   assert.ok(maxStep>.001)
   assert.ok(maxSeam<1e-5,id+" animation seam")
 }
 assert.equal(clips.length,['heimdal','floe','berg'].includes(id)?0:1)
 report.push({id,bounds,triangles,vertices,parts,smallest,clips})
 console.log(id,triangles,clips)
}
writeFileSync(root+'checks.json',JSON.stringify(report,null,2)+'\n')
