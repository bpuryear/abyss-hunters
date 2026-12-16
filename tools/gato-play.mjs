// OUT=results/gato node tools/gato-play.mjs
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import assert from 'node:assert/strict'

const out=process.env.OUT||'results/gato'
await mkdir(out,{recursive:true})
const probe=`
import {createOcean} from './ocean.js'
import {newTheatre} from './breakwater.js'
import {sortie} from './sim.js'
import {vesselFor} from './regions.js'
let n=1234
Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
const s=sortie(newTheatre(1944,1),0)
s.depth=38
if(vesselFor(s.battle.c,'Sable').name!=='Gato class')throw Error('wrong hull')
const canvas=document.querySelector('canvas')
const render=createOcean(canvas)
window.shoot=pose=>{
  render.preset(pose,true)
  render(s,3,false,null,0,3,true,true)
  if(canvas.width!==1600||canvas.height!==900)throw Error('unexpected resolution')
  return canvas.toDataURL()
}`
const b=await build({stdin:{contents:probe,resolveDir:process.cwd()},write:false,bundle:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1600,height:900}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.setContent('<style>*{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas>')
  await p.addScriptTag({content:b.outputFiles[0].text})
  for(const pose of ['beam','quarter']){
    const data=await p.evaluate(pose=>window.shoot(pose),pose)
    await writeFile(out+'/'+pose+'.png',Buffer.from(data.split(',')[1],'base64'))
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
