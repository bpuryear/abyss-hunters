// node tools/wave2/deck-webgl.mjs results.json (from deck-traffic.mjs)
// Read back real WebGL buffers, including after dropped draws. This forces
// synchronization and deliberately excludes the cost of drawing the hull.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import hulls from '../../models/naval.json' with {type:'json'}
const {frames,rows}=JSON.parse(readFileSync(process.argv[2]))
assert.equal(frames,720)
assert.ok(rows.length)
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {navalModel} from './models/naval.js'
const renderer=new T.WebGLRenderer(),camera=new T.PerspectiveCamera()
renderer.setSize(4,4)
const gl=renderer.getContext(),draw=gl.bufferSubData,init=gl.bufferData
const ext=gl.getExtension('WEBGL_debug_renderer_info')
window.device=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'Unknown renderer'
const buffers=new Map(),scene=new T.Scene()
let bytes,calls,checks
gl.bufferData=function(type,array){
 if(buffers.has(array))buffers.set(array,gl.getParameter(gl.ARRAY_BUFFER_BINDING))
 return init.apply(this,arguments)
}
gl.bufferSubData=function(type,offset,array,start,count){
 if(buffers.has(array)){
   bytes+=(count||array.length)*array.BYTES_PER_ELEMENT
   calls++
 }
 return draw.apply(this,arguments)
}
window.run=(model)=>{
  const root=navalModel({model}),mesh=root.children[0],g=mesh.geometry
  const attrs=[g.attributes.position.array,g.attributes.normal.array]
  for(const a of attrs)buffers.set(a,null)
  scene.add(mesh)
  // Submit one triangle. Three still uploads the whole changed range.
  g.setDrawRange(0,3)
  mesh.frustumCulled=false
  mesh.material=new T.MeshNormalMaterial()
  renderer.render(scene,camera)
  bytes=calls=checks=0
  function check(){
    for(const a of attrs){
      const buf=buffers.get(a)
      if(!buf)throw Error('missing buffer')
      const result=new Uint8Array(a.byteLength),src=new Uint8Array(a.buffer,a.byteOffset,a.byteLength)
      gl.bindBuffer(gl.COPY_READ_BUFFER,buf)
      gl.getBufferSubData(gl.COPY_READ_BUFFER,0,result)
      for(let i=0;i<result.length;i++)if(result[i]!==src[i])throw Error(model+' mismatch '+i)
      checks++
    }
    if(gl.getError()!==gl.NO_ERROR)throw Error('GL error')
  }
  for(let i=1;i<=720;i++){
    root.userData.animateDeck(i/60,8,0,true,0)
    renderer.render(scene,camera)
    if(i%90===0)check()
  }
  const row={model,bytes,calls}
  for(let i=0;i<=50;i++){
    root.userData.animateDeck(i/5,8,0,i%4!==2,Number(i%9===3))
    if(i%5===0){renderer.render(scene,camera);check()}
  }
  buffers.clear()
  g.dispose()
  mesh.material.dispose()
  scene.clear()
  return {...row,checks}
}
`},bundle:true,write:false,minify:true,plugins:[{
 name:'ships',setup(p){p.onLoad({filter:/naval\.json$/},()=>({loader:'json',contents:JSON.stringify(Object.fromEntries(rows.map(({model:m})=>[m,hulls[m]])))}))}
}]})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
 args:process.env.NATIVE==='1'?[]:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({offline:true})
 p.on('pageerror',e=>console.error(e))
 await p.addScriptTag({content:outputFiles[0].text})
 console.error(await p.evaluate(()=>window.device))
 for(const {model,after,newCalls} of rows){
  const row=await p.evaluate(m=>window.run(m),model)
  assert.equal(row.bytes,after)
  assert.equal(row.calls,newCalls)
  console.log(JSON.stringify(row))
 }
}finally{await browser.close()}
