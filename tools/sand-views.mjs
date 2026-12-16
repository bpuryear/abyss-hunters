// OUT=results/sand-main node tools/sand-views.mjs --before
// OUT=results/sand-current node tools/sand-views.mjs
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'

const before=process.argv.includes('--before')
const out=process.env.OUT||'results/sand-'+(before?'main':'current')
const floor=before?execFileSync('git',['show','f3561857d0a2cc40834538ee355b73ef9a2e9303:floor-mesh.js']):await readFile('floor-mesh.js')
const ocean=await readFile('ocean.js','utf8')
function section(start,end){
  const a=ocean.indexOf(start),b=ocean.indexOf(end,a)
  assert.ok(a>=0&&b>a)
  return ocean.slice(a,b)
}
const hash=data=>createHash('sha256').update(data).digest('hex')
const contents=`
import * as T from 'three'
import {skyShader} from './atmosphere.js'
import {regionalBed} from './regional-bed.js'
import {floorMesh} from './floor-mesh.js'
${section('const common =','const surface =')}
${section('const uniforms=Object.fromEntries','function environment(')}
const renderer=new T.WebGLRenderer({antialias:true})
renderer.setSize(innerWidth,innerHeight)
const gl=renderer.getContext(),scene=new T.Scene()
const camera=new T.PerspectiveCamera(46,innerWidth/innerHeight,.25,6000)
const update=floorMesh(scene,uniforms,common)
const s={depth:85,hazards:[],battle:{relief164:2,index:0}}
const bed=regionalBed(s),water=s.depth+2.3
uniforms.lightAxis.value.set(-.8,.6)
uniforms.water.value=water
uniforms.t.value=20
window.shoot=({x,y,height,pitch})=>{
  const down=pitch*Math.PI/180
  // Aim all three views at the same point. Keep the hull shadow off the sample.
  const north=y-height/Math.tan(down)
  s.x=x-64
  s.y=north
  camera.position.set(64,water+bed.elevation(x,y)+height,0)
  camera.rotation.x=-down
  update(s,camera.position,0,water,bed)
  const depth=water-camera.position.y,clearance=-bed.elevation(x,north)-depth
  const sink=.23+.77*Math.exp(-depth*.006)
  const twilight=1-T.MathUtils.smoothstep(sink,.40,.98)
  uniforms.sink.value=sink
  uniforms.waterTint.value.set(1-.41*twilight,1-.07*twilight,1+.13*twilight,1.26-1.16*twilight).multiplyScalar(sink)
  renderer.render(scene,camera)
  if(gl.getError()||gl.isContextLost()||renderer.info.render.calls!==1)throw Error('Invalid floor draw')
  return {bed:bed.id,depth,clearance,eye:[x,north],jpg:renderer.domElement.toDataURL('image/jpeg',.95)}
}`
const bundle=await build({stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,plugins:[
  {name:'floor',setup(b){b.onLoad({filter:/\/floor-mesh\.js$/},()=>({contents:floor}))}}
]})
const viewport={width:1440,height:900}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  await mkdir(out,{recursive:true})
  const report={viewport,browser:browser.version(),floor:hash(floor),bundle:hash(bundle.outputFiles[0].contents),frames:[]}
  const page=await browser.newPage({viewport,offline:true}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  for(const [site,x,y] of [['sand',-420,90],['edge',-90,-150]]){
    for(const [view,height,pitch] of [['overhead',12,90],['oblique',7,44],['low',3.5,25]]){
      const {jpg,...pose}=await page.evaluate(args=>window.shoot(args),{x,y,height,pitch})
      assert.ok(pose.depth>0&&pose.clearance>=3)
      const file=site+'-'+view+'.jpg',image=Buffer.from(jpg.split(',')[1],'base64')
      await writeFile(out+'/'+file,image)
      report.frames.push({file,x,y,height,pitch,...pose,sha256:hash(image)})
    }
  }
  assert.deepEqual(errors,[])
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  console.log(report.frames.length,'isolated floor views in',out)
}finally{await browser.close()}
