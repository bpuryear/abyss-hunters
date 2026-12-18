// #397. Restore first-patrol returns, inspect Free patrol, sail and reload.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/next-hunt',url='http://localhost/play'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,sha256:hash(body),browser:browser.version(),runs:[],errors:[],passed:false}
async function run(name,expected,width,height,scale){
  const source=name==='retained'?'sable-stores/retained':name.startsWith('empty')||name==='petrel'?'sable-next-hunt/'+name:'faslane-service/1440-'+name+'-port'
  const raw=(await readFile('docs/evidence/'+source+'.json','utf8')).trim()
  const first=loadCaptain({getItem:()=>raw})
  assert.equal(first.reports.length,1)
  assert.ok(first.reports[0].exit)
  const rule=expected.includes('Kelda')?'Kelda only':first.reports[0].sunk.includes('C05')?'Kelda sunk':'Kelda under repair'
  const row={name,width,height,scale,initial:hash(raw)}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+name+'-'+stage+'.jpg',quality:89})
  const save=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  try{
    await p.goto(url)
    await use('#continueCareer')
    row.port=await p.innerText('#panel')
    if(!baseline&&expected.length){
      const service=await p.innerText('.warService')
      assert.ok(service.includes(first.reports[0].heavySpent?'Heavy upgrade spent':'Weapons → Heavy · Firing uses your last upgrade + 1 torpedo'),service)
      assert.doesNotMatch(await p.innerText('.warOrders > p:last-of-type'),/Heavy/)
    }
    await use('#nextWar')
    await use('[data-war=sweep]')
    if(name==='retained')assert.match(await p.innerText('#panel'),/Heavy unused · No eligible target/)
    row.brief=await p.innerText('#warBrief')
    row.vls=await p.innerText('#verticalOrder')
    row.overflow=await p.locator('#panel').evaluate(el=>el.scrollHeight-el.clientHeight)
    console.log(name,width,row.brief,row.vls,row.overflow)
    await shot('board')
    assert.equal(await save(),raw)
    await use('#sailWar')
    await p.waitForSelector('#map:visible')
    const saved=await save()
    row.saved=hash(saved)
    const next=loadCaptain({getItem:()=>saved})
    assert.deepEqual(next.reports,first.reports)
    const s=next.replay.state
    assert.equal(s.battle.career.mission,'sweep')
    assert.deepEqual(s.contacts.filter(v=>['C04','C05'].includes(v.id)).map(v=>v.name).sort(),[...expected].sort())
    await p.reload()
    await use('#continueCareer')
    await use('#ownWeapons')
    const round=kind=>p.locator('[data-act=prepare'+kind+']')
    row.weapons=await p.innerText('#weaponDrawer')
    row.vlsEnabled=await round('Vls').isEnabled()
    row.singleEnabled=await round('Single').isEnabled()
    row.heavyEnabled=await round('Heavy').isEnabled()
    await shot('weapons')
    assert.equal(await save(),saved)
    if(!baseline){
      assert.equal(row.vlsEnabled,expected.includes('Kelda'))
      assert.equal(row.singleEnabled,expected.length>0)
      assert.equal(row.heavyEnabled,expected.length>0&&!first.reports[0].heavySpent)
      assert.match(row.weapons,/1 VLS round/)
      if(!row.vlsEnabled)assert.equal(await round('Vls').innerText(),'VLS · '+rule.replace('Kelda','Only target'))
      if(!expected.length)assert.match(row.weapons,/No eligible targets/)
      assert.equal(await p.locator('#weaponDrawer').evaluate(el=>el.scrollHeight-el.clientHeight),0)
    }
    await p.keyboard.press('Escape')
    row.weaponFocus=await p.evaluate(()=>document.activeElement.id)
    await use('#patrolTaskNow')
    row.task=await p.innerText('#patrolTaskNow')
    row.orders=await p.innerText('#orderDetails')
    if(name==='retained')await shot('orders')
    await use('#patrolDesk [data-act=brief]')
    row.instructions=await p.innerText('#panel')
    row.objective=await p.innerText('.warInstructions dd')
    row.stock=await p.innerText('.warInstructions dd:nth-of-type(2)')
    row.briefOverflow=await p.locator('#panel').evaluate(el=>el.scrollHeight-el.clientHeight)
    await shot('brief')
    await p.keyboard.press('Escape')
    row.briefFocus=await p.evaluate(()=>document.activeElement.dataset.act)
    assert.equal(await p.innerText('#clock'),'00:00')
    assert.equal(await save(),saved)
    if(!baseline){
      assert.ok(row.orders.includes(row.stock),row.orders+' vs '+row.stock)
      if(name==='retained')assert.match(row.stock,/Heavy upgrade retained/)
      assert.equal(row.overflow,0)
      assert.equal(row.briefOverflow,0)
      assert.equal(row.weaponFocus,'ownWeapons')
      assert.equal(row.briefFocus,'brief')
      assert.ok(row.weapons.includes('Objective · '+row.objective),row.weapons)
      assert.ok(row.weapons.includes(row.stock.match(/1 VLS round \([^)]+\)/)[0]),row.weapons)
      assert.ok(row.stock.includes('1 VLS round ('+rule+')'),row.stock)
      assert.ok(row.vls.startsWith('VLS · '+rule),row.vls)
      for(const text of [row.brief,row.orders,row.instructions]){
        for(const ship of ['Petrel','Kelda'])assert.equal(text.replace('('+rule+')','').includes(ship),expected.includes(ship),text)
        if(!expected.length)assert.match(text,/No listed targets · Weapons cannot fire/)
        assert.doesNotMatch(text,/Patrol complete/)
      }
      assert.equal(row.vls.includes('Can damage Kelda'),expected.includes('Kelda'))
      if(!expected.length)assert.doesNotMatch(row.instructions,/Prepare a round/)
    }
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]]){
    await run('retained',[],...size)
    if(process.argv.includes('--retained'))continue
    for(const [name,targets] of [['empty',[]],['damaged',['Petrel']],['sunk',['Petrel']],['petrel',['Kelda']],['no-fire',['Petrel','Kelda']],['empty-reverse',[]]])await run(name,targets,...size)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
