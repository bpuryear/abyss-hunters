// Exercise the separate Glass Tide save format on the offline build.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {readFile} from 'node:fs/promises'
import {create,step} from '../sim.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const boat=create()
for(let i=0;i<90;i++)step(boat)
const initial=JSON.stringify(boat)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const origin='http://localhost',key='abyss.1'
  const p=await browser.newPage({viewport:{width:960,height:600},storageState:{cookies:[],origins:[
    {origin,localStorage:[{name:key,value:initial}]}
  ]}})
  p.setDefaultTimeout(10000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.fulfill({body,contentType:'text/html'}))
  await p.goto(origin)
  const click=action=>p.click('#panel[open] [data-act='+action+']')
  const esc=()=>p.keyboard.press('Escape')
  const slots=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'.backup')],key)
  const text=()=>p.innerText('#panel[open]')
  await p.click('[data-act=resume]')
  await p.waitForFunction(()=>document.querySelector('#clock').innerText.startsWith('01:31'))
  await esc()
  await click('saveLoad')
  await click('save')
  assert.match(await text(),/Replace patrol save/)
  await p.keyboard.press('Enter')
  assert.deepEqual(await slots(),[initial,null])
  await click('quit')
  await click('saveHome')
  await click('confirmPatrol')
  await p.waitForSelector('#home:visible')
  const [next,previous]=await slots()
  assert.equal(previous,initial)
  assert.ok(JSON.parse(next).time>boat.time)
  await p.click('[data-act=resume]')
  await esc()
  await click('saveLoad')
  await click('loadBattle')
  await p.evaluate(k=>localStorage.setItem(k,'broken'),key)
  await click('confirmLoad')
  assert.match(await text(),/Save changed/)
  await click('menu')
  await click('saveLoad')
  await click('loadBattle')
  assert.match(await text(),/Backup[\s\S]*01:30/)
  await click('confirmLoad')
  await p.waitForSelector('#panel',{state:'hidden'})
  assert.deepEqual(await slots(),['broken',initial])
  assert.deepEqual(errors,[])
  console.log('Glass Tide passed cancel, save and leave, rotation, stale load and backup recovery.')
}finally{await browser.close()}
