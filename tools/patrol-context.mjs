// Exercise direct controls on three independent, paused patrols.
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {encodeBattle} from '../single-check.js'

const port=startEncounter(5,false,0,true,'ocean197-0','manual')
for(let i=0;i<186;i++)step(port)
const cases={
  inside:'[99,7,765,[[0,"ocean204-2",0,"manual"],[0,"heading",24],[0,"speed",16]],1926983023]',
  repair:'[103,1987,660,[[0,"ocean207-2",0,"manual"],[0,"depth",220],[87,"depth",38],[87,"speed",0]],1192283584]',
  history:encodeBattle(port,[[0,'ocean197-0',0,'manual']])
}
const out=process.env.OUT||'results/patrol-context'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const log={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[],runs:[]}
try{
 for(const [name,raw] of Object.entries(cases)){
  const viewport=name==='repair'?{width:1440,height:900}:{width:1280,height:720}
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.setDefaultTimeout(90000)
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(({raw,name})=>{
    localStorage.setItem('abyss.single.1',raw)
    if(name==='inside')localStorage.setItem('options',JSON.stringify({scale:120}))
  },{raw,name})
  await p.goto('http://localhost/play')
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const read=()=>p.evaluate(()=>[...['heading','speed','depth'].map(id=>document.getElementById(id).value),document.querySelector('#clock').innerText,!!document.querySelector('[data-act=pause].active')])
  const start=await read()
  assert.ok(start.at(-1))
  async function check(view,selector,pattern){
    const target=p.locator(selector)
    await target.waitFor({state:'visible'})
    const text=await target.innerText()
    log.runs.push({name,view,viewport,start,text})
    assert.match(text,pattern)
    assert.deepEqual(await read(),start)
    await p.screenshot({path:out+'/'+view+'.jpg',quality:80})
  }
  if(name==='inside'){
    const lane='#mainLane small',pattern=/East · Inside · Hold 12 s/i
    await check('chart',lane,pattern)
    assert.match(await p.innerText('#game'),/by 22:00 · Hold locked/)
    await p.keyboard.press('o')
    await check('folded',lane,pattern)
    await p.keyboard.press('o')
    await p.keyboard.press('v')
    await p.waitForSelector('#sea:visible')
    await check('exterior',lane,pattern)
  }else if(name==='repair'){
    await p.click('[data-act=damage]')
    await p.waitForSelector('#damageSheet[data-ready=true]')
    await check('damage','.sheetForecast',/Water max 6 kn/)
    assert.match(log.runs.at(-1).text,/Pump max 4 kn/)
  }else{
    await p.keyboard.press('i')
    await p.click('[data-inspect=G2]')
    await check('history','#memberHistory',/Port hold · 02:01/)
  }
  await p.close()
 }
 assert.deepEqual(log.errors,[])
 log.passed=true
}finally{
 await browser.close()
 await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
