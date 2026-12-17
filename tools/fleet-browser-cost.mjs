// SAMPLES=5 node tools/fleet-browser-cost.mjs [checkout]
// Wall time for the first CPU construction only. No renderer, uploads or draw.
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

const root=resolve(process.argv[2]||fileURLToPath(new URL('..',import.meta.url)))
const count=Number(process.env.SAMPLES||5)
if(!Number.isSafeInteger(count)||count<1)throw Error('SAMPLES must be a positive integer')
const {outputFiles}=await build({
  bundle:true,format:'iife',minify:true,write:false,
  stdin:{resolveDir:root,contents:`
    import {historical} from './historical.js'
    import {vesselFor} from './regions.js'
    window.measureFleet=id=>{
      const unit=vesselFor({region:2},id)
      const start=performance.now()
      const model=historical(unit,1987)
      const wallMs=performance.now()-start
      return {name:unit.name,wallMs,triangles:model.children[0].geometry.attributes.position.count/3}
    }
  `}
})

const report={platform:process.platform,arch:process.arch,ships:{}}
for(let i=0;i<count;i++){
  for(const id of ['P5','P6']){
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
