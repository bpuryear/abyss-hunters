// #397 #352 #223 #22 #6 · Two patrols from the same empty Free patrol journal.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {clock} from '../operations.js'

const prior=process.argv.includes('--prior')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
let raw=null
assert.ok(saveWar({name:'Reid',version:2,seed:7},[],startCareerPatrol('sweep'),
  [[0,'ocean207-2',0,'manual']],null,{getItem:()=>raw,setItem:(_,v)=>raw=v}).ok)
const hash=x=>createHash('sha256').update(x).digest('hex')
const out=process.env.OUT||'results/pursuit-strike',url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={sha256:hash(body),fixture:hash(raw),errors:[],runs:[],passed:false}
async function play(width,height,scale,send){
  const id=width+'-'+(send?'send':'keep'),row={id,scale}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true,followHits:false})}]}
  ]}})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const act=name=>use('[data-act='+name+']')
  const shot=name=>p.screenshot({path:out+'/'+id+'-'+name+'.jpg',quality:88})
  const paused=()=>p.isVisible('#top [data-act=pause].active')
  async function checkPanel(){
    assert.ok(await p.locator('#panel').evaluate(el=>el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1))
  }
  async function save(stage){
    const packet=await p.evaluate(k=>localStorage.getItem(k),captainKey)
    row[stage]=hash(packet)
    await writeFile(out+'/'+id+'-'+stage+'.json',packet)
    return loadCaptain({getItem:()=>packet})
  }
  async function advance(time,port=false){
    const rate=port?32:4
    for(let i=0;i<6&&await p.innerText('[data-act=rate]')!==rate+'×';i++)await p.keyboard.press('t')
    for(let i=0;i<120;i++){
      if(port&&await p.isVisible('#nextWar,#newCampaignWar'))return
      const [m,s]=(await p.innerText('#clock')).split(':').map(Number)
      const left=time-60*m-s
      assert.ok(left>=0,'past '+time)
      if(!left){
        if(port)return
        if(!await paused())await act('pause')
        return
      }
      if(await paused())await act('pause')
      await p.clock.fastForward(Math.min(1000,Math.ceil(left*1000/rate)))
    }
    assert.fail('timeout at '+await p.innerText('#clock'))
  }
  async function east(){
    for(const q of ['#deskClose','#closeWeapons'])if(await p.isVisible(q))await use(q)
    await use('#headingEdit')
    for(let i=0;i<16;i++)await p.keyboard.press('ArrowLeft')
    await p.keyboard.press('Enter')
    assert.equal(await p.inputValue('#heading'),'20')
  }
  async function contacts(){
    if(!await p.isVisible('#unitList'))await use('#contactToggle')
  }
  async function observe(){
    await contacts()
    await p.getByRole('button',{name:'Sonar',exact:true}).press('Enter')
    await advance(12)
    await contacts()
  }
  try{
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await use('#continueCareer')
    await observe()
    await use('[data-unit=C05]')
    if(send)await act('submitSighting')
    row.sighting=await p.innerText('[data-act=submitSighting]')
    assert.equal(row.sighting.includes('Fleet accepted'),send)
    await shot('choice')
    await east()
    await advance(1284,true)
    await p.waitForSelector('#nextWar:visible')
    const first=(await save('first')).reports[0]
    assert.deepEqual([first.time,!!first.sighting,first.sunk],[1284,send,[]])
    row.port=await p.innerText('#panel')
    assert.match(row.port,/0 t confirmed/)
    const stock=prior?'Heavy · 1 launch left':'Heavy · 1 upgrade left'
    assert.ok(row.port.includes(prior?stock+' · Uses 1 torpedo':'Heavy · Firing uses your last upgrade + 1 torpedo'))
    await checkPanel()
    await shot('port')
    await p.reload()
    await use('#continueCareer')
    assert.equal(await p.innerText('#panel'),row.port)
    await use('#nextWar')
    const mission=send?'pursuit':'raider'
    await use('[data-war='+mission+']')
    row.orders=await p.innerText('#panel')
    assert.ok(row.orders.includes(stock))
    await checkPanel()
    await shot('orders')
    await use('#sailWar')
    const b=(await save('sailed')).replay.state.battle
    assert.equal(b.career.mission,mission)
    assert.equal(!!b.seen164.C05,send)
    assert.equal(b.selected,null)
    await contacts()
    row.initial=await p.innerText('#unitList')
    await shot('initial')
    assert.equal(await p.isVisible('[data-unit=C05]'),send)
    if(send)assert.match(row.initial,/Fleet.*03:00/s)
    else await observe()
    await use('[data-unit=C05]')
    await use('#ownWeapons')
    row.arm=await p.innerText('#weaponDrawer')
    await act('prepareHeavy')
    const launch=send?24:36
    await advance(launch)
    if(!await p.isVisible('#weaponDrawer'))await use('#ownWeapons')
    row.ready=await p.innerText('#weaponDrawer')
    assert.match(row.ready,/Launch uses 1 torpedo \+ the Heavy upgrade/)
    await shot('ready')
    await act('fire')
    await advance(launch+36)
    row.result=await p.innerText('#wakeRun')
    assert.match(row.result,/Confirmed sunk/)
    assert.equal(await p.innerText('#clock'),clock(launch+36))
    await shot('impact')
    await east()
    const end=send?1277:1275
    await advance(end,true)
    await p.waitForSelector('#newCampaignWar:visible')
    const slot=await save('final')
    assert.deepEqual(slot.reports.map(r=>r.sunk),[[],['C05']])
    assert.equal(slot.reports[1].time,end)
    assert.ok(slot.reports[1].heavySpent)
    row.report=await p.innerText('#panel')
    await checkPanel()
    assert.equal(row.report.includes('Your sighting replaced Intercept Kelda'),send)
    assert.equal(slot.reports[1].hull,100)
    await shot('report')
    assert.match(row.report,/8,400 t confirmed/)
    assert.equal(await p.locator('#nextWar').count(),0)
    await p.reload()
    await use('#continueCareer')
    assert.equal(await p.innerText('#panel'),row.report)
    console.log(id,row.result,row.final)
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])for(const send of [true,false])await play(...size,send)
  for(const key of ['first','sailed','final'])for(const i of [0,1])assert.equal(report.runs[i][key],report.runs[i+2][key])
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
