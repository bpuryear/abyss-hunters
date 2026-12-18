// #397. Resume one second before the impact, then reopen the saved Watch.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const prior=process.argv.includes('--prior'),out=process.env.OUT||'results/tern-release'
const url='http://localhost/play',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=v=>createHash('sha256').update(v).digest('hex')
const report={prior,sha256:hash(body),runs:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
async function run(width,height,scale,hit){
  const raw=(await readFile('docs/evidence/tern-release/tern-'+hit+'.json','utf8')).trim()
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  const row={width,height,scale,hit}
  report.runs.push(row)
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const pause='[data-act=pause]'
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+hit+'-'+stage+'.jpg',quality:90})
  async function watch(){
    await p.keyboard.press('k')
    await p.waitForSelector('#allLog:visible')
    return p.locator('#allLog [data-time="'+hit+'"]').allInnerTexts()
  }
  try{
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await use('#continueCareer')
    await use(pause)
    await p.clock.fastForward(1000)
    if(!await p.isVisible(pause+'.active'))await use(pause)
    row.clock=await p.innerText('#clock')
    row.lines=await watch()
    const warning=p.locator('#allLog [data-time="'+hit+'"]').filter({hasText:'Possible torpedo'})
    row.warning=await warning.evaluate(el=>{
      const range=document.createRange()
      range.selectNodeContents(el)
      const area=el.parentElement.getBoundingClientRect()
      return [...range.getClientRects()].map(r=>({top:r.top-area.top,bottom:area.bottom-r.bottom}))
    })
    await shot('watch')
    if(!prior){
      assert.equal(await warning.innerText(),'Sonar · Possible torpedo.')
      assert.equal(row.warning.length,1)
      assert.ok(row.warning[0].top>=0&&row.warning[0].bottom>=0,JSON.stringify(row.warning))
      assert.match(await p.innerText('#crewCall'),/Unconfirmed/)
    }
    console.log(width,hit,row.clock,row.lines)
    const expected=prior||hit<120?'Tern inbound · East exit.':'Tern weighing anchor for East exit.'
    assert.equal(row.lines.filter(line=>line.startsWith(expected)).length,1)
    assert.equal(row.lines.filter(line=>line.includes('Possible torpedo')).length,1)
    assert.equal(row.lines.filter(line=>line.includes('Tern at anchor')).length,Number(hit===120))
    await p.keyboard.press('Escape')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
    row.saved=hash(saved)
    const {state:s}=loadCaptain({getItem:()=>saved}).replay
    assert.equal(s.time,hit)
    row.sweep=s.battle.sweep
    row.incoming=s.battle.incoming.id
    assert.equal(row.incoming,'incoming-'+hit)
    assert.equal(s.battle.response,null)
    await p.reload()
    await use('#continueCareer')
    assert.deepEqual(await watch(),row.lines)
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])for(const hit of [120,119,121])await run(...size,hit)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
