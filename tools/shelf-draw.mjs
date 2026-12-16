// OUT=results/shelf-draw node tools/shelf-draw.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'

const out=process.env.OUT||'results/shelf-draw'
const source='docs/evidence/holdfast/orbit-after.json'
const {fixture,frames}=JSON.parse(await readFile(source,'utf8'))
const width=640,height=400,warmup=3,samples=Number(process.env.SAMPLES||12)
assert.ok(Number.isSafeInteger(samples)&&samples>0)
assert.deepEqual(frames.map(f=>f.name),['canopy','fronds','roots'])
const ocean=await readFile('ocean.js','utf8')
function section(a,b){
  const i=ocean.indexOf(a),j=ocean.indexOf(b,i)
  assert.ok(i>=0&&j>i)
  return ocean.slice(i,j)
}
const contents=`
import * as T from 'three'
import {skyShader} from './atmosphere.js'
import {regionalBed} from './regional-bed.js'
import {floorMesh} from './floor-mesh.js'
import {shingleBed} from './models/shingle-bed.js'
${section('const common =','const surface =')}
${section('const uniforms=Object.fromEntries','function environment(').split('const breaker=bowFoam')[0]}
window.api={T,regionalBed,floorMesh,shingleBed,common,uniforms}`
const {outputFiles:[bundle]}=await build({stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,format:'iife'})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width,height},offline:true}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addScriptTag({content:bundle.text})
  const report=await page.evaluate(({width,height,warmup,samples,fixture,frames})=>{
    const {T,regionalBed,floorMesh,shingleBed,common,uniforms}=window.api
    const camera=new T.PerspectiveCamera(46,width/height,.25,6000)
    const renderer=new T.WebGLRenderer({antialias:true})
    renderer.setSize(width,height)
    const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
    const device=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
    const s={...fixture.pose,hazards:[],battle:{relief164:2,index:0}}
    const bed=regionalBed(s),water=s.depth+2.3
    if(bed.id!==fixture.bed||s.heading!==0)throw Error('Unexpected fixture')
    uniforms.water.value=water
    uniforms.lightAxis.value.set(-.8,.6)
    uniforms.shaftOrigin.value.set(.6*s.x-.8*s.y,-.83*(.8*s.x+.6*s.y))
    uniforms.viewportH.value=height
    uniforms.regionalSea.value=uniforms.wetEye.value=true
    // Independent patches keep geometry updates and buffer uploads out of timed draws.
    const modes=['fast','adaptive','full'].map(mode=>{
      const scene=new T.Scene(),reduced=mode==='adaptive'
      const u={...uniforms,fastWater:{value:mode!=='full'},adaptiveShelf:{value:reduced}}
      const floor=floorMesh(scene,u,common)
      const gravel=mode==='fast'?null:shingleBed(u,common)
      return {mode,scene,floor,gravel,reduced}
    })
    const rows=[],pixel=new Uint8Array(4)
    for(const {name,x,y,depth,t} of frames){
      uniforms.t.value=t
      const sink=.23+.77*Math.exp(-depth*.006)
      const twilight=1-T.MathUtils.smoothstep(sink,.40,.98)
      uniforms.sink.value=sink
      uniforms.waterTint.value.set(1-.41*twilight,1-.07*twilight,1+.13*twilight,1.26-1.16*twilight).multiplyScalar(sink)
      camera.position.set(x-s.x,water-depth,s.y-y)
      camera.lookAt(0,3,-6)
      const row={name}
      for(const {mode,floor,gravel,reduced} of modes){
        const patch=floor(s,camera.position,0,water,bed)
        if(!patch||Math.abs(water-camera.position.y-depth)>1e-6)throw Error(name+' changed eye')
        gravel?.(patch,bed,camera,reduced)
        const instances=patch.children.reduce((n,m)=>n+(m.visible?m.count:0),0)
        row[mode]={instances,ms:[]}
      }
      // Rotate the first draw so every tier occupies each slot equally over 12 passes.
      for(let pass=0;pass<warmup+samples;pass++)for(let j=0;j<modes.length;j++){
        const {mode,scene}=modes[(j+pass)%modes.length],r=row[mode]
        const start=performance.now()
        renderer.render(scene,camera)
        gl.readPixels(width/2,height/2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        const elapsed=performance.now()-start
        const {calls,triangles}=renderer.info.render
        if(gl.getError()||gl.isContextLost()||!calls)throw Error(name+' invalid '+mode+' draw')
        if(!pass)Object.assign(r,{calls,triangles})
        if(r.calls!==calls||r.triangles!==triangles)throw Error(name+' unstable '+mode+' counts')
        if(pass>=warmup)r.ms.push(+elapsed.toFixed(3))
      }
      for(const {mode} of modes){
        const r=row[mode],sorted=r.ms.slice().sort((a,b)=>a-b)
        r.median=+((sorted[Math.floor((samples-1)/2)]+sorted[Math.floor(samples/2)])/2).toFixed(3)
        r.max=sorted.at(-1)
      }
      rows.push(row)
    }
    return {device,bed:bed.id,width,height,warmup,samples,rows}
  },{width,height,warmup,samples,fixture,frames})
  assert.deepEqual(errors,[])
  for(const {fast,adaptive,full} of report.rows){
    assert.equal(fast.calls,1)
    assert.ok(fast.triangles<adaptive.triangles&&adaptive.triangles<full.triangles)
  }
  report.browser=browser.version()
  report.bundle=createHash('sha256').update(bundle.contents).digest('hex')
  report.source=source
  report.method='Antialiased Norwegian shelf floor and gravel only, excluding kelp. Fast uses fastWater without stones. Adaptive uses fastWater with adaptiveShelf and reduced gravel. Full uses the detailed floor and gravel. Counts include the floor. Rotating draw order, one synchronous pixel readback per draw. Wall milliseconds include host scheduling and readback, excluding grid and scatter updates. Isolated software draw times do not measure game FPS or target hardware.'
  await mkdir(out,{recursive:true})
  await writeFile(out+'/draw.json',JSON.stringify(report,null,2)+'\n')
  console.log(report.device,report.rows)
}finally{
  await browser.close()
}
