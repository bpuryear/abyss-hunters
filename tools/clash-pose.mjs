// Exercise a held pose in the renderer using the actual Coastal drill 5 clock.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

const probe=`
import * as T from 'three'
import {createOcean} from './ocean.js'
import {startEncounter} from './planner.js'
import {step} from './sim.js'
const s=startEncounter(5,false,0,true,'fleetClash')
const render=createOcean(document.querySelector('canvas'))
let scene
T.Scene.prototype.onAfterRender=function(renderer,current,camera){
  if(camera.isPerspectiveCamera)scene=current
}
window.sample=({tick,live,phase})=>{
  while(s.time<tick&&!s.result)step(s)
  if(s.time!==tick)throw Error('unexpected end of trial')
  render.cut()
  render(s,tick,false,'Iowa',0,tick,true,true,0,undefined,live,undefined,false,phase)
  const ship=scene.children.find(c=>c.visible&&c.userData.pose)
  const geo=ship.children[0].geometry
  const burst=scene.children.find(c=>c.visible&&c.isInstancedMesh&&c.material.uniforms?.field)
  return {
    cloth:['position','normal'].flatMap(k=>Array.from(geo.attributes[k].array.slice(-432))),
    lights:geo.userData.deckLights.flat(),
    particles:burst?Array.from(burst.instanceMatrix.array.subarray(0,16*burst.count)):[]
  }
}`
const bundle=await build({stdin:{contents:probe,resolveDir:process.cwd()},bundle:true,write:false})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:960,height:600},offline:true})
  await page.setContent('<style>canvas{width:100vw;height:100vh}</style><canvas></canvas>')
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  for(const [tick,fields] of [[10,['cloth','lights']],[12,['particles']]]){
    const read=(live,phase)=>page.evaluate(arg=>window.sample(arg),{tick,live,phase})
    const held=await read(.1,1),resumed=await read(.72,1),moving=await read(.72,.72)
    for(const field of fields){
      assert.ok(held[field].every(Number.isFinite),field)
      if(field==='particles')assert.ok(held[field].length>0)
      else assert.equal(held[field].length,field==='cloth'?864:27)
      assert.deepEqual(held[field],resumed[field],field+' moved while pose held')
      assert.notDeepEqual(held[field],moving[field],field+' stuck after resume')
    }
  }
  console.log('Cloth, deck and particle positions hold and resume with the displayed pose.')
}finally{await browser.close()}
