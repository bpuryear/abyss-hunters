// #397 #22. Switching contacts cannot change Sable's authority to fire.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/sable-hold',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const baseline=process.argv.includes('--baseline')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,sha256:hash(body),browser:browser.version(),runs:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
async function run(width,height,scale,name){
  const raw=await readFile('docs/evidence/withdrawal-credit/'+name+'.json','utf8')
  const row={width,height,scale,name,original:hash(raw)}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1920?p.click(q):p.locator(q+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+name+'-'+stage+'.jpg',quality:88})
  async function inspect(){
    const bank=p.locator('#ownWeapons')
    const visible=await p.isVisible('#ownWeapons small')
    assert.equal(visible,!baseline)
    if(visible){
      assert.equal(await bank.locator('small').innerText(),'Hold fire')
      assert.ok(await bank.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1))
    }
    if(!await p.isVisible('#weaponDrawer'))await use('#ownWeapons')
    assert.ok(!await p.isVisible('[data-act=fire]:enabled'))
    assert.equal(await p.locator('#weaponDrawer [data-act^=prepare]:visible:enabled').count(),0)
    if(!baseline)assert.equal((await p.innerText('#weaponDrawer')).match(/Launches locked until port/g)?.length,1)
    const objective=await p.innerText('#weaponObjective')
    if(name==='raider-out-end')assert.match(objective,baseline?/Target sunk/:/Kelda sunk/)
    return {bank:await bank.innerText(),objective,target:await p.innerText('#weaponTarget'),note:await p.innerText('#tubeNote')}
  }
  try{
    await p.goto(url)
    await use('#continueCareer')
    row.kelda=await inspect()
    assert.match(row.kelda.note,name.endsWith('after')?/in water/:name.includes('ready')?(baseline?/Damaged · 01:12/:/Kelda damaged at 01:12/):/Confirmed sunk · 02:53/)
    await shot('kelda')
    if(name.endsWith('after'))return
    await use('#closeWeapons')
    await use('#contactToggle')
    await use('#unitList [data-unit=C06]')
    row.other=await inspect()
    assert.doesNotMatch(row.other.target,/Kelda/)
    assert.equal(row.other.note,baseline?'Attack abandoned · Hold fire until port':'Sable · Launches locked until port')
    await shot('other')
    await use('#closeWeapons')
    if(await p.isVisible('#deskClose'))await use('#deskClose')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
    row.saved=hash(saved)
    const replay=value=>loadCaptain({getItem:()=>value}).replay
    assert.deepEqual(replay(saved).inputs,[...replay(raw).inputs,[173,'select','C06']])
    await p.reload()
    await use('#continueCareer')
    assert.deepEqual(await inspect(),row.other)
    console.log(width,name,row.other)
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])
    for(const name of ['raider-out-end','raider-ready-end','wolf-out-after'])await run(...size,name)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
