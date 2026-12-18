// #397 #22 #395. Inspect traffic, follow the last hit, confirm the next order.
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const control=process.argv.includes('--control')
const launch=process.argv.includes('--launch')
const out=process.env.OUT||'results/impact-confirm'+(control?'-old':launch?'-launch':'')
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const raw=await readFile('docs/evidence/second-hunt/1440-0-warning.json','utf8')
const hash=value=>createHash('sha256').update(value).digest('hex')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const url='http://localhost/play'
const report={control,build:hash(body),fixture:hash(raw),browser:browser.version(),runs:[],errors:[],passed:false}
async function play(width,height,scale,variant){
  const direct=!launch&&variant,followHits=launch&&variant
  const id=width+(launch?followHits?'-follow':'-manual':direct?'-contacts':'-weapons'),row={id,height,scale,followHits}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true,followHits,reduceMotion:false})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:88})
  const contacts=async()=>{if(!await p.isVisible('#unitList'))await use('#contactToggle')}
  const sample=async stage=>{
    await p.clock.fastForward(100)
    const data=row[stage]=await p.evaluate(()=>{
      const get=id=>document.getElementById(id)
      return {time:get('clock').innerText,mode:get('watch').dataset.mode,helm:['heading','speed','depth'].map(id=>get(id).value),
        target:get('weaponTarget').innerText,note:get('tubeNote').innerText,crew:get('crewCall').innerText,
        stock:get('tubeStatus').innerText,focus:document.activeElement.id,paused:!!document.querySelector('#top [data-act=pause].active')}
    })
    console.log(id,stage,data)
    await shot(stage)
    assert.equal(data.time,'01:32')
    assert.ok(data.paused)
    return data
  }
  try{
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await use('#continueCareer')
    await use('#ownWeapons')
    await use('[data-act=prepareSingle]')
    await use('#top [data-act=pause]')
    for(let i=0;i<4;i++)await p.clock.fastForward(1000)
    if(!await p.isVisible('#top [data-act=pause].active'))await use('#top [data-act=pause]')
    await contacts()
    await use('[data-unit=P8]')
    await p.keyboard.press('w')
    await p.waitForSelector('#game.exterior #watch[data-mode=event]')
    await use('#ownWeapons')
    if(direct)await contacts()
    const before=await sample('before')
    assert.equal(before.mode,'event')
    assert.match(before.note,/Camera stays put/)
    const oldButton=direct?null:await p.locator('[data-act=preparedContact]').boundingBox()
    await use(direct?'[data-unit=C04]':'[data-act=preparedContact]')
    const after=await sample('after')
    assert.equal(after.mode,direct||control?'own':'event')
    for(const key of ['target','stock','crew','helm'])assert.deepEqual(after[key],before[key],key)
    assert.ok(await p.locator('#weaponDrawer [data-act=fire]:visible').isEnabled())
    if(!direct)assert.equal(after.focus,'weaponTarget')
    if(!direct&&!control){
      const cancel=await p.locator('[data-act=standDown]').boundingBox()
      row.repeat={oldButton,cancel}
      assert.ok(cancel.y+cancel.height<=oldButton.y||oldButton.y+oldButton.height<=cancel.y)
      assert.match(after.note,followHits?/Camera follows torpedo/:/Launch ends impact view/)
    }
    if(launch){
      await use('#weaponDrawer [data-act=fire]')
      const fired=await sample('launched')
      assert.equal(fired.mode,followHits?'event':'own')
      assert.deepEqual(fired.helm,before.helm)
      assert.match(fired.stock,/3 torpedoes/)
      assert.match(await p.innerText('#wakeRun'),/00:36/)
    }
    await p.keyboard.press('Home')
    await p.waitForSelector('#watch[data-mode=own]')
    for(const q of ['#deskClose','#closeWeapons'])if(await p.isVisible(q))await use(q)
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const save=await p.evaluate(key=>localStorage.getItem(key),captainKey)
    const {state:s}=loadCaptain({getItem:()=>save}).replay
    assert.equal(s.time,92)
    assert.equal(s.battle.selected,'C04')
    if(launch){
      assert.equal(s.battle.committed,'C04')
      assert.equal(s.battle.pending,128)
      assert.equal(s.battle.ammo,3)
    }else{
      assert.deepEqual(s.battle.prepared,{id:'C04',kind:'single',readyAt:92})
      assert.equal(s.battle.ammo,4)
    }
    row.journal=hash(save)
    await writeFile(out+'/'+id+'.json',save)
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])for(const variant of [false,true])await play(...size,variant)
  assert.equal(new Set(report.runs.map(r=>r.journal)).size,1)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
