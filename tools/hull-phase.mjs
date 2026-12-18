// #383. Controlled display replay. No changes to shipped renderer or models.
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/hull-phase'
const viewport={width:1440,height:900}
await mkdir(out,{recursive:true})
let ocean=await readFile('ocean.js','utf8')
function after(marker,code){
  assert.equal(ocean.split(marker).length,2,marker)
  ocean=ocean.replace(marker,()=>marker+'\n'+code)
}
// The common 1944 environment otherwise selects generic traffic. Use
// the existing detailed 1987 crossing assets for the two civilian cases.
const gate='civilian&&showCrossing(year,'
assert.equal(ocean.split(gate).length,2)
ocean=ocean.replace(gate,'civilian&&showCrossing(1987,')
// Sable normally pivots 2.3 m lower than surface traffic. Reference every
// camera to mean sea level for this comparison. Leave hull transforms alone.
after('origin.copy(target).multiplyScalar(transit*transit*(3-2*transit))','origin.y=depth')
after('renderer.render(scene,camera)',`
  const subject=focus?contacts.get(focus.id):boat
  const shape=window.shape
  const center=eyeWave(subject.position,origin,uniforms.seaFrame.value,t,localStorm,waterMesh.geometry.parameters.widthSegments,!!bed)
  const marks=[[0,-.44],[0,0],[0,.44],[-.4,0],[.4,0]].map(([x,f])=>{
    const p=new T.Vector3(x*shape.beam,focus?0:surfaceLine,f*shape.length).applyMatrix4(subject.matrixWorld)
    const mesh=eyeWave(p,origin,uniforms.seaFrame.value,t,localStorm,waterMesh.geometry.parameters.widthSegments,!!bed)
    const east=p.x+s.x,south=p.z-s.y
    const analytic=window.wave(east,south,t,localStorm(-south))
    return {hull:p.y-depth,mesh,analytic}
  })
  window.sample={t,center,detailedCrossing:!!subject.userData.crossing,marks,fov:camera.fov,eye:camera.position.clone().sub(origin).toArray(),
    rotation:camera.quaternion.toArray(),pitch:subject.rotation.x,roll:subject.rotation.z,
    heave:subject.position.y-(focus?depth:0),segments:waterMesh.geometry.parameters.widthSegments}
`)
const probe=`
import {startEncounter} from './planner.js'
import {createOcean} from './ocean.js'
import {swell} from './float.js'
import {convoyHull} from './formation.js'
import {vesselFor} from './regions.js'
window.wave=(x,z,t,storm)=>swell.reduce((h,[kx,kz,a,w])=>h+a*Math.sin(kx*x+kz*z+w*t),0)*(1+2*storm)
const canvas=document.createElement('canvas')
canvas.style.cssText='width:100vw;height:100vh;display:block'
document.body.style.margin='0'
document.body.replaceChildren(canvas)
const draw=createOcean(canvas)
draw.nativeWater=true
draw.followBoat=true
draw.photo(true)
const s=startEncounter(5,false,0,true,'transit-essex')
const carrier=s.contacts.find(c=>c.id==='P6')
const speed=4/.514444
Object.assign(s,{heading:0,depth:0,storm:.6,speed})
window.begin=id=>{
  draw.reset()
  draw.common(true)
  draw.cut()
  s.x=id?-600:0
  const kind=id==='G1'?'liner':id==='G3'?'tug':'ship'
  s.contacts=id?[{...(id==='P6'?carrier:{}),id,kind,x:0,heading:0,depth:0,confidence:1,speed}]:[]
  const {length,beam}=convoyHull(kind)??vesselFor(s.battle.c,id||'Sable')
  window.shape={length,beam}
  window.frame=t=>{
    s.time=Math.floor(t)
    s.y=4*t
    if(id)s.contacts[0].y=s.y
    draw.sample(s)
    draw(s,t,false,id,0,t,true,true,0,undefined,t%1)
    return {sample:window.sample,jpeg:canvas.toDataURL('image/jpeg',.94).split(',')[1]}
  }
  return window.shape
}`
const {outputFiles:[bundle]}=await build({stdin:{contents:probe,resolveDir:process.cwd()},
  bundle:true,write:false,minify:true,plugins:[{name:'hull',setup(b){
    b.onLoad({filter:/\/ocean\.js$/},()=>({contents:ocean}))
  }}]})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const fps=6, report={viewport,browser:browser.version(),fps,speedMps:4,storm:.6,hulls:{}},errors=[]
try{
  const p=await browser.newPage({offline:true,viewport})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.addScriptTag({content:bundle.text})
  for(const [name,id] of Object.entries({Puffin:'G3',Fjord:'G1',Essex:'P6',Sable:null})){
    const shape=await p.evaluate(id=>window.begin(id),id)
    const hull=report.hulls[name]={...shape,frames:[]}
    for(let i=0;i<24;i++){
      const {sample,jpeg}=await p.evaluate(t=>window.frame(t),(76+i)/fps)
      assert.deepEqual(errors,[])
      assert.equal(sample.segments,300)
      assert.equal(sample.detailedCrossing,id==='G3'||id==='G1')
      const ref=report.hulls.Puffin.frames[i]
      if(ref)for(const key of ['eye','rotation','fov'])assert.ok([sample[key]].flat().every((v,k)=>Math.abs(v-[ref[key]].flat()[k])<1e-8),key)
      hull.frames.push(sample)
      await writeFile(out+'/'+name+'-'+String(i).padStart(2,'0')+'.jpg',Buffer.from(jpeg,'base64'))
      if(!i)console.log(name,shape,sample.eye,sample.marks[1])
    }
  }
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
