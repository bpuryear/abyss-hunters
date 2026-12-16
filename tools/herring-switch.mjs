// In isolation, render both patrol meshes at the same 16 px transition.
// Each 32 px tile pairs a heading and a phase of the tail beat.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const probe=`
import * as T from 'three'
import {shoal} from './models/shoal.js'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1.6,.25,6000)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
const gl=renderer.getContext()
renderer.setSize(512,256)
camera.setViewOffset(1440,900,464,322,512,256)
const update=shoal(scene)
const [far,near]=scene.children
function draw(mesh){
  near.visible=near===mesh
  far.visible=far===mesh
  mesh.count=0
  const pitch=.306/16
  for(let y=0;y<8;y++)for(let x=0;x<16;x++){
    const phase=y*Math.PI/4
    const mat=new T.Matrix4().makeRotationY(x*Math.PI/8)
    mat.setPosition((32*x-240+.11*y)*pitch,(32*y-112+.06*x)*pitch,-pitch*450/Math.tan(23*Math.PI/180))
    mesh.setMatrixAt(mesh.count,mat)
    mesh.setColorAt(mesh.count++,new T.Color(phase,1,0))
  }
  renderer.render(scene,camera)
  const rgba=new Uint8Array(512*256*4)
  gl.readPixels(0,0,512,256,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
  if(gl.getError())throw Error('WebGL error')
  return rgba
}
const a=draw(near),b=draw(far)
const result={poses:128,msaa:gl.getParameter(gl.SAMPLES),nearPixels:0,farPixels:0,shared:0,union:0,nearRGB:0,farRGB:0,deltaRGB:0}
const tile=new Float32Array(128),aRGB=new Float32Array(128),bRGB=new Float32Array(128)
for(let i=0;i<a.length;i+=4){
  const u=a[i+3]/255,v=b[i+3]/255
  result.nearPixels+=u
  result.farPixels+=v
  result.shared+=Math.min(u,v)
  result.union+=Math.max(u,v)
  const cell=Math.floor((i/4)%512/32)+16*Math.floor(i/(512*4*32))
  tile[cell]+=v
  for(let k=i;k<i+3;k++){
    aRGB[cell]+=a[k]
    bRGB[cell]+=b[k]
    result.nearRGB+=a[k]
    result.farRGB+=b[k]
    result.deltaRGB+=Math.abs(a[k]-b[k])
  }
}
const ratios=bRGB.map((v,i)=>v/aRGB[i])
result.poseRGBRange=[Math.min(...ratios),Math.max(...ratios)]
result.smallestProxyPixels=Math.min(...tile)
result.coverageIoU=result.shared/result.union
result.areaRatio=result.farPixels/result.nearPixels
result.rgbRatio=result.farRGB/result.nearRGB
result.relativeDifference=result.deltaRGB/result.nearRGB
// Both meshes have allocated buffers. Measure the next real shoal update.
camera.clearViewOffset()
camera.position.set(85,10,-58)
camera.lookAt(0,0,0)
update(0,0,0,65,camera,0,{elevation:()=>-200},[],1)
result.instances=[far.count,near.count]
let bytes=0
const upload=gl.bufferSubData.bind(gl)
gl.bufferSubData=(target,offset,data,start,count)=>{
  bytes+=(count??data.length)*data.BYTES_PER_ELEMENT
  upload(target,offset,data,start,count)
}
renderer.render(scene,camera)
result.uploadBytes=bytes
window.result=result
`
const bundle=await build({stdin:{contents:probe,resolveDir:process.cwd()},bundle:true,write:false})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const result=await page.evaluate(()=>window.result)
  assert.deepEqual(errors,[])
  const out=process.env.OUT||'results/shoal'
  await mkdir(out,{recursive:true})
  console.log(result)
  await writeFile(out+'/switch.json',JSON.stringify(result,null,2)+'\n')
  assert.ok(result.instances.every(n=>n>0))
  assert.equal(result.uploadBytes,76*(result.instances[0]+result.instances[1]))
  assert.ok(result.smallestProxyPixels>0)
  assert.ok(result.coverageIoU>.8)
  assert.ok(Math.abs(1-result.areaRatio)<.1)
  assert.ok(Math.abs(1-result.rgbRatio)<.1)
}finally{await browser.close()}
