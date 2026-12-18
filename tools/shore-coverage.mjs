// #382. Instrument an in-memory build only. The mask keeps the original
// geometry, vertex programs, depth clears and draw order.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const out=process.env.OUT||'results/shore-coverage'
await mkdir(out,{recursive:true})
function replace(source,key,value){
  assert.equal(source.split(key).length,2,key)
  return source.replace(key,()=>value)
}
const source=await readFile(process.env.OCEAN||'ocean.js','utf8')
let ocean=replace(source,'uniform bool regionalSea,wetEye;', 'uniform int probe; uniform bool regionalSea,wetEye;')
ocean=replace(ocean,'uniforms.regionalSea={','uniforms.probe=window.probe; uniforms.regionalSea={')
const skyOutput=ocean.includes('gl_FragColor=vec4(wet?')?'gl_FragColor=vec4(wet?':'gl_FragColor=vec4(wetEye?'
ocean=replace(ocean,skyOutput,'if(probe==1){gl_FragColor=vec4(0.,0.,1.,1.);return;} '+skyOutput)
ocean=replace(ocean,'c=mix(c,horizon,smoothstep(190.,1900.,range));',`
   if(probe!=2)c=mix(c,horizon,smoothstep(190.,1900.,range));
   if(probe==1)c=vec3(0.,.5+.5*min(1.,range/4000.),0.);`)
ocean=replace(ocean,'renderer.render(scene,camera)',`
   renderer.render(scene,camera)
   const density=scene.fog.density
   window.info={region:b.c.region,bed:bed?.id??null,storm:uniforms.storm.value,
     time:s.time,fov:camera.fov,far:camera.far,density,coast:coast?.visible,
     eye:camera.position.toArray(),rotation:camera.quaternion.toArray(),
     calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
   window.capture=(mode)=>{
     scene.fog.density=['no-air','neither'].includes(mode)?0:density
     window.probe.value=mode==='coverage'?1:['no-sea','neither'].includes(mode)?2:0
     renderer.render(scene,camera)
     const data=canvas.toDataURL().split(',')[1]
     window.probe.value=0
     scene.fog.density=density
     return data
   }`)
const foot='gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.72,.56,.48),foot*.44);'
let ridge=replace(await readFile('horizon.js','utf8'),foot,foot+`
      if(probe==1)gl_FragColor.rgb=vec3(.5+.5*min(1.,length(vViewPosition)/4000.),0.,0.);`)
ridge=replace(ridge,'shader.fragmentShader=',`
    shader.uniforms.probe=window.probe
    shader.fragmentShader='uniform int probe;'+`)
const probe=`
import {startEncounter} from './planner.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {watchView} from './watch-view.js'
import {createOcean} from './ocean.js'
window.probe={value:0}
const canvas=document.createElement('canvas')
canvas.style.cssText='width:100vw;height:100vh;display:block'
document.body.style.margin='0'
document.body.replaceChildren(canvas)
let random=382
Math.random=()=>((random=Math.imul(1664525,random)+1013904223>>>0)/4294967296)
const draw=createOcean(canvas)
draw.nativeWater=true
draw.followBoat=true
draw.photo(true)
window.shore=(model,angle)=>{
  const s=startEncounter(5,false,0,true,'transit-'+model)
  s.battle.selected='P6'
  for(let i=0;i<2;i++){step(s);respond(s)}
  const view={...watchView(s),storm:window.weather??s.storm}
  window.weather=view.storm
  draw.preset(angle)
  draw.cut()
  draw.sample(s)
  draw(view,2,false,'P6',0,2,true,true)
  return window.info
}`
const {outputFiles:[bundle]}=await build({stdin:{contents:probe,resolveDir:process.cwd()},
  bundle:true,write:false,minify:true,plugins:[{name:'coverage',setup(b){
    b.onLoad({filter:/\/ocean\.js$/},()=>({contents:ocean}))
    b.onLoad({filter:/\/horizon\.js$/},()=>({contents:ridge}))
  }}]})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const viewport={width:1440,height:900}
const record={viewport,browser:browser.version(),source:createHash('sha256').update(source).digest('hex'),runs:[],errors:[]}
try{
  const p=await browser.newPage({offline:true,viewport})
  p.on('pageerror',e=>record.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')record.errors.push(m.text())})
  await p.addScriptTag({content:bundle.text})
  for(const id of (process.env.SHIPS||'essex,flower,u27').split(','))
  for(const angle of (process.env.ANGLES||'quarter,beam,low').split(',')){
    const info=await p.evaluate(([id,angle])=>window.shore(id,angle),[id,angle])
    assert.deepEqual(record.errors,[])
    const modes=['normal','coverage']
    if(id==='essex'&&angle==='quarter'&&!process.env.PAIR)modes.push('no-air','no-sea','neither')
    record.runs.push({id,angle,modes,...info})
    console.log(id,angle,info.storm,info.coast,info.bed)
    for(const mode of modes){
      const bytes=await p.evaluate(mode=>window.capture(mode),mode)
      await writeFile(out+'/'+[id,angle,mode].join('-')+'.png',Buffer.from(bytes,'base64'))
    }
    assert.deepEqual(record.errors,[])
  }
}finally{
  await writeFile(out+'/report.json',JSON.stringify(record,null,2)+'\n')
  await browser.close()
}
