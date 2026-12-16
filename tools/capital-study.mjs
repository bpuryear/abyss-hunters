// POSE=1 OUT=/tmp/cloth-pose node tools/capital-study.mjs
// BASE=6e6fa74 OUT=/tmp/capital-old node tools/capital-study.mjs --before
// PAIR=/tmp/capital-old OUT=/tmp/capital-shots node tools/capital-study.mjs
// DECK=1 BEFORE_DECK=fab9a14 OUT=/tmp/p6-former node tools/capital-study.mjs
// DECK=1 PAIR=/tmp/p6-former OUT=/tmp/p6-current node tools/capital-study.mjs
// BRIDGE=1 BEFORE_DECK=5aa6350 OUT=/tmp/glass-old node tools/capital-study.mjs
// BRIDGE=1 PAIR=/tmp/glass-old OUT=/tmp/glass-new node tools/capital-study.mjs
// BAYS=1 BASE=0aa9435 OUT=/tmp/boatbay/base node tools/capital-study.mjs --before
// BAYS=1 PAIR=/tmp/boatbay/base OUT=/tmp/boatbay/current node tools/capital-study.mjs
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const out=process.env.OUT
assert.ok(out,'Set OUT to a capture directory')
const deckViews=process.env.DECK==='1'
const bridgeViews=process.env.BRIDGE==='1'
const bayViews=process.env.BAYS==='1'
const beforeDeck=bayViews?null:process.env.BEFORE_DECK
const revision=beforeDeck||(process.argv.includes('--before')?(process.env.BASE||(bayViews?'0aa9435':'6e6fa74')):null)
const base=revision?execFileSync('git',['rev-parse','--verify','--end-of-options',revision+'^{commit}'],{encoding:'utf8'}).trim():null
const pair=process.env.PAIR?JSON.parse(await readFile(process.env.PAIR+'/report.json','utf8')):null
const deckFile='models/capital-deck.js'
const deck=beforeDeck?execFileSync('git',['show',base+':'+deckFile]):await readFile(deckFile)
const bridgeFile='models/capital-bridge.js'
const bridge=beforeDeck?execFileSync('git',['show',base+':'+bridgeFile]):await readFile(bridgeFile)
const stacksFile='models/capital-stacks.js'
const stacks=bayViews&&(base?execFileSync('git',['show',base+':'+stacksFile]):await readFile(stacksFile))
const mesh=base&&!bayViews?execFileSync('git',['show',base+':historical.js']):await readFile('historical.js')
const hash=data=>createHash('sha256').update(data).digest('hex')
const probe=`
import * as T from 'three'
import {createOcean} from './ocean.js'
import {orbitDistance} from './scale.js'
import {surfaceLine} from './hull-water.js'
import {newTheatre} from './breakwater.js'
import {sortie} from './sim.js'
import {regions,vesselFor} from './regions.js'

let n=1234,stats,displayed
Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
const s=sortie(newTheatre(1943,regions.findIndex(r=>r.year===1987)),0)
const id='P6',unit=vesselFor(s.battle.c,id)
const canvas=document.querySelector('canvas'),rad=Math.PI/180
// One synthetic public track. No simulation or save data is changed outside this page.
const track={id,kind:unit.kind,heading:s.heading,depth:0,speed:11,confidence:1,loss:0,hit:-100}
s.contacts=[track]
s.storm=.3
const pivot=new T.Vector3()
let focus
// Move the inspection camera to an actual local point on the rolled deck.
// Only the detail views use this translation.
T.Scene.prototype.onBeforeRender=function(renderer,scene,camera){
  if(!focus||!camera.isPerspectiveCamera)return
  const model=scene.children.find(c=>c.visible&&c.userData.year===1987)
  const target=model.localToWorld(new T.Vector3(...focus))
  camera.position.add(target.clone().sub(pivot))
  pivot.copy(target)
  camera.lookAt(target)
  camera.updateMatrixWorld()
}
T.Scene.prototype.onAfterRender=function(renderer,scene,camera){
  if(!camera.isPerspectiveCamera)return
  displayed=scene.children.find(c=>c.visible&&c.userData.flyPennant)
  const eye=camera.position.clone().sub(pivot)
  const {calls,triangles,points,lines}=renderer.info.render
  stats={eye:eye.toArray(),distance:eye.length(),rotation:camera.quaternion.toArray(),fov:camera.fov,
    calls,triangles,points,lines}
}
const render=createOcean(canvas)
window.shoot=({yaw=0,pitch=0,t,range,detail,pose,measure,phase,live})=>{
  focus=detail
  s.time=Math.floor(t)
  const radius=range||unit.length*1.04
  const offset=500+t*track.speed*.514444
  track.x=s.x+offset*Math.sin(s.heading*rad)
  track.y=s.y+offset*Math.cos(s.heading*rad)
  pivot.set(0,s.depth+surfaceLine-track.depth,-offset)
  // Invert beam framing including the 16:10 lens correction and idle camera sway.
  const y=radius*Math.sin(rad*pitch)-3-.46*Math.cos(t*.36)
  const flat=radius*Math.cos(rad*pitch)
  const motion=pose==='ordinary'?{azimuth:0,elevation:0,zoom:1}:{
    azimuth:(yaw-90)*rad-.025*Math.sin(t*.24),
    elevation:Math.atan2(y,flat)-.04,
    zoom:Math.hypot(y,flat)/orbitDistance(unit.length,false,false,122)/(1.62*900/1440)
  }
  render.preset('beam')
  render.cut()
  stats=null
  render(s,t,false,id,0,t,true,true,0,undefined,live??t-s.time,motion,false,phase)
  if(phase!==undefined){
    const attr=displayed.children[0].geometry.attributes
    return [...attr.position.array.slice(-432),...attr.normal.array.slice(-432)]
  }
  if(canvas.width!==1440||canvas.height!==900||!stats)throw Error('missing desktop camera')
  stats.ppm=450/Math.tan(stats.fov*rad/2)/stats.distance
  if(measure){
    const gl=canvas.getContext('webgl2')
    gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
    return gl.getError()
  }
  const data=canvas.toDataURL('image/jpeg',${deckViews ? .88 : .96})
  return {data,...stats,name:unit.name,length:unit.length,beam:unit.beam,depth:track.depth,
    speed:track.speed,heading:track.heading,glError:canvas.getContext('webgl2').getError()}
}
`
const bundle=await build({stdin:{contents:probe,resolveDir:process.cwd()},write:false,bundle:true,
  plugins:[{name:'capital-source',setup(b){
    if(bayViews&&base)b.onLoad({filter:/\/models\/capital-stacks\.js$/},()=>({contents:stacks}))
    b.onLoad({filter:/\/historical\.js$/},()=>({contents:mesh}))
    b.onLoad({filter:/\/models\/capital-deck\.js$/},()=>({contents:deck}))
    b.onLoad({filter:/\/models\/capital-bridge\.js$/},()=>({contents:bridge}))
  }}]})
const viewport={width:1440,height:900}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  await mkdir(out,{recursive:true})
  const report={viewport,base,browser:browser.version(),historical:hash(mesh),deck:hash(deck),bridge:hash(bridge),frames:[]},errors=[]
  if(bayViews)report.stacks=hash(stacks)
  const id='P6'
  const page=await browser.newPage({viewport})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.setContent('<style>*{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas>')
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  if(process.env.POSE){
    const sample=(live,phase)=>page.evaluate(arg=>window.shoot(arg),{t:3,pose:'ordinary',live,phase})
    const held=await sample(.1,1),resumed=await sample(.72,1),moving=await sample(.72,.72)
    assert.ok(held.length===864&&held.every(Number.isFinite))
    assert.equal(hash(JSON.stringify(held)),hash(JSON.stringify(resumed)),'cloth moved while pose held')
    assert.notEqual(hash(JSON.stringify(held)),hash(JSON.stringify(moving)),'cloth stuck after resume')
    console.log('Held pose matches across live fractions. Cloth resumes with the displayed pose.')
  }
  const views=process.env.POSE?[]:deckViews?[
    ['fore',132,26,74,[0,13,-80]],['aft',-54,25,68,[0,12,66]],
    ['low-bow',153,4,178,[0,12,-48]],['low-beam',90,3,234,[0,11,0]],
    ['head-on',-172,10,152,[0,14,-66]],['astern',9,11,162,[0,14,61]],
    ['orbit',-114,30,246,[0,10,0]],['quarter-aft',54,14,275,[0,10,0]]
  ]:bridgeViews?[
    ['ordinary'],['front',179.9,1,36,[0,25,-38]],['corner',128,7,34,[4,25,-35]],
    ['bridge',-132,16,65,[0,25,-31]],['quarter',132,11],['distant',90,6,935]
  ]:bayViews?[
    ['fore-starboard',85,35,12,[10.84,14,8]],['aft-port',-105,35,12,[-10.84,14,35]],
    ['both-bays',64,31,35,[10.84,14,21.5]],['ordinary'],['distant',90,6,935]
  ]:[
    ['ordinary'],['beam',90,6],['quarter',132,11],['above',55,43],['port',-82,14],
    ['bridge',-132,16,65,[0,25,-31]],['launches',82,27,59,[6,17,10]],
    ['stern',-39,29,74,[0,9,104]],['bow',142,24,72,[0,10,-105]],
    ['close',90,6,910],['distant',90,6,935],['return',90,6,910]
  ]
  for(const [pose,yaw,pitch,range,detail] of views){
    const t=3
    const {data,...frame}=await page.evaluate(args=>window.shoot(args),{pose,yaw,pitch,t,range,detail})
    assert.equal(frame.name,'Iowa')
    assert.deepEqual([frame.length,frame.beam],[270,33])
    assert.equal(frame.glError,0)
    assert.ok(frame.calls>0)
    const {eye,distance,length}=frame,deg=180/Math.PI
    if(pose!=='ordinary'){
      assert.ok(Math.abs(Math.asin(eye[1]/distance)*deg-pitch)<1e-6)
      assert.ok(Math.abs(Math.atan2(eye[0],eye[2])*deg-yaw)<1e-6)
      assert.ok(Math.abs(distance-(range||length*1.04))<1e-6)
    }
    const file=id+'-'+pose+'.jpg'
    const bytes=Buffer.from(data.split(',')[1],'base64')
    if(pair){
      const previous=pair.frames.find(f=>f.file===file)
      assert.ok(previous,'Missing paired frame '+file)
      assert.deepEqual(pair.viewport,viewport)
      if(bridgeViews||bayViews){
        assert.equal(frame.calls,previous.calls)
        assert.ok(frame.triangles-previous.triangles<142)
      }
      const camera={yaw,pitch,t,detail,eye,rotation:frame.rotation,distance,fov:frame.fov,heading:frame.heading,
        speed:frame.speed,depth:frame.depth,length,beam:frame.beam}
      for(const [key,value] of Object.entries(camera))assert.deepEqual(value,previous[key],file+' '+key)
    }
    if(pose==='return'){
      const close=report.frames.at(-2),far=report.frames.at(-1)
      assert.ok(close.ppm>1.15&&far.ppm<1.15)
      assert.equal(frame.triangles,close.triangles)
      if(!base)assert.ok(far.triangles<close.triangles)
    }
    await writeFile(out+'/'+file,bytes)
    report.frames.push({file,sha256:hash(bytes),id,pose,yaw,pitch,t,detail,...frame})
    console.log(file,frame.calls,frame.triangles,frame.ppm.toFixed(3))
  }
  if(process.env.TIMING){
    report.frameMS=await page.evaluate(async()=>{
      const times=[]
      for(let i=-3;i<12;i++){
        const start=performance.now()
        const error=window.shoot({pose:'ordinary',t:3+i/30,measure:true})
        if(error)throw Error('WebGL '+error)
        if(i>=0)times.push(performance.now()-start)
        await new Promise(r=>setTimeout(r,0))
      }
      return times
    })
    const sorted=report.frameMS.slice().sort((a,b)=>a-b)
    console.log('Ordinary + readback ms, median',(sorted[5]+sorted[6])/2,'worst',sorted[11])
  }
  assert.deepEqual(errors,[])
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
