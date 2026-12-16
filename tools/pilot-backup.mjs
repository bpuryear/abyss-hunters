// BUILD=/tmp/backup176.html OUT=/tmp/pt-backup-old node tools/pilot-backup.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/pilot-backup'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const fixtures=JSON.parse(await readFile('docs/evidence/pilot-setup/pilot-save.json','utf8'))
const key='abyss.single.1',broken='[15,512345'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),
  fixtures:fixtures.sha256,broken,runs:[],errors:[],losses:[]}
async function check(watch,action){
  const seed=watch==='A'?512345145:512345241
  const {saved,launch,viewport,scale}=fixtures.runs.find(f=>f.seed===seed&&f.viewport.width===(watch==='A'?960:1280))
  const run={watch,seed,action,saved,viewport,scale}
  report.runs.push(run)
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[
      {name:'options',value:JSON.stringify({scale})},{name:key,value:broken},{name:key+'.backup',value:saved}
    ]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+start+60000))
  const press=k=>p.keyboard.press(k),tick=ms=>p.clock.fastForward(ms)
  const paused=()=>p.isVisible('[data-act=pause].active')
  const done=()=>p.isVisible('#singleReview summary')
  async function sample(stage){
    const slots=await p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'.backup')],key)
    assert.deepEqual(slots,[broken,saved])
    await p.screenshot({path:out+'/'+watch+'-'+stage+'.jpg',quality:81})
  }
  async function tabTo(id){
    const button=p.locator('[data-act='+id+']:visible')
    assert.ok(await button.isVisible(),id)
    for(let n=0;n<20;n++){
      if(await button.evaluate(el=>el===document.activeElement&&el.matches(':focus-visible')))return n
      await press('Tab')
    }
    assert.fail('Cannot Tab to '+id)
  }
  async function chart(stage,orders){
    await tick(100)
    assert.ok(await p.isVisible('#game.patrolShell #map'))
    const data=run[stage]=await p.evaluate(()=>({
      time:document.querySelector('#clock').innerText,task:document.querySelector('#patrolTaskNow').innerText,
      orders:['heading','speed','depth'].map(id=>+document.getElementById(id).value)
    }))
    await sample(stage)
    assert.ok(await paused())
    assert.equal(data.time,'10:43')
    assert.deepEqual(data.orders,orders)
    assert.match(data.task,/East exit/)
  }
  run.titleTabs=await tabTo('continueBattle')
  run.title=await p.innerText('#home')
  assert.match(run.title,/Backup · Sable.*10:43 elapsed/s)
  if(!baseline){
    const notice=p.locator('#backupNotice')
    run.notice=await notice.innerText()
    assert.equal(run.notice,'Manual save · Checkpoint data is damaged.')
    assert.ok(await notice.evaluate(el=>{
      const r=el.getBoundingClientRect()
      return el.checkVisibility()&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&
        el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1
    }))
  }
  await sample('title')
  if(!run.title.includes('Manual save · Checkpoint data is damaged.'))report.losses.push(watch+' missing damaged primary explanation')
  await press('Enter')
  await chart('restored',launch.orders)
  for(let n=0;n<25&&!await done();n++){
    await press('n')
    await tick(100)
    for(let i=0;i<80&&!await done()&&!await paused();i++)await tick(1000)
  }
  run.end=await p.innerText('#clock')
  run.result=await p.innerText('#panel')
  assert.ok(await done())
  assert.ok(run.result.includes('Pilot transfer · Watch '+watch))
  assert.equal(run.result.includes('Patrol complete'),watch==='A')
  assert.equal(run.end.slice(0,5),watch==='A'?'21:44':'22:00')
  run.resultTabs=await tabTo(action)
  await sample('result')
  await press('Enter')
  const next=action==='retryPilot'?seed:watch==='A'?512345241:512345145
  await chart('again',fixtures.runs.find(f=>f.seed===next).launch.orders)
  run.slotsUnchanged=true
  console.log(watch,run.titleTabs,run.end,run.resultTabs,action,run.again)
  await p.close()
}
try{
  await check('A','otherPilot')
  await check('B','retryPilot')
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=!report.losses.length
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
