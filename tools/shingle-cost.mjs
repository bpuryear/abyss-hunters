// Run node tools/shingle-cost.mjs after node tools/shingle-play.mjs.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'

const dir=process.env.DIR||'results/shingle/after'
const input=JSON.parse(await readFile(dir+'/report.json','utf8'))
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
${section('const uniforms=Object.fromEntries','function environment(')}
window.api={T,regionalBed,floorMesh,shingleBed,common,uniforms}`
const {outputFiles:[bundle]}=await build({stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,format:'iife'})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  const width=640,height=360,warmup=3,samples=12,errors=[]
  const p=await browser.newPage({viewport:{width,height},offline:true})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.addScriptTag({content:bundle.text})
  const report=await p.evaluate(({width,height,warmup,samples,fixture,views})=>{
    const {T,regionalBed,floorMesh,shingleBed,common,uniforms}=window.api
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,width/height,.25,6000)
    const renderer=new T.WebGLRenderer({antialias:true})
    renderer.setSize(width,height)
    const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
    const device=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
    const s={...fixture.pose,hazards:[],battle:{relief164:2,index:0}}
    const bed=regionalBed(s),water=s.depth+2.3
    if(bed.id!==fixture.bed||s.heading!==0)throw Error('Unexpected fixture')
    const floor=floorMesh(scene,uniforms,common),update=shingleBed(uniforms,common)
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
      // Keep the floor as a depth mask. Compare identical transforms
      // and burial with and without dropping the hidden triangles.
      patch.material.colorWrite=false
      patch.material.fragmentShader='void main(){gl_FragColor=vec4(0.);}'
      camera.lookAt(0,3,-6)
      update(patch,bed,camera,false)
      const pixel=new Uint8Array(4)
      const matrix=new T.Matrix4()
      function draw(full,reverse=false){
        uniforms.lightAxis.value.set(reverse ? .8 : -.8,reverse?-.6:.6)
        update(patch,bed,camera,false)
        const meshes=patch.children
        if(full){
          for(const i of [0,2]){
            const a=meshes[i],b=meshes[i+1]
            if(a.count+b.count>a.instanceMatrix.count)throw Error('Fixture too dense')
            for(let j=0;j<b.count;j++){
              b.getMatrixAt(j,matrix)
              a.setMatrixAt(a.count++,matrix)
            }
            a.instanceMatrix.clearUpdateRanges()
            a.instanceMatrix.needsUpdate=true
            a.visible=a.count>0
            b.visible=false
          }
        }
        const start=performance.now()
        renderer.render(scene,camera)
        gl.readPixels(width/2,height/2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        const elapsed=performance.now()-start
        if(gl.getError()||gl.isContextLost())throw Error(name+' invalid draw')
        const {calls,triangles}=renderer.info.render
        return {ms:+elapsed.toFixed(3),calls:calls-1,triangles:triangles-patch.geometry.index.count/3}
      }
      function capture(full,reverse){
        draw(full,reverse)
        const a=new Uint8Array(width*height*4)
        gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,a)
        return a
      }
      function changes(a,b){
        let count=0
        for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])count++
        return count
      }
      const base=capture(true)
      const changed=changes(base,capture(false))
      const relit=changes(base,capture(true,true))
      const timings=[[],[]]
      for(let i=-warmup;i<samples;i++)for(const j of i%2?[1,0]:[0,1]){
        const result=draw(j===0)
        if(i>=0)timings[j].push(result)
      }
      const [full,lod]=timings.map(rows=>{
        const ms=rows.map(r=>r.ms),sorted=ms.slice().sort((a,b)=>a-b)
        const {calls,triangles}=rows[0]
        return {calls,triangles,median:+((sorted[samples/2-1]+sorted[samples/2])/2).toFixed(3),max:sorted.at(-1),ms}
      })
      rows.push({name,changed,relit,full,lod})
    }
    return {device,bed:bed.id,width,height,warmup,samples,rows}
  },{width,height,warmup,samples,fixture:input.fixture,views:input.frames.filter(f=>f.t===0&&f.name!=='paused')})
  assert.deepEqual(errors,[])
  assert.equal(report.rows.length,3)
  report.browser=browser.version()
  report.bundle=createHash('sha256').update(bundle.contents).digest('hex')
  report.method='Norwegian shelf camera positions. Geometry only with the floor as a depth mask. Counts exclude the floor. Alternating full vs LOD with identical burial. Wall times include render, mask and synchronous one-pixel readback, excluding scatter, update, compilation and assembly. Changed counts RGB pixels differing between tiers. Relit counts RGB pixels changed on reversing the underwater light direction.'
  await writeFile(dir+'/draw.json',JSON.stringify(report,null,2)+'\n')
  console.log(report.rows)
  for(const r of report.rows){
    assert.equal(r.changed,0)
    assert.ok(r.relit>0&&r.lod.triangles<r.full.triangles)
  }
}finally{
  await browser.close()
}
