// BASELINE=f356185 OUT=results/floor-cost node tools/floor-cost217.mjs
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'

const revision=process.env.BASELINE||'f3561857d0a2cc40834538ee355b73ef9a2e9303'
const old=execFileSync('git',['show',revision+':floor-mesh.js'],{encoding:'utf8'})
const ocean=await readFile('ocean.js','utf8')
function section(a,b){
  const i=ocean.indexOf(a),j=ocean.indexOf(b,i)
  assert.ok(i>=0&&j>i)
  return ocean.slice(i,j)
}
const hash=data=>createHash('sha256').update(data).digest('hex')
const contents=`
import * as T from 'three'
import {skyShader} from './atmosphere.js'
import {regionalBed} from './regional-bed.js'
import {floorMesh as current} from './floor-mesh.js'
import {floorMesh as previous} from 'baseline'
${section('const common =','const surface =')}
${section('const uniforms=Object.fromEntries','function environment(')}
window.fixture={T,regionalBed,current,previous,common,uniforms}`
const result=await build({stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',plugins:[
  {name:'baseline',setup(b){
    b.onResolve({filter:/^baseline$/},()=>({path:'baseline',namespace:'previous'}))
    b.onLoad({filter:/.*/,namespace:'previous'},()=>({contents:old,resolveDir:process.cwd()}))
  }}
]})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  const width=640,height=360,warmup=3,samples=10,errors=[]
  const page=await browser.newPage({viewport:{width,height},offline:true})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addScriptTag({content:result.outputFiles[0].text})
  const report=await page.evaluate(({width,height,warmup,samples})=>{
    const {T,regionalBed,current,previous,common,uniforms}=window.fixture
    const renderer=new T.WebGLRenderer({antialias:true})
    renderer.setSize(width,height)
    const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
    const device=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
    const camera=new T.PerspectiveCamera(46,width/height,.25,6000)
    const s={x:0,y:0,depth:85,hazards:[],battle:{relief164:2,index:0}}
    const bed=regionalBed(s),floor=-bed.elevation(0,0),water=s.depth+2.3
    uniforms.water.value=water
    uniforms.t.value=20
    uniforms.lightAxis.value.set(-.8,.6)
    const scenes=[previous,current].map(f=>{
      const scene=new T.Scene(),update=f(scene,uniforms,common)
      return {scene,update}
    })
    function stats(ms){
      const sorted=ms.slice().sort((a,b)=>a-b)
      return {median:+((sorted[4]+sorted[5])/2).toFixed(2),max:sorted.at(-1),ms}
    }
    const rows=[]
    for(const [clearance,pitch] of [[6,52],[32,20],[16,13]]){
      const sink=.23+.77*Math.exp(-(floor-clearance)*.006)
      const twilight=1-T.MathUtils.smoothstep(sink,.40,.98)
      uniforms.sink.value=sink
      uniforms.waterTint.value.set(1-.41*twilight,1-.07*twilight,1+.13*twilight,1.26-1.16*twilight).multiplyScalar(sink)
      camera.position.set(0,water-floor+clearance,0)
      camera.rotation.x=-pitch*Math.PI/180
      for(const {update} of scenes)update(s,camera.position,0,water,bed)
      const pixel=new Uint8Array(4),timings=[[],[]],images=[]
      for(let pass=-warmup;pass<samples;pass++){
        for(const i of pass%2?[1,0]:[0,1]){
          const start=performance.now()
          renderer.render(scenes[i].scene,camera)
          gl.readPixels(width/2,height/2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          const elapsed=performance.now()-start
          if(gl.getError()||gl.isContextLost()||renderer.info.render.calls!==1)throw Error('Invalid floor draw')
          if(pass>=0)timings[i].push(+elapsed.toFixed(2))
          if(pass===-1){
            images[i]=new Uint8Array(width*height*4)
            gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,images[i])
          }
        }
      }
      uniforms.fastWater.value=true
      const economy=scenes.map(({scene})=>{
        renderer.render(scene,camera)
        const pixels=new Uint8Array(width*height*4)
        gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        if(gl.getError()||gl.isContextLost()||renderer.info.render.calls!==1)throw Error('Invalid Economy draw')
        return pixels
      })
      uniforms.fastWater.value=false
      let changedPixels=0,economyChanges=0
      for(let k=0;k<images[0].length;k+=4){
        if([0,1,2].some(c=>Math.abs(images[0][k+c]-images[1][k+c])>=3))changedPixels++
        if([0,1,2,3].some(c=>economy[0][k+c]!==economy[1][k+c]))economyChanges++
      }
      rows.push({clearance,pitch,changedPixels,economyChanges,previous:stats(timings[0]),current:stats(timings[1])})
    }
    return {device,bed:bed.id,floor,width,height,warmup,samples,rows}
  },{width,height,warmup,samples})
  assert.deepEqual(errors,[])
  for(const row of report.rows){
    assert.equal(row.economyChanges,0,'Economy pixels changed at '+row.clearance+' m')
    assert.ok(row.changedPixels>0,'No visible Balanced change at '+row.clearance+' m')
  }
  report.browser=browser.version()
  report.revision=revision
  report.files={previous:hash(old),current:hash(await readFile('floor-mesh.js')),shingle:hash(await readFile('shingle.js'))}
  report.method='Single isolated floor draw with antialiasing and synchronous one-pixel readback. Alternating order after warmup. Real shared noise, underwater tint, GEBCO at Norwegian Sea origin. Camera height in metres off bed, pitch degrees below horizontal. Balanced changes require RGB channel delta ≥3. Economy compares both fastWater renders for any differing RGBA byte per pixel. Milliseconds include host scheduling, software rendering and readback. Excludes grid generation, scene construction and other draws. No game FPS or target GPU measurement.'
  const out=process.env.OUT||'results/floor-cost'
  await mkdir(out,{recursive:true})
  await writeFile(out+'/cost.json',JSON.stringify(report,null,2)+'\n')
  console.log(report.device,report.rows)
}finally{
  await browser.close()
}
