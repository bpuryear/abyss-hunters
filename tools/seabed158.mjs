// Offline matched views of the same boat in legacy and terrain-enabled water.
// Run from the project root with node tools/seabed158.mjs
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {buildSync} from 'esbuild'
import {newCurrent} from '../current.js'
import {newPressure,waterColumn} from '../pressure.js'
import {floorAt,keel} from '../seabed.js'

const out=resolve(process.env.OUT||'docs/evidence/core158/bed')
mkdirSync(out,{recursive:true})
const viewport={width:1440,height:900}
const content=buildSync({entryPoints:['./ocean.js'],bundle:true,write:false,
  globalName:'oceanAPI',format:'iife'}).outputFiles[0].text
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport,deviceScaleFactor:1,offline:true})
  const errors=[]
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<style>body{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas>')
  await page.addScriptTag({content})
  await page.evaluate(()=>{window.draw=oceanAPI.createOcean(document.querySelector('canvas'))})
  const x=0,y=0,floor=floorAt(x,y)
  console.log('Chromium',browser.version(),{x,y,floor,keel})
  for(const [pose,clearance] of [['quarter',16],['beam',45]]){
    const depth=Math.round(floor-keel-clearance)
    if(depth>220||depth<35)throw Error('Choose a reachable depth')
    const battle={bluewater:true,own:{drive:0,helm:0,trim:0,water:0},foe:{},departure:-100,
      lastOwn:-100,lastFoe:-100,c:{region:2},index:0,assigned:true}
    const s={x,y,depth,speed:9,heading:36,storm:.35,time:10,hull:100,hazards:[],contacts:[],single:true,battle}
    let baseline
    for(const enabled of [false,true]){
      if(enabled)Object.assign(battle,{current:newCurrent(42,'Settled'),pressure:newPressure()})
      const image=await page.evaluate(({s,pose})=>{
        const canvas=document.querySelector('canvas'), gl=canvas.getContext('webgl2')
        window.draw.preset(pose,true)
        window.draw(s,s.time,false,null,0,s.time,true,true)
        if(canvas.width!==innerWidth||canvas.height!==innerHeight)throw Error('Unexpected render resolution')
        const data=canvas.toDataURL('image/png')
        if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL error')
        return data.split(',')[1]
      },{s,pose})
      if(errors.length)throw Error(errors.join('\n'))
      if(image===baseline)throw Error('No visible seabed difference for '+pose)
      baseline=image
      const file=pose+'-'+(enabled?'terrain':'legacy')+'.png'
      writeFileSync(resolve(out,file),Buffer.from(image,'base64'))
      console.log(file,{depth,clearance:waterColumn(s).clearance})
    }
  }
}finally{await browser.close()}
