// Browser accessibility checks only. For reader output use helm-speech.mjs.
import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {stormDrill,record,encodeBattle} from '../single-check.js'
import {order,step} from '../sim.js'

const out=process.env.OUT||'results/helm-locks'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
const {state,inputs}=stormDrill()
assert.ok(order(state,'repairResume'))
record(inputs,state,'repairResume')
while(!state.result&&state.time<299)step(state)
assert.equal(state.repairing,1)
const queued=encodeBattle(state,inputs)
const limited='[103,1987,735,[[0,"ocean207-2",0,"manual"],[0,"depth",220],[87,"depth",38],[87,"speed",0],[660,"repair",null],[720,"speed",23]],2791735230]'
const report={sha256:createHash('sha256').update(body).digest('hex'),errors:[]}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  for(const [name,raw] of Object.entries({queued,limited})){
    const p=await browser.newPage({viewport:{width:1440,height:900},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'abyss.single.1',value:raw}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.goto(url)
    await p.locator('#home [data-act=continueBattle]').press('Enter')
    await p.waitForSelector('#game.patrolShell [data-act=pause].active')
    const button=p.locator('[data-helm-edit=speed]'),slider=p.locator('#speed')
    const reading=report[name]={time:await p.innerText('#clock'),label:await button.getAttribute('aria-label'),
      help:await button.getAttribute('aria-description'),value:await slider.getAttribute('aria-valuetext'),disabled:await button.isDisabled()}
    console.log(reading)
    assert.equal(reading.disabled,name==='queued')
    assert.match(reading.help,reading.disabled?/locked during repair/:/applies it immediately/)
    assert.equal(await slider.isDisabled(),reading.disabled)
    if(name==='queued'){
      assert.equal(reading.time,'04:59')
      assert.match(reading.label,/16 knots queued, Locked during repair/)
      assert.equal(reading.value,'Engines locked. 16 knots queued at 05:00')
    }else{
      assert.equal(reading.time,'12:15')
      assert.equal(reading.label,'Speed actual 6 knots, 23 knots ordered, Water max 6 knots')
      assert.equal(reading.value,'23 knots ordered, Water maximum 6 knots')
    }
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),raw)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
