import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFile} from 'node:fs/promises'
const require=createRequire(resolve('package.json'))
const {chromium}=require('playwright-core')
const {buildSync}=require('esbuild')
const contents=(await readFile('ocean.js','utf8'))+'\nexport {vessel,escort,T,outpost}'
const js=buildSync({stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',globalName:'gallery'}).outputFiles[0].text
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:800,height:320}})
 p.on('pageerror',console.log)
 await p.setContent('<style>body{margin:0}</style><canvas></canvas>')
 await p.addScriptTag({content:js})
 await p.evaluate(()=>{
    const {vessel,escort,T,outpost}=gallery
    const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true})
    renderer.setSize(800,320)
    window.show=name=>{
      const model=name==='escort'?escort():name.startsWith('site')?outpost(+name.slice(4)):vessel(name==='sable'?false:name)
      const scene=new T.Scene()
      scene.background=new T.Color(0x4c636a)
      const key=new T.DirectionalLight(0xffefdd,2.7)
      key.position.set(-1,1,-.35)
      scene.add(model,key,new T.HemisphereLight(0xe3efff,0x927267,1.4))
      const bounds=new T.Box3().setFromObject(model)
      model.position.sub(bounds.getCenter(new T.Vector3()))
      const size=bounds.getSize(new T.Vector3()),span=Math.max(size.z*1.14,size.y*3.1,size.x*1.25)
      const camera=new T.OrthographicCamera(-span/2,span/2,span/5,-span/5,.1,span*8)
      camera.position.set(-span*2,span*(name.startsWith('site')?.8:.05),name.startsWith('site')?-span:0)
      camera.lookAt(0,0,0)
      renderer.render(scene,camera)
    }
 })
 for(const name of ['sable','gannet','cargo','ferry','tug','escort','site1943','site1944','site1987','site1917']){
  await p.evaluate(name=>window.show(name),name)
  await p.screenshot({path:'results/gallery38/'+name+'.png'})
  console.log(name)
 }
}finally{await b.close()}
