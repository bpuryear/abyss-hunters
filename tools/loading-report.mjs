// #395 #397. Let the crew finish while the player inspects civilian traffic.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {fixture} from './prepared-order.mjs'
import {captainKey,loadCaptain} from '../captain-save.js'

const priorInspection=process.argv.includes('--prior-inspection')
const prior=process.argv.includes('--prior-confirm')
const control=process.argv.includes('--control')
const out=process.env.OUT||'results/loading-report',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=v=>createHash('sha256').update(v).digest('hex')
const report={prior,control,sha256:hash(body),runs:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
async function play(width,height,scale,kind){
  const raw=fixture(kind,null,1),id=width+'-'+kind,row={id,scale}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
  const pause='[data-act=pause]',fire='#weaponDrawer [data-act=fire]'
  async function open(){
    await use('#continueCareer')
    await use('#ownWeapons')
    if(!await p.isVisible('#unitList'))await use('#contactToggle')
  }
  async function status(){
    await p.clock.fastForward(100)
    return p.evaluate(()=>{
      const el=q=>document.querySelector(q),text=q=>el(q).innerText
      return {time:text('#clock'),paused:!!el('[data-act=pause].active'),subject:el('#unitList [aria-pressed=true]').dataset.unit,
        target:text('#weaponTarget'),weapon:text('#ownWeapons small'),stock:text('#tubeStatus'),note:text('#tubeNote'),
        helm:['heading','speed','depth'].map(id=>el('#'+id).value)}
    })
  }
  try{
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await open()
    await use('#unitList [data-unit=P8]')
    row.before=await status()
    assert.equal(row.before.weapon,'Prep 1 s')
    await use(pause)
    await p.clock.fastForward(1000)
    if(!await p.isVisible(pause+'.active'))await use(pause)
    row.loaded=await status()
    assert.equal(row.loaded.subject,'P8')
    assert.equal(row.loaded.weapon,'Reselect ship')
    assert.equal(row.loaded.target,'Target · Kelda')
    assert.equal(await p.isVisible(fire),false)
    const back=p.locator('[data-act=preparedContact]')
    assert.equal(await back.textContent(),control||prior?'Reselect Kelda in Contacts':'Select Kelda and show Contacts')
    row.layout=await p.locator('#weaponDrawer').evaluate(el=>({
      overflow:[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight],
      description:el.querySelector('[data-act=preparedContact]').getAttribute('aria-describedby')
    }))
    assert.deepEqual(row.layout.overflow,[0,0])
    if(!control&&!prior)assert.equal(row.layout.description,'tubeNote')
    await shot('loaded')
    if(await p.isVisible('#deskClose'))await use('#deskClose')
    await use('#closeWeapons')
    await p.keyboard.press('k')
    await p.waitForSelector('#allLog:visible')
    row.lines=await p.locator('#allLog [data-time="'+row.loaded.time.slice(3)+'"]').allInnerTexts()
    console.log(id,row.loaded.note,row.lines)
    await shot('watch')
    const line=row.lines.filter(l=>l.startsWith('Kelda · '))
    assert.equal(line.length,1)
    assert.match(line[0],control?/ready\. Awaiting launch order/:/loaded\. Select Kelda to confirm the target/)
    if(!control)assert.match(row.loaded.note,prior?/Selected ship must match target/:
      priorInspection?/loaded · Select to confirm[.] Camera stays put[.] Launch separately/:
      /loaded · Inspecting Royal Viking Star[.] Select Kelda to confirm[.] Camera stays put[.] Weapons stays open for launch[.]/)
    await p.keyboard.press('Escape')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
    row.saved=hash(saved)
    const inputs=v=>loadCaptain({getItem:()=>v}).replay.inputs
    assert.deepEqual(inputs(saved),[...inputs(raw),[Number(row.before.time.slice(3)),'select','P8']])
    await p.reload()
    await open()
    assert.deepEqual(await status(),row.loaded)
    const area=await back.boundingBox()
    await use('[data-act=preparedContact]')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'weaponTarget')
    if(width===1440)await p.mouse.click(area.x+area.width/2,area.y+area.height/2)
    else await p.keyboard.press('Enter')
    row.reselected=await status()
    assert.equal(row.reselected.subject,'C05')
    assert.equal(row.reselected.weapon,'Ready')
    assert.ok(await p.isVisible(fire+':enabled'))
    for(const k of ['time','stock','target','helm','paused'])assert.deepEqual(row.reselected[k],row.loaded[k])
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])for(const kind of ['single','heavy','vls'])await play(...size,kind)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
