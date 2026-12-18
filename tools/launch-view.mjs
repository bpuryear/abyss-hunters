// #397 #22 #38. Predict the cut from Weapons, launch once, take over and return.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {fixture} from './prepared-order.mjs'
import {captainKey} from '../captain-save.js'

const running=process.argv.includes('--running')
const prior=process.argv.includes('--prior'),out=process.env.OUT||'results/launch-view'
const url='http://localhost/play',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const report={prior,running,sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
async function run(width,height,scale,kind,mode){
  const id=[width,kind,mode].join('-'),row={id,scale}
  report.runs.push(row)
  const options={scale,muted:true,followHits:mode!=='manual',reduceMotion:mode==='reduced'}
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:fixture(kind)},{name:'options',value:JSON.stringify(options)}]}
  ]}})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const fire='#weaponDrawer [data-act=fire]'
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
  const read=()=>p.evaluate(()=>{
    const q=id=>document.getElementById(id)
    return {mode:q('game').classList.contains('exterior')?q('watch').dataset.mode:'chart',
      helm:['heading','speed','depth'].map(id=>q(id).value),time:q('clock').innerText,
      paused:!!document.querySelector('[data-act=pause].active'),stock:q('tubeStatus').textContent}
  })
  try{
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await use('#continueCareer')
    await use('#ownWeapons')
    row.chart=await p.innerText('#tubeNote')
    assert.equal(row.chart.includes('Chart stays open'),!prior)
    if(mode!=='chart'){
      await p.keyboard.press('v')
      await p.waitForSelector('#game.exterior #sea:visible')
      if(!await p.isVisible(fire))await use('#ownWeapons')
    }
    await p.clock.fastForward(100)
    if(running)await use('[data-act=pause]')
    row.before=await read()
    assert.equal(row.before.paused,!running)
    row.ready=await p.innerText('#tubeNote')
    const expected=mode==='auto'?'Camera follows '+(kind==='vls'?'missile':'torpedo'):mode==='chart'?'Chart stays open':'View stays put'
    assert.equal(row.ready.includes('Launch keeps time paused'),!running)
    await shot('ready')
    console.log(id,row.ready)
    assert.equal(row.ready.includes(expected),!prior)
    assert.equal(await p.getAttribute(fire,'aria-describedby'),'tubeNote launchCost')
    assert.ok(await p.locator(fire).evaluate(el=>{
      const box=el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(box.left+box.width/2,box.bottom-3))
    }))
    await use(fire)
    await p.clock.fastForward(running?1000:100)
    row.after=await read()
    if(running){
      assert.ok(!row.after.paused)
      assert.equal(Number(row.after.time.slice(3)),Number(row.before.time.slice(3))+1)
      await use('[data-act=pause]')
    }
    await shot('launched')
    assert.equal(row.after.mode,mode==='auto'?'event':row.before.mode)
    assert.match(row.after.stock,kind==='vls'?/6 torpedoes · 0 VLS/:/5 torpedoes · 1 VLS/)
    assert.ok(!await p.isVisible(fire+':enabled'))
    if(mode!=='auto'){
      await p.keyboard.press('w')
      await p.waitForSelector('#game.exterior #watch[data-mode=event]')
    }
    await p.keyboard.press('Home')
    await p.clock.fastForward(100)
    row.home=await read()
    const end=running?row.after.time:row.before.time
    assert.deepEqual(row.home,{...row.before,mode:'own',stock:row.after.stock,time:end,paused:true})
    assert.deepEqual(row.after,{...row.home,mode:row.after.mode,paused:!running})
    assert.ok(row.home.paused)
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]]){
    if(running){
      await run(...size,'vls','auto')
      await run(...size,'single','manual')
      continue
    }
    for(const [kind,mode] of [['single','auto'],['vls','auto'],['heavy','manual'],['vls','reduced'],['single','chart']])await run(...size,kind,mode)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
