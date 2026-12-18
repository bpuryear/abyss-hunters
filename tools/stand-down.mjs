// #413. A report is a read-only view. Only explicit sailing may write the second row.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/stand-down',url='http://localhost/play'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,sha256:hash(body),browser:browser.version(),runs:[],errors:[],passed:false}
async function run(name,width,height,scale){
  const fixture=async path=>(await readFile('docs/evidence/'+path+'.json','utf8')).trim()
  const raw=await fixture('sable-next-hunt/'+name)
  const frozen=stage=>fixture('faslane-stand-down/'+name+'-'+stage)
  const first=loadCaptain({getItem:()=>raw}).reports[0]
  const tonnes=name==='empty'?'3,200':'8,400'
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
  const focus=async id=>assert.equal(await p.evaluate(()=>document.activeElement.id),id)
  async function capture(stage){
    row[stage]=await p.innerText('#panel')
    await shot(stage)
    row[stage+'Overflow']=await p.locator('#panel').evaluate(el=>el.scrollHeight-el.clientHeight)
    console.log(name,width,stage,row[stage+'Overflow'])
    assert.equal(await save(),raw)
  }
  try{
    await p.goto(url)
    await p.focus('#continueCareer')
    row.title=await p.innerText('#menuHint')
    await use('#continueCareer')
    await capture('port')
    if(baseline){
      assert.equal(await p.locator('#operationReport').count(),0)
      return
    }
    await focus('operationReport')
    assert.match(row.title,/Standing down at Faslane/)
    assert.match(row.port,/under repair · No further assignment/)
    assert.ok(row.port.includes(tonnes+' t confirmed'))
    assert.equal(row.portOverflow,0)
    await use('#operationReport')
    await focus('reportBack')
    await capture('report')
    assert.equal(row.reportOverflow,0)
    assert.match(row.report,/Operation report/i)
    assert.ok(row.report.includes(first.stamp.toUpperCase()))
    assert.ok(row.report.includes(tonnes+' t confirmed'))
    assert.match(row.report,/Sable service/)
    assert.match(row.port,/Preview free patrol/i)
    assert.ok(row.report.includes('Ready 18 Jun '+(name==='empty'?'08:15:15':'08:14:27')+' UTC'))
    assert.match(row.report,/Optional free patrol · Sail 19 Jun 06:00:00 UTC · 24 h at sea/)
    assert.doesNotMatch(row.report,/Wait for scheduled sailing|Sail immediately/)
    assert.doesNotMatch(row.report,/route clear|Operation ended|New orders await/)
    if(width===1440)await use('#reportBack')
    else await p.keyboard.press('Escape')
    await focus('operationReport')
    assert.equal(await save(),raw)
    await use('#operationReport')
    await use('#newCampaignWar')
    await p.fill('#captainName','Reid')
    await use('#choosePatrol')
    await use('#sailWar')
    await focus('keepCareer')
    if(width===1440)await use('#keepCareer')
    else await p.keyboard.press('Escape')
    await use('#warBack')
    await use('#panel [data-act=close]')
    await focus('newCampaignWar')
    assert.equal(await p.innerText('#panel'),row.report)
    assert.equal(await save(),raw)
    await p.reload()
    await use('#continueCareer')
    assert.equal(await p.innerText('#panel'),row.port)
    await use('#nextWar')
    await capture('preview')
    assert.equal(row.previewOverflow,0)
    assert.match(row.preview,/Orders preview/i)
    assert.match(row.preview,/Sail · 19 June 1984 · 06:00:00 UTC/i)
    assert.match(row.preview,/Accept and sail skips to departure/)
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.war),'sweep')
    await use('#warBack')
    await focus('nextWar')
    assert.equal(await save(),raw)
    row.afterCancel=hash(await save())
    await use('#nextWar')
    await use('#sailWar')
    await p.waitForSelector('#map:visible')
    assert.equal(await save(),await frozen('active'))
    row.departed=hash(await save())
    const complete=await frozen('complete')
    await p.evaluate(([key,value])=>localStorage.setItem(key,value),[captainKey,complete])
    await p.reload()
    await use('#continueCareer')
    await focus('newCampaignWar')
    row.completed=await p.innerText('#panel')
    assert.ok(row.completed.includes(tonnes+' t confirmed'))
    assert.doesNotMatch(row.completed,/No further assignment/)
    assert.equal(await save(),complete)
  }catch(error){
    await shot('failure')
    throw error
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]]){
    for(const name of ['empty','empty-reverse'])await run(name,...size)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
