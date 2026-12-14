// From repo root: OUT=results/gallery41 node tools/group-review40.mjs
import {createRequire} from 'node:module'
import {mkdirSync, writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
const require=createRequire(resolve('package.json'))
const {chromium}=require('playwright-core')
const {buildSync}=require('esbuild')
const out=resolve(process.env.OUT||'results/gallery41')
const source=resolve(process.env.MODELS||'group-models.js')
const kinds=(process.env.KINDS||'liner,bergen,tug').split(',')
mkdirSync(out,{recursive:true})
const bundle=buildSync({stdin:{contents:`import * as T from 'three'
import {groupModel} from ${JSON.stringify(source)}
window.gallery={T,groupModel}`,resolveDir:process.cwd()},nodePaths:[resolve('node_modules')],bundle:true,write:false,format:'iife'}).outputFiles[0].text
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 await page.addScriptTag({content:bundle})
 const {files,stats}=await page.evaluate((kinds)=>{
  const {T,groupModel}=window.gallery
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(1280,720)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,16/9,.25,6000)
  // Lens, world units, fog, rim, sun and hemisphere match ocean.js in daylight.
  scene.fog=new T.FogExp2(0xc1c8cd,.00072)
  const sun=new T.DirectionalLight(0xffdfb3,3),rim=new T.DirectionalLight(0x9ee8ff,1.05)
  sun.position.set(-8,10,-5)
  rim.position.set(5,3,7)
  scene.add(sun,rim,new T.HemisphereLight(0xbcfaff,0x123248,2.5))
  // Flat datum cuts off underwater geometry consistently, with neutral sky and water.
  const sky=new T.Mesh(new T.SphereGeometry(4200,48,32),new T.ShaderMaterial({
   side:T.BackSide,vertexShader:'varying float h;void main(){h=position.y/4200.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(.82,.83,.82), vec3(.28,.49,.68),smoothstep(.0,.68,h)),1.);}'
  }))
  const sea=new T.Mesh(new T.PlaneGeometry(6200,6200),new T.MeshStandardMaterial({color:0x305261,roughness:.7}))
  sea.rotation.x=-Math.PI/2
  scene.add(sky,sea)
  const files={},stats=[]
  const sheet=document.createElement('canvas')
  sheet.width=1200;sheet.height=390*kinds.length
  const c=sheet.getContext('2d')
  c.fillStyle='#161d20';c.fillRect(0,0,sheet.width,sheet.height)
  c.font='16px monospace';c.fillStyle='#d5ddd7'
  for(const [i,kind] of kinds.entries()){
   const model=groupModel(kind)
   if(!model?.isObject3D)throw Error('Expected Object3D for '+kind)
   scene.add(model)
   const bounds=new T.Box3().setFromObject(model,true)
   const dim=bounds.getSize(new T.Vector3())
   if(!Number.isFinite(dim.z)||!dim.z)throw Error('Empty model: '+kind)
   const y=390*i
   const distance=Math.max(dim.z*.85,bounds.max.y*2.3)
   for(const [name,az,el,r] of [['beam',-90,4,156.45],['quarter',-140,19,distance]]){
    camera.position.setFromSphericalCoords(r,Math.PI/2-el*Math.PI/180,az*Math.PI/180)
    camera.position.y+=3
    camera.lookAt(0,name==='beam'?3:bounds.max.y*.36,0)
    renderer.render(scene,camera)
    files[kind+'-'+name]=renderer.domElement.toDataURL()
    const x=name==='beam'?10:511
    c.drawImage(renderer.domElement,x,y+42,490,276)
    c.fillText(kind+' / '+name+' / '+r.toFixed(1)+' m',x,y+28)
    if(name==='beam'){
     const thumb=document.createElement('canvas')
     thumb.width=200;thumb.height=113
     const g=thumb.getContext('2d')
     g.imageSmoothingQuality='high';g.drawImage(renderer.domElement,0,0,200,113)
     files[kind+'-thumb']=thumb.toDataURL()
     c.drawImage(thumb,1000,y+110)
     c.fillText('200 px / beam',1010,y+98)
     stats.push({kind,size:dim.toArray().map(v=>+v.toFixed(2)),minY:bounds.min.y,maxY:bounds.max.y,calls:renderer.info.render.calls-2,triangles:renderer.info.render.triangles-sky.geometry.index.count/3-2})
    }
   }
   c.fillText('Beam × height × length     '+dim.toArray().map(v=>v.toFixed(1)).join(' × ')+' m',10,y+349)
   scene.remove(model)
  }
  files.sheet=sheet.toDataURL()
  renderer.dispose()
  return {files,stats}
 },kinds)
 if(errors.length)throw Error(errors.join('\n'))
 for(const [file,data] of Object.entries(files))writeFileSync(join(out,file+'.png'),Buffer.from(data.split(',')[1],'base64'))
 console.log(stats,join(out,'sheet.png'))
}finally{await browser.close()}
