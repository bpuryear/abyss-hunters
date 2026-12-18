// #397 #38. Compare public orders, Weapons and Briefing from the same saved patrol.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'
const out=process.env.OUT||'results/live-brief',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const baseline=process.argv.includes('--baseline')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,sha256:hash(body),runs:[],errors:[],passed:false,browser:browser.version()}
await mkdir(out,{recursive:true})
const saves={clear:'live-brief/second-clear',abort:'live-brief/second-withdraw',secondary:'live-brief/second-loss',withdraw:'reid-yard/173',hold:'reid-yard/pump-returning',loss:'secondary-target/1440-sunk',empty:'faslane-stand-down/empty-active',sub:'reid-yard/1440-pump-reloaded'}
async function check(name,width,height,scale){
  const raw=(await readFile('docs/evidence/'+saves[name]+'.json','utf8')).trim()
  const s=loadCaptain({getItem:()=>raw}).replay.state
  const row={name,width,height,scale,time:s.time,save:hash(raw)}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+name+'-'+stage+'.jpg',quality:89})
  try{
    await p.goto(url)
    await use('#continueCareer')
    row.clock=await p.innerText('#clock')
    await use('#ownWeapons')
    row.weapons=await p.innerText('#weaponDrawer')
    row.drawerOverflow=await p.locator('#weaponDrawer').evaluate(el=>el.scrollHeight-el.clientHeight)
    await shot('weapons')
    await use('#closeWeapons')
    row.weaponFocus=await p.evaluate(()=>document.activeElement.id)
    await use('#patrolTaskNow')
    row.task=await p.innerText('#orderDetails')
    await use('#patrolDesk [data-act=brief]')
    row.brief=await p.innerText('#panel')
    row.objective=await p.innerText('.warInstructions dd')
    row.stock=await p.innerText('.warInstructions dd:nth-of-type(2)')
    row.overflow=await p.locator('#panel').evaluate(el=>el.scrollHeight-el.clientHeight)
    await shot('brief')
    console.log(name,width,row.overflow)
    await p.keyboard.press('Escape')
    row.briefFocus=await p.evaluate(()=>document.activeElement.dataset.act)
    assert.equal(await p.innerText('#clock'),row.clock)
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
    if(baseline)return
    assert.equal(row.weaponFocus,'ownWeapons')
    assert.equal(row.briefFocus,'brief')
    assert.equal(row.drawerOverflow,0)
    assert.ok(row.weapons.includes('Objective · '+row.objective),row.weapons)
    assert.ok(row.weapons.includes(row.stock.match(/1 VLS round \([^)]+\)/)[0]),row.weapons)
    assert.match(row.stock,/1 VLS round \((No eligible target|Kelda sunk|Kelda under repair|Hold fire)\)/)
    if(name==='withdraw')assert.match(row.brief,/Helicopter still hunting/)
    if(['abort','hold'].includes(name))assert.doesNotMatch(row.brief,/still hunting|still incoming/)
    assert.equal(row.overflow,0)
    if(['hold','withdraw','abort'].includes(name)){
      assert.match(row.weapons,/Launches locked until port/i)
      assert.match(row.brief,/Hold fire until port/i)
    }
    if(['hold','withdraw','empty','abort','clear'].includes(name))assert.doesNotMatch(row.brief,/Prepare a round|VLS can damage|Request a report/)
    if(['secondary','loss'].includes(name)){
      assert.match(row.brief,/Kelda confirmed sunk/)
      assert.match(row.brief,/Two Single hits/)
    }
    if(name==='clear')assert.match(row.brief,/All listed targets confirmed sunk/)
    if(['hold','withdraw','abort'].includes(name))assert.doesNotMatch(row.brief+row.task,/Heavy upgrade available/)
    if(['loss','sub','secondary'].includes(name)){
      assert.match(row.brief,/Petrel · Torpedoes only/)
      assert.doesNotMatch(row.brief,/VLS can damage Kelda/)
    }
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])for(const name of Object.keys(saves))await check(name,...size)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
