// CPU-only mesh creation. Excludes rendering, uploads and application startup.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
const {outputFiles}=await build({stdin:{contents:`
import {crossingModel} from './models/crossing.js'
import {groupModel} from './group-models.js'
const results={platform:navigator.platform,browser:navigator.userAgent,nativeBase64:!!Uint8Array.fromBase64,unit:'ms',samples:31,models:{}}
function time(make,key){
  const begin=performance.now()
  const root=make(key)
  const elapsed=performance.now()-begin
  root.traverse(node=>{
    if(node.isMesh){
      node.geometry.dispose()
      node.material.dispose()
    }
  })
  return Math.round(elapsed*1000)/1000
}
for(const kind of ['liner','bergen','tug']){
  const samples={original:[],candidate:[]}
  for(let i=0;i<results.samples;i++){
    const order=[['original',groupModel],['candidate',crossingModel]]
    if(i%2)order.reverse()
    for(const [label,make] of order)samples[label].push(time(make,kind))
  }
  results.models[kind]={}
  for(const [label,s] of Object.entries(samples)){
    const sorted=s.slice(1).sort((a,b)=>a-b)
    const at=q=>sorted[Math.ceil(sorted.length*q)-1]
    results.models[kind][label]={first:s[0],median:(sorted[14]+sorted[15])/2,p95:at(.95),samples:s}
    console.log(kind,label,'first',s[0],'warm median',(sorted[14]+sorted[15])/2,'p95',at(.95))
  }
}
globalThis.report=results
`,resolveDir:process.cwd()},write:false,format:'iife',bundle:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
let results
try{
  const page=await browser.newPage()
  page.on('console',m=>console.log(m.text()))
  await page.addScriptTag({content:outputFiles[0].text})
  results=await page.evaluate(()=>globalThis.report)
  if(!results)throw Error('Mesh timings missing')
}finally{await browser.close()}
mkdirSync('results/crossing',{recursive:true})
writeFileSync('results/crossing/cost.json',JSON.stringify(results,null,2)+'\n')
