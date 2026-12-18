// Start a separate browser process from the verified mid-hunt journal.
import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'

const out=process.env.OUT||'results/flight-watch',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const journal=(await readFile(out+'/after.json','utf8')).trim()
const report=JSON.parse(await readFile(out+'/report.json','utf8'))
assert.ok(report.passed)
assert.equal(createHash('sha256').update(body).digest('hex'),report.sha256)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--mute-audio']})
try{
  const {viewport,scale,ordered,watch}=report.runs[0]
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})},{name:captainKey,value:journal}]}
  ]}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto(url)
  await p.click('#continueCareer')
  await p.waitForSelector('#crewCall:visible')
  assert.equal(await p.innerText('#clock'),'02:24')
  assert.equal(await p.innerText('#crewCall'),ordered.crew)
  assert.equal(await p.innerText('#helm .helmIdentity'),ordered.owner)
  await p.keyboard.press('k')
  const log=await p.innerText('#allLog')
  assert.ok(watch.endsWith(log))
  assert.match(log,/Helicopter overhead/)
  assert.doesNotMatch(log,/Helicopter departed/)
  assert.deepEqual(errors,[])
  await writeFile(out+'/cold.json',JSON.stringify({sha256:report.sha256,browser:browser.version(),ordered,log,errors},null,2)+'\n')
}finally{await browser.close()}
