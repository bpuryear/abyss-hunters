// SAMPLES=5 SLOTS=P5,P6 node tools/fleet-browser-cost.mjs [checkout]
// REGION=1 SLOTS=C06 CONTACT=1 measures the 1944 Japanese escort.
// CONTACT=1 measures the patrol contact path, including any screw rigs.
// Wall time for the first CPU construction only. No renderer, uploads or draw.
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

const root=resolve(process.argv[2]||fileURLToPath(new URL('..',import.meta.url)))
const region=Number(process.env.REGION??2)
if(!Number.isInteger(region)||region<0||region>3)throw Error('Invalid region')
const slots=(process.env.SLOTS||'P5,P6').split(',')
const count=Number(process.env.SAMPLES||5)
if(!Number.isSafeInteger(count)||count<1)throw Error('SAMPLES must be a positive integer')
const {outputFiles}=await build({
  bundle:true,format:'iife',minify:true,write:false,
  stdin:{resolveDir:root,contents:`
    import {${process.env.CONTACT==='1'?'patrolContact':'historical'} as construct} from './historical.js'
    import {vesselFor,regions} from './regions.js'
    window.measureFleet=id=>{
      const unit=vesselFor({region:${region}},id)
      const start=performance.now()
      const model=construct(unit,regions[${region}].year)
      const wallMs=performance.now()-start
      let triangles=0
      model.traverse(o=>{
        if(!o.isMesh)return
        const g=o.geometry
        triangles+=Math.min(g.drawRange.count,g.index?.count??g.attributes.position.count)/3
      })
      return {name:unit.name,wallMs,triangles}
    }
  `}
})

const report={platform:process.platform,arch:process.arch,ships:{}}
for(let i=0;i<count;i++){
  for(const id of slots){
    const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-gpu']})
    try{
      report.chromium=browser.version()
      const page=await browser.newPage()
      await page.addScriptTag({content:outputFiles[0].text})
      const {name,wallMs,triangles}=await page.evaluate(slot=>window.measureFleet(slot),id)
      const ship=report.ships[name]??={id,triangles,samples:[]}
      ship.samples.push(Number(wallMs.toFixed(1)))
    }finally{
      await browser.close()
    }
  }
}
for(const ship of Object.values(report.ships)){
  const sorted=[...ship.samples].sort((a,b)=>a-b)
  ship.wallMs=(sorted[Math.floor((count-1)/2)]+sorted[Math.floor(count/2)])/2
}
console.log(JSON.stringify(report,null,2))
