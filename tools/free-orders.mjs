// BUILD=/tmp/free-prior.html OUT=/tmp/free-before node tools/free-orders.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'results/free-orders'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
const result={sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
const url='http://localhost/play'
async function play(width,height,scale){
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>result.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=s=>p.locator(s+':visible').press('Enter')
  const shot=name=>p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:88})
  const run={width,height,scale}
  result.runs.push(run)
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await use('#newCareer')
  await p.fill('#captainName','Park')
  await use('#choosePatrol')
  await use('[data-war=sweep]')
  run.brief=await p.innerText('#warBrief')
  await use('#sailWar')
  async function inspect(stage){
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.fastForward(100)
    assert.equal(await p.innerText('#clock'),'00:00')
    const task=await p.innerText('#patrolTaskNow')
    const fit=await p.locator('#patrolTaskNow > *').evaluateAll(els=>els.map(el=>[el.scrollWidth,el.clientWidth,el.scrollHeight,el.clientHeight]))
    if(stage==='start')await shot('chart')
    await use('#patrolTaskNow')
    const orders=await p.innerText('#orderDetails')
    if(stage==='start')await shot('orders')
    run[stage]={task,orders,fit}
    assert.match(task,baseline?/Hunt Petrel or Kelda/:/Free patrol · Return at will/)
    assert.match(task,/East exit · Hold 210 s/)
    if(!baseline)assert.match(orders,/Optional targets · Petrel or Kelda/)
    for(const [w,x,h,y] of fit)assert.ok(w<=x&&h<=y)
    await use('#deskClose')
  }
  await inspect('start')
  await p.keyboard.press('Escape')
  await use('[data-act=leaveCareer]')
  await use('[data-act=saveCaptainExit]')
  await p.waitForSelector('#continueCareer:visible')
  await p.reload()
  await use('#continueCareer')
  await inspect('resume')
  assert.deepEqual(run.resume,run.start)
  await use('#headingEdit')
  await p.fill('#heading','20')
  assert.equal(await p.inputValue('#heading'),'20')
  await p.keyboard.press('Escape')
  run.stops=[]
  for(let i=0;i<150&&!await p.isVisible('#nextWar');i++){
    if(await p.isVisible('[data-act=pause].active')){
      run.stops.push([await p.innerText('#clock'),await p.innerText('#patrolTaskNow')])
      await p.keyboard.press('n')
    }
    await p.clock.fastForward(1000)
  }
  run.port=await p.innerText('#panel')
  assert.match(run.port,/Returned via East exit/)
  assert.match(run.port,/No confirmed sinking/)
  assert.match(run.port,/\b0 t confirmed/)
  await use('#nextWar')
  assert.equal(await p.locator('[data-war]:visible').count(),3)
  await p.close()
}
try{
  await play(1440,900,120)
  await play(1920,1080,100)
  assert.deepEqual(result.errors,[])
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(result,null,2)+'\n')
}
