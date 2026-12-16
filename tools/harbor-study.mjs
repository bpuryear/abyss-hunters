// OUT=/tmp/frames node tools/harbor-study.mjs /tmp/atlas
import {chromium} from 'playwright-core'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const assets=resolve(process.argv[2]||'/tmp/fleet-assets')
const frames=Number(process.env.FRAMES||144),dir=process.env.OUT
assert.ok(dir&&Number.isInteger(frames)&&frames>0,'Set OUT and a positive frame count')
mkdirSync(dir,{recursive:true})
const data=Object.fromEntries(['Haldor','Kestrel'].map(id=>[id,readFileSync(join(assets,id+'.glb')).toString('base64')]))
const src=`
import {harbor} from './harbor.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
window.start=async data=>{
 const loader=new GLTFLoader()
 const items=await Promise.all(Object.entries(data).map(async ([id,raw])=>{
   const {scene:model}=await loader.parseAsync(Uint8Array.from(atob(raw),c=>c.charCodeAt(0)).buffer,'')
   return {id,model}
 }))
 const renderer=new T.WebGLRenderer({antialias:true})
 const w=1152,h=648
 renderer.setSize(w,h,false)
 const s=harbor(renderer,items)
 window.frame=t=>{
   s.draw(t,w,h)
   if(renderer.getContext().getError())throw Error('WebGL error')
   return renderer.domElement.toDataURL('image/jpeg',.95)
 }
}`
const script=(await build({stdin:{contents:src,resolveDir:fileURLToPath(new URL('.',import.meta.url))},bundle:true,write:false})).outputFiles[0].text
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addScriptTag({content:script})
 await p.evaluate(v=>window.start(v),data)
 for(let i=0;i<frames;i++){
  const bytes=await p.evaluate(t=>window.frame(t),i/24)
  writeFileSync(dir+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(bytes.split(',')[1],'base64'))
  if(i%24===0)console.log('Captured frame',i)
  assert.deepEqual(errors,[])
 }
}finally{await b.close()}
