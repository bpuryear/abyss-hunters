// Run node tools/kelp-render-cost219.mjs after node tools/kelp219.mjs.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'

const dir=process.env.DIR||'docs/evidence/core219'
// REDUCED=1 measures all visible plants with the Adaptive strip geometry.
const reduced=process.env.REDUCED==='1'
const input=JSON.parse(await readFile(dir+'/play/report.json','utf8'))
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
import {kelpSites} from './kelp.js'
import {kelpBed} from './models/kelp-bed.js'
${section('const common =','const surface =')}
${section('const uniforms=Object.fromEntries','function environment(')}
window.api={T,regionalBed,floorMesh,kelpSites,kelpBed,common,uniforms}`
const {outputFiles:[bundle]}=await build({stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,format:'iife'})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  const width=640,height=360,warmup=3,samples=12,errors=[]
  const p=await browser.newPage({viewport:{width,height},offline:true})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.addScriptTag({content:bundle.text})
  const report=await p.evaluate(({width,height,warmup,samples,fixture,views,reduced})=>{
    const {T,regionalBed,floorMesh,kelpSites,kelpBed,common,uniforms}=window.api
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,width/height,.25,6000)
    const renderer=new T.WebGLRenderer({antialias:true})
    renderer.setSize(width,height)
    const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
    const device=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
    const s={...fixture.pose,hazards:[],battle:{relief164:2,index:0}}
    const bed=regionalBed(s),water=s.depth+2.3
    if(bed.id!==fixture.bed||s.heading!==0)throw Error('Unexpected fixture')
    const floor=floorMesh(scene,uniforms,common),update=kelpBed(uniforms,common)
    uniforms.water.value=water
    uniforms.lightAxis.value.set(-.8,.6)
    uniforms.shaftOrigin.value.set(.6*s.x-.8*s.y,-.83*(.8*s.x+.6*s.y))
    const rows=[]
    for(const {name,x,y,depth} of views){
      const sink=.23+.77*Math.exp(-depth*.006)
      const twilight=1-T.MathUtils.smoothstep(sink,.40,.98)
      uniforms.sink.value=sink
      uniforms.waterTint.value.set(1-.41*twilight,1-.07*twilight,1+.13*twilight,1.26-1.16*twilight).multiplyScalar(sink)
      camera.position.set(x-s.x,water-depth,s.y-y)
      const patch=floor(s,camera.position,0,water,bed)
      patch.layers.set(1) // Hide only the floor geometry, retain transforms for its children.
      camera.lookAt(0,3,-6)
      const anchor=patch.material.uniforms.anchor.value
      const sites=kelpSites(bed,anchor.x,-anchor.y)
      const withinRange=sites.filter(a=>Math.hypot(a.x-x,a.z+y,a.y+depth)<=84).length
      const pixel=new Uint8Array(4)
      function tier(mesh){
        const geometry=mesh.geometry
        const triangles=(geometry.index??geometry.attributes.position).count/3
        return {instances:mesh.count,triangles:triangles*mesh.count}
      }
      function draw(seconds,hidden){
        const start=performance.now()
        update(patch,bed,camera,seconds,hidden,reduced)
        renderer.render(scene,camera)
        gl.readPixels(width/2,height/2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        const elapsed=performance.now()-start
        const meshes=patch.children.filter(m=>m.isInstancedMesh)
        const expected=meshes.filter(m=>m.visible).length
        if(meshes.length!==2||meshes[0].material!==meshes[1].material||
          meshes.some(m=>m.visible!==(m.count>0))||(hidden&&expected)||
          gl.isContextLost()||gl.getError()||renderer.info.render.calls!==expected)throw Error(name+' invalid draw')
        return +elapsed.toFixed(3)
      }
      function capture(t){
        draw(t,false)
        const a=new Uint8Array(width*height*4)
        gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,a)
        return a
      }
      function changes(a,b){
        let count=0
        for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])count++
        return count
      }
      const base=capture(0)
      const loop={pause:changes(base,capture(0)),moving:changes(base,capture(1.25)),return:changes(base,capture(5))}
      const [near,distant]=patch.children.filter(m=>m.isInstancedMesh).map(tier)
      const submitted=near.instances+distant.instances
      const {calls,triangles}=renderer.info.render
      if(triangles!==near.triangles+distant.triangles)throw Error(name+' triangle mismatch')
      const timings=[[],[]]
      for(let i=-warmup;i<samples;i++)for(const j of i%2?[1,0]:[0,1]){
        const elapsed=draw((i+warmup)/60,j===0)
        if(i>=0)timings[j].push(elapsed)
      }
      const [hidden,kelp]=timings.map(ms=>{
        const sorted=ms.slice().sort((a,b)=>a-b)
        return {median:(sorted[samples/2-1]+sorted[samples/2])/2,max:sorted.at(-1),ms}
      })
      rows.push({name,sites:sites.length,beyond84m:sites.length-withinRange,frustumCulled:withinRange-submitted,
        calls,submitted,triangles,tiers:{near,distant},loop,hidden,kelp})
    }
    return {device,bed:bed.id,width,height,warmup,samples,rows}
  },{width,height,warmup,samples,reduced,fixture:input.fixture,views:input.frames.filter(f=>f.t===0)})
  assert.deepEqual(errors,[])
  assert.equal(report.rows.length,3)
  for(const r of report.rows){
    assert.equal(r.loop.pause,0)
    assert.equal(r.loop.return,0)
    assert.ok(r.loop.moving>0&&r.triangles>0&&r.frustumCulled>=0)
  }
  if(reduced){
    report.reduced=true
    for(const row of report.rows){
      assert.equal(row.calls,1)
      assert.equal(row.tiers.near.instances,0)
      assert.equal(row.triangles,row.submitted*210)
    }
  }
  report.browser=browser.version()
  report.bundle=createHash('sha256').update(bundle.contents).digest('hex')
  report.method='Recorded Norway eye positions from play/report.json, fixed aim and water lighting. Camera layer excludes floor surface and all other models. Visible instanced draws vs hidden, alternating order at 60 Hz virtual time. Wall ms include update, renderer, clear, synchronous one-pixel readback and scheduling. Loop counts changed RGB pixels between 0 and 0, 1.25, 5 s with only swell time changing. Excludes cold start, root shadow setup, grid moves, terrain occlusion and GPU FPS.'
  await writeFile(dir+(reduced?'/reduced.json':'/draw.json'),JSON.stringify(report,null,2)+'\n')
  console.log(report.rows)
}finally{
  await browser.close()
}
