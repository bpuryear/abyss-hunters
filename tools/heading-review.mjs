// BUILD=dist/Abyss.html OUT=results/heading-review node tools/heading-review.mjs [--baseline]
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {captainKey} from '../captain-save.js'

const baseline=process.argv.includes('--baseline'),url='http://localhost/play'
const out=process.env.OUT||'results/heading-review',body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}

async function play(width,height,scale,mission,trace,x){
  const data=JSON.parse(await readFile(new URL('../docs/evidence/'+trace,import.meta.url)))
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},
      {name:captainKey,value:data.slots[data.startSlot]}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const enter=s=>p.locator(s+':visible').press('Enter'),press=k=>p.keyboard.press(k)
  const state=()=>p.evaluate(key=>({
    orders:['heading','speed','depth'].map(id=>document.getElementById(id).value),
    time:document.querySelector('#clock').innerText,save:localStorage.getItem(key),
    paused:document.querySelector('#top [data-act=pause]').classList.contains('active')
  }),captainKey)
  const focus=()=>p.evaluate(()=>document.activeElement.dataset.act||document.activeElement.id)
  const open=()=>p.isVisible('#panel[open] #detourPreview')
  const preview=async()=>{
    await p.mouse.click(Math.round(x*width/1440),Math.round(465*height/900))
    assert.ok(await open())
  }
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await enter('#continueCareer')
  await enter('#reviewOrders')
  await enter('[data-patrol='+mission+']')
  await enter('#sailPatrol')
  await p.clock.fastForward(50)
  const initial=await state()
  assert.ok(initial.paused)
  const rate=await p.locator('#top [data-act=rate]').boundingBox()
  const outside=()=>p.mouse.click(rate.x+rate.width/2,rate.y+rate.height/2)
  await preview()
  const layout=await p.evaluate(()=>{
    const panel=document.querySelector('#panel'),bounds=panel.getBoundingClientRect()
    const key=panel.querySelector('.headingKey')||document.querySelector('#hintText')
    const box=key.getBoundingClientRect()
    const covered=panel.contains(key)?box.top<bounds.top||box.bottom>bounds.bottom:box.bottom>bounds.top
    return {legend:key.innerText,covered,overflow:panel.scrollWidth-panel.clientWidth,
      panelHeight:bounds.height,proposed:panel.querySelector('dd:last-child').textContent.slice(0,-1)}
  })
  const run={mission,width,height,scale,...layout,initialFocus:await focus()}
  report.runs.push(run)
  await p.screenshot({path:out+'/'+width+'-'+scale+'-'+mission+'.jpg',quality:90})
  assert.equal(run.initialFocus,'confirmHeading')
  assert.notEqual(+layout.proposed,+initial.orders[0])
  assert.equal(layout.covered,baseline)
  assert.equal(layout.overflow,0)
  assert.match(layout.legend,/gold/i)
  assert.match(layout.legend,/dotted/i)
  await outside()
  await p.clock.fastForward(1000)
  assert.deepEqual(await state(),initial)
  run.afterOutside=await focus()
  assert.equal(run.afterOutside,baseline?'panel':'confirmHeading')
  await press('Enter')
  run.confirmed=!await open()
  assert.equal(run.confirmed,!baseline)
  if(!run.confirmed)await press('Escape')
  const after=await state()
  assert.deepEqual(after,{...initial,orders:[baseline?initial.orders[0]:String(+layout.proposed),...initial.orders.slice(1)]})
  await p.mouse.click(width*.65,height*.49)
  assert.ok(await open())
  if(width===1440){
    await p.screenshot({path:out+'/'+mission+'-away.jpg',quality:90})
  }
  await press('Escape')
  assert.ok(!await open())
  if(width===1440){
    await p.clock.fastForward(50)
    await p.screenshot({path:out+'/'+mission+'-cancel.jpg',quality:90})
  }
  assert.deepEqual(await state(),after)
  await p.mouse.click(width*.65,height*.49)
  await press('Shift+Tab')
  assert.equal(await focus(),'close')
  if(!baseline){
    await outside()
    assert.equal(await focus(),'close')
  }
  await press('Enter')
  assert.ok(!await open())
  assert.deepEqual(await state(),after)
  await p.click('#top [data-act=pause]')
  await p.mouse.click(width*.65,height*.49)
  assert.ok(!await open())
  const live=await state()
  assert.ok(!live.paused)
  assert.notEqual(live.orders[0],after.orders[0])
  assert.deepEqual(live.orders.slice(1),initial.orders.slice(1))
  assert.equal(live.save,initial.save)
  run.runningHeading=live.orders[0]
  console.log(width,scale,mission,run.afterOutside,run.confirmed)
  await p.close()
}
try{
  for(const size of [[1440,900,120],[1920,1080,100],[1536,960,110]]){
    await play(...size,'survey','second-patrol/n.json',750)
    await play(...size,'recovery','recorder-recovery/reid.json',671)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
