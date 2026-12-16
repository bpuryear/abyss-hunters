// node tools/keel-transfer.mjs results/keel-patrol/report.json
// Art fixture only. Apply one set of recovered marks to two registered meshes
// in a stationary copy of the clean patrol. No changes to the source saves.
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/keel-transfer'
const source=JSON.parse(await readFile(process.argv[2],'utf8'))
assert.ok(source.passed)
const runs=source.runs.filter(r=>r.seed===1943)
assert.deepEqual(runs.map(r=>r.level),['clean','light','medium','heavy'])
const probe=`
import * as T from 'three'
import {decodeBattle} from './single-check.js'
import {createOcean} from './ocean.js'
import {regions,vesselFor} from './regions.js'
let seed=7
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const canvas=document.querySelector('canvas')
const render=createOcean(canvas)
const {state,breaches}=decodeBattle(window.clean)
state.battle.c.region=regions.findIndex(r=>r.year===window.year)
const unit=vesselFor(state.battle.c,'Sable')
let pose
T.Scene.prototype.onAfterRender=function(renderer,scene,camera){
  if(camera.isPerspectiveCamera)pose={
    eye:camera.position.toArray(),rotation:camera.quaternion.toArray(),fov:camera.fov,
    time:state.time,depth:state.depth,storm:state.storm,name:unit.name
  }
}
window.shot=(journal,view)=>{
  const {grounding}=decodeBattle(journal).breaches
  breaches.grounding.splice(0,breaches.grounding.length,...grounding)
  render.preset('beam',true)
  render.cut()
  render(state,3,false,null,0,3,true,true,0,breaches,0,
    {azimuth:view==='beam'?0:.65,elevation:view==='beam'?-.21:-.43,zoom:.82})
  return {pose,grounding,gl:canvas.getContext('webgl2').getError(),jpg:canvas.toDataURL('image/jpeg',.94)}
}
`
const bundle=await build({stdin:{contents:probe,resolveDir:process.cwd()},write:false,bundle:true})
const viewport={width:1440,height:900},errors=[],frames=[]
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  await mkdir(out,{recursive:true})
  for(const year of [1987,1943]){
    const p=await browser.newPage({viewport})
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await p.setContent('<style>*{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas>')
    await p.evaluate(data=>Object.assign(window,data),{year,clean:runs[0].journal})
    await p.addScriptTag({content:bundle.outputFiles[0].text})
    assert.deepEqual(errors,[])
    for(const view of ['beam','quarter']){
      let fixed,previous
      for(const {journal,marks,level} of runs){
        const {pose,grounding,gl,jpg}=await p.evaluate(args=>window.shot(...args),[journal,view])
        assert.equal(gl,0)
        assert.equal(pose.name,year===1943?'T class':'Trafalgar')
        assert.deepEqual(grounding,marks)
        assert.deepEqual(pose,fixed??=pose)
        assert.notEqual(jpg,previous)
        previous=jpg
        const file=year+'-'+view+'-'+level+'.jpg'
        frames.push({file,pose,grounding})
        await writeFile(out+'/'+file,Buffer.from(jpg.split(',')[1],'base64'))
        console.log(file)
      }
    }
    await p.close()
    assert.deepEqual(errors,[])
  }
  await writeFile(out+'/report.json',JSON.stringify({viewport,browser:browser.version(),frames},null,2)+'\n')
}finally{await browser.close()}
