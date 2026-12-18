// node tools/flight-cost.mjs > perf.json  (CHROME may override /usr/bin/chromium)
// Ship-only microbenchmark. High and Economy use the same raster size and
// change only model detail. A blocking readback includes SwiftShader work.
import {execFileSync} from 'node:child_process'
import {relative} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

const dir=fileURLToPath(new URL('..',import.meta.url))
const baseline='95ef07f6'
const native=process.env.NATIVE==='1'
const settings={native,width:384,height:216,warmup:12,samples:60,poseBatch:32}
async function bundle(old){
  const {outputFiles}=await build({
    bundle:true,write:false,format:'iife',minify:true,
    stdin:{resolveDir:dir,contents:`
      import * as T from 'three'
      import {historical} from './historical.js'
      import {later} from './fleet-late.js'
      window.fixture={T,make:()=>historical(later[0][5],1987)}
    `},
    plugins:old?[{name:'original-deck',setup(builder){
      builder.onLoad({filter:/\/models\/(invincible|deck-rescue|flight-deck|sea-harrier)\.js$/},({path})=>({
        contents:execFileSync('git',['show',baseline+':'+relative(dir,path)],{cwd:dir,encoding:'utf8'})
      }))
    }}]:[]
  })
  return outputFiles[0].text
}

function measure({native,width,height,warmup,samples,poseBatch,near,state}){
  const {T,make}=window.fixture
  const scene=new T.Scene(),ship=make(),deck=ship.userData
  const camera=new T.PerspectiveCamera(42,width/height,.5,600)
  camera.position.set(160,90,70)
  camera.lookAt(0,12,0)
  const sun=new T.DirectionalLight(0xffffff,2)
  sun.position.set(3,5,-2)
  scene.add(ship,sun,new T.HemisphereLight(0xffffff,0x627681,1))
  if(state!=='stock')deck.setParked('Rescue',false)
  const piece=state==='spinning'?deck.deckPiece('Rescue'):null
  if(piece){
    piece.position.set(8.7,14.6,43)
    piece.userData.detail(near)
    ship.add(piece)
  }
  function pose(frame){
    const time=frame/60
    deck.animateDeck(time,14,.25,near,0)
    piece?.userData.poseRotors(1,time*24)
  }
  const renderer=new T.WebGLRenderer()
  renderer.setSize(width,height)
  const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
  const device=gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL??gl.RENDERER)
  if(native?/swiftshader|llvmpipe|softpipe|software|^webkit webgl$/i.test(device):!/swiftshader/i.test(device))
    throw Error('Unexpected rendering device '+device)
  const pixel=new Uint8Array(4)
  let data=0,sub=0
  // WebGL2 srcOffset and length count elements, not bytes. Zero length
  // means the rest of the view, including for Three's ranged updates.
  function bytes(source,offset=0,length=0){
    if(typeof source==='number')return source
    const stride=source.BYTES_PER_ELEMENT??1
    return length?length*stride:source.byteLength-offset*stride
  }
  const allocate=gl.bufferData,update=gl.bufferSubData
  gl.bufferData=function(...args){
    data+=bytes(args[1],args[3],args[4])
    return allocate.apply(this,args)
  }
  gl.bufferSubData=function(...args){
    sub+=bytes(args[2],args[3],args[4])
    return update.apply(this,args)
  }
  const frameMs=[],poseMs=[],uploads=[]
  let initial,draws,triangles
  for(let i=0;i<warmup+samples;i++){
    data=sub=0
    const start=performance.now()
    pose(i)
    renderer.render(scene,camera)
    gl.readPixels(width/2,height/2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    const elapsed=performance.now()-start
    if(gl.isContextLost()||gl.getError())throw Error('Failed WebGL frame')
    const info=renderer.info.render
    if(!i){
      initial={bufferData:data,bufferSubData:sub}
      draws=info.calls
      triangles=info.triangles
    }
    if(draws!==(piece?2:1)||info.calls!==draws||info.triangles!==triangles||!triangles)
      throw Error('Unexpected draw counts')
    if(i>=warmup){
      frameMs.push(elapsed)
      uploads.push([data,sub])
    }
  }
  // Batch JS-only poses separately to resolve sub-millisecond samples.
  let frame=warmup+samples
  for(let i=0;i<samples;i++){
    const start=performance.now()
    for(let j=0;j<poseBatch;j++)pose(frame++)
    poseMs.push((performance.now()-start)/poseBatch)
  }
  const buffers=new Set()
  ship.traverse(({geometry:g})=>{
    if(!g)return
    for(const attr of [...Object.values(g.attributes),g.index])if(attr)buffers.add(attr.array.buffer)
  })
  const geometryBytes=[...buffers].reduce((n,b)=>n+b.byteLength,0)
  function stats(values){
    values.sort((a,b)=>a-b)
    const median=(values[samples/2-1]+values[samples/2])/2
    return {median,p95:values[Math.ceil(samples*.95)-1],max:values.at(-1)}
  }
  return {device,detail:near?'High':'Economy',state,draws,triangles,geometryBytes,
    initialBytes:initial,bytesPerFrame:{bufferData:stats(uploads.map(a=>a[0])),
      bufferSubData:stats(uploads.map(a=>a[1]))},poseMs:stats(poseMs),frameMs:stats(frameMs)}
}

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:native?['--enable-gpu']:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  const report={chromium:browser.version(),renderer:native?'Native GPU requested, check device':'SwiftShader software, no native GPU',
    timing:'Offscreen ship only including synchronous 1px readback. Separate batched JS pose timing.',
    settings,rows:[]}
  const sources={[baseline]:await bundle(true),working:await bundle(false)}
  for(const near of [true,false]){
    for(const [revision,content] of Object.entries(sources)){
      for(const state of revision===baseline?['stock']:['stock','vacant','spinning']){
        const page=await browser.newPage({offline:true})
        const errors=[]
        page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
        await page.addScriptTag({content})
        const row=await page.evaluate(measure,{...settings,near,state})
        if(errors.length)throw Error(errors.join('\n'))
        report.rows.push({revision,...row})
        await page.close()
      }
    }
  }
  console.log(JSON.stringify(report,(_,v)=>typeof v==='number'?Number(v.toFixed(6)):v,2))
}finally{
  await browser.close()
}
