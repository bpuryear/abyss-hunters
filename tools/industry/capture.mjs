const polar=process.argv.includes('--ice'),coast=process.argv.includes('--strait')
import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {stations as rigs,strait,ice,launch} from './run.js'
import assert from 'node:assert/strict'
const dir=resolve('results/'+(polar?'ice':coast?'strait':'industry')),out=dir+'/'+(process.env.OUT||'proof')
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await browser.newPage({viewport:{width:1440,height:900}})
const errors=[]
p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,1600));errors.push(m.text())}})
await p.route('**/*',r=>r.request().url().startsWith('http://localhost/sea?')?r.fulfill({path:dir+'/Offshore.html',contentType:'text/html'}):r.abort())
const save=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:95})
try{
  await p.goto('http://localhost/sea?still&review')
  await p.waitForSelector('body[data-ready]',{state:'attached',timeout:60000})
  await save('bridge')
  await p.keyboard.press('h')
  const obs=await p.evaluate(()=>offshore.observations)
  for(const [i,{id}] of [launch,...(polar?ice:coast?strait:rigs)].entries()){
    const reverse=polar?({berg:-2.68,rime:-2.09,snowcap:-3.04}[id]??-2.22):i===1?2.45:-2.22
    for(const [view,angle,pitch,t,zoom] of [['main',0,0,0,1],['beam',reverse,.15,4.7,id==='rime'?1.12:1],['motion',0,0,3.1,1]]){
      if(process.env.SHORT&&view==='motion')continue
      obs[id][view]=await p.evaluate(args=>offshore.sample(...args),[i,angle,pitch,t,zoom])
      await save(id+'-'+view)
      console.log(id,view)
    }
  }
  assert.deepEqual(errors,[])
  writeFileSync(out+'/stats.json',JSON.stringify(obs,null,2)+'\n')
}finally{await browser.close()}
