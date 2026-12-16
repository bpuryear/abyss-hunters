// OUT=/tmp/mast-captures node tools/mast-capture.mjs [1987 1944 1943 1917]
// Use --before for the original fixed fittings at the same camera poses.
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

const original=process.argv.includes('--before')
const baseline='2b564bdb46aab32464f29aa3225d0d23db46c70c'
const out=process.env.OUT||(original?'results/mast-before':'results/mast')
const args=process.argv.slice(2).filter(arg=>arg!=='--before')
const years=args.length?args.map(Number):[1987,1944,1943,1917]
const viewport={width:1600,height:900}

// Instrument just the capture bundle. Set eye before the surface test so
// the water, haze and lighting all use the same camera. Leave beam alone.
let ocean=await readFile('ocean.js','utf8')
if(original){
  // Supply the old hull only to the scene. Both runs frame against today's anchors.
  const old=execFileSync('git',['show',baseline+':historical.js'],{encoding:'utf8'})
  ocean=ocean.replace("import {historical} from './historical.js'",
    old.replace("import * as T from 'three'",'').replace('export function historical','function historical'))
}
function before(marker,source){
  assert.equal(ocean.split(marker).length,2,marker)
  ocean=ocean.replace(marker,source+'\n   '+marker)
}
before('sky.position.copy(origin)',`
  boat.userData.setMast?.(window.limit)
  if(window.eye)camera.position.fromArray(window.eye)
`)
before('let patch=floor(s,camera.position',`
  if(window.waterline)camera.position.y=surface+.7
`)
before('if(b?.plan)spar??=',`
  if(window.target){
    camera.fov=window.fov
    camera.updateProjectionMatrix()
    camera.lookAt(...window.target)
  }
  window.pose={eye:camera.position.toArray(),rotation:camera.quaternion.toArray(),
    fov:camera.fov,depth:s.depth,submerged,time:t,storm:s.storm,
    lens:boat.getObjectByName('MastLens')?.getWorldPosition(new T.Vector3()).toArray()}
`)

const probe=`
import * as T from 'three'
import {createOcean} from './ocean.js'
import {orbitDistance} from './scale.js'
import {newTheatre} from './breakwater.js'
import {sortie} from './sim.js'
import {regions,vesselFor} from './regions.js'
import {historical} from './historical.js'
import {surfaceLine} from './hull-water.js'

let n=1234
Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
const s=sortie(newTheatre(1943,regions.findIndex(r=>r.year===window.year)),0)
const unit=vesselFor(s.battle.c,'Sable')
if(regions[s.battle.c.region].year!==window.year)throw Error('wrong region')
const canvas=document.querySelector('canvas')
const render=createOcean(canvas),t=3
const model=historical(unit,window.year,true,true)
const lens=limit=>{
  model.userData.setMast(limit)
  return model.getObjectByName('MastLens').getWorldPosition(new T.Vector3())
}
const low=lens(0),high=lens(1)
window.shoot=(view,limit)=>{
  window.limit=limit
  window.waterline=view==='waterline'
  render.preset('beam',true)
  const beam=view==='beam'
  const y=80*Math.sin(5*Math.PI/180)-3-.46*Math.cos(t*.36)
  const flat=80*Math.cos(5*Math.PI/180)
  const motion={
    azimuth:-.025*Math.sin(t*.24),
    elevation:Math.atan2(y,flat)-.04,
    zoom:Math.hypot(y,flat)/orbitDistance(unit.length,false,false,85)
  }
  const side=view==='side'
  const aim=side?(low.y+high.y)/2-1:(surfaceLine+high.y)/2
  const angle=side?Math.PI:Math.PI/5
  window.target=beam?null:[0,aim,low.z]
  window.eye=beam?null:[-28*Math.cos(angle),side?aim-.7:surfaceLine+1,low.z-28*Math.sin(angle)]
  window.fov=side?18:32
  render({...s,depth:beam?38:0,storm:.12},t,false,null,0,t,true,true,0,undefined,0,motion)
  if(canvas.width!==1600||canvas.height!==900)throw Error('unexpected render scale')
  return {data:canvas.toDataURL('image/jpeg',.94),...window.pose,
    unit:unit.name,glError:canvas.getContext('webgl2').getError()}
}
`
const bundle=await build({stdin:{contents:probe,resolveDir:process.cwd()},write:false,bundle:true,
  plugins:[{name:'photo',setup(b){b.onLoad({filter:/\/ocean\.js$/},()=>({contents:ocean}))}}]})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  await mkdir(out,{recursive:true})
  const frames=[],errors=[]
  for(const year of years){
    const page=await browser.newPage({viewport})
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.setContent('<style>*{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas>')
    await page.evaluate(y=>window.year=y,year)
    await page.addScriptTag({content:bundle.outputFiles[0].text})
    assert.deepEqual(errors,[])
    for(const view of ['beam','side','waterline']){
      let first
      for(const limit of original?[0]:[0,1]){
        const {data,lens,glError,...pose}=await page.evaluate(args=>window.shoot(...args),[view,limit])
        assert.equal(glError,0)
        assert.equal(!!lens,!original)
        assert.equal(pose.submerged,view==='beam')
        if(first){
          assert.deepEqual(first.pose,pose)
          assert.ok(lens[1]>first.lens[1])
          assert.ok(data!==first.data,'identical frames')
        }else first={data,pose,lens}
        const file=year+'-'+view+'-'+(original?'before':limit?'raised':'stowed')+'.jpg'
        await writeFile(out+'/'+file,Buffer.from(data.split(',')[1],'base64'))
        frames.push({file,pose,lens})
        console.log(file)
      }
    }
    await page.close()
    assert.deepEqual(errors,[])
  }
  await writeFile(out+'/report.json',JSON.stringify({viewport,browser:browser.version(),frames},null,2)+'\n')
}finally{await browser.close()}
