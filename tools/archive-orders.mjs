// Restore the same Brake at W1 order under both original Open ocean versions.
import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const out=process.env.OUT||'results/archive-orders'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
const report={sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
try{
  for(const [version,check] of [[1,2775980155],[2,869721146]]){
    const raw=JSON.stringify([version,42,0,[[0,'ocean',0],[0,'waypoint',[200,350,'stop']]],check])
    const run={version,raw}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width:960,height:540},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:raw}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const act=name=>p.locator('[data-act='+name+']:visible')
    const mode=()=>p.innerText('#helmMode')
    const tools=async()=>{
      await p.click('#stationsToggle')
      await p.getByRole('button',{name:'Chart tools',exact:true}).click()
      await act('direct').click()
      await p.waitForSelector('#detourPreview')
    }
    const load=async()=>{
      await p.goto(url)
      await act('continueBattle').click()
      await p.waitForSelector('#game.patrolShell [data-act=pause].active')
      assert.match(await mode(),/W1/)
    }
    await load()
    run.start=await mode()
    await tools()
    await p.keyboard.press('Escape')
    assert.equal(await mode(),run.start)
    if(await p.isVisible('#patrolDesk'))await p.keyboard.press('Escape')
    await tools()
    await act('confirmDetour').click()
    run.direct=await mode()
    assert.match(run.direct,/Auto.*East exit/)
    if(await p.isVisible('#patrolDesk'))await p.keyboard.press('Escape')
    await p.click('#patrolTaskNow')
    await act('guide').click()
    run.release=await mode()
    assert.match(run.release,/Manual/)
    if(!await p.isVisible('#patrolDesk'))await p.click('#patrolTaskNow')
    await act('changeLane').click()
    run.west=await mode()
    assert.match(run.west,/Auto.*West exit/)
    assert.ok(!await p.isVisible('#panel'))
    assert.equal(await p.innerText('#clock'),'00:00')
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw)
    await load()
    assert.equal(await mode(),run.start)
    console.log(run)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
