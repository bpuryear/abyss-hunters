import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {writeFile,readFile,mkdir,stat} from 'node:fs/promises'
import {navalRegister} from '../../naval-register.js'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const dir=process.env.FLEET_MODELS||'../atlantic12/models'
await mkdir('thumbs',{recursive:true})
const code=`
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const canvas=document.createElement('canvas')
const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
r.setSize(520,208)
const scene=new T.Scene()
scene.add(new T.HemisphereLight(0xf6fcff,0x829baa,1.60))
for(const [v,color,power] of [[[5,7,-4],0xffe2bb,2.35],[[-3,3,4],0xcce9ff,2.05],[[1,-2,-1],0xa2c3db,.5]]){
 const light=new T.DirectionalLight(color,power)
 light.position.set(...v)
 scene.add(light)
}
const loader=new GLTFLoader()
window.shot=async(input)=>{
 const {scene:m}=await loader.parseAsync(Uint8Array.from(atob(input),c=>c.charCodeAt(0)).buffer,'')
 scene.add(m)
 const c=new T.OrthographicCamera(-1,1,1,-1,.1,5000)
 const bb=new T.Box3().setFromObject(m)
 const center=bb.getCenter(new T.Vector3())
 c.position.copy(center).add(new T.Vector3(900,310,-310))
 c.lookAt(center)
 c.updateMatrixWorld()
 const bounds=new T.Box3()
 const v=new T.Vector3()
 m.traverseVisible(obj=>{
   if(!obj.isMesh)return
   const a=obj.geometry.attributes.position
   for(let i=0;i<a.count;i++)bounds.expandByPoint(v.fromBufferAttribute(a,i).applyMatrix4(obj.matrixWorld).applyMatrix4(c.matrixWorldInverse))
 })
 const size=bounds.getSize(new T.Vector3()),p=bounds.getCenter(new T.Vector3())
 const w=Math.max(size.x,size.y*520/208)*.54,h=w*208/520
 c.left=p.x-w;c.right=p.x+w;c.top=p.y+h;c.bottom=p.y-h;c.updateProjectionMatrix()
 r.render(scene,c)
 const data=canvas.toDataURL('image/webp',.96)
 scene.remove(m)
 m.traverse(obj=>{if(obj.isMesh){obj.geometry.dispose();obj.material.dispose()}})
 return data
}`
const js=(await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false})).outputFiles[0].text
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({offline:true})
 await p.addScriptTag({content:js})
 for(const {model} of navalRegister){
   const dest='thumbs/'+model+'.webp'
   const file=model+'.glb'
   const source=dir+'/animated/'+file
   const thumb=await stat(dest).catch(()=>null)
   if(thumb&&thumb.mtimeMs>=(await stat(source)).mtimeMs)continue
   const src=await readFile(source,'base64')
   const img=await p.evaluate(s=>window.shot(s),src)
   if(!img.startsWith('data:image/webp'))throw Error('wrong format')
   await writeFile(dest,Buffer.from(img.split(',')[1],'base64'))
   console.log(file,img.length)
 }
} finally {await b.close()}
