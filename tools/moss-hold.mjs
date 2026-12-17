// BUILD=/tmp/hold-old.html OUT=/tmp/moss-before node tools/moss-hold.mjs --baseline
// OUT=/tmp/moss-after node tools/moss-hold.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,saveWar} from '../captain-save.js'
import {moss,until} from '../test-support/moss.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/moss-hold'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=v=>createHash('sha256').update(v).digest('hex')
const {s,inputs}=moss(true)
assert.deepEqual(s.battle.career.engagements,[{id:'C05',sunkAt:72}])
until(s,1207)
const storage={getItem(){return this.raw??null},setItem(k,v){this.raw=v}}
assert.ok(saveWar({version:2,name:'Moss',seed:7},[],s,inputs,null,storage).ok)
const report={baseline,sha256:hash(body),seed:JSON.parse(storage.raw),events:[],runs:[],errors:[]}
for(const time of [1208,1264,1377]){
  until(s,time)
  report.events.push({time,goal:s.goal.name,hold:s.goal.hold,seconds:s.battle.plan.seconds,report:s.battle.report})
}
await mkdir(out,{recursive:true})
const url='http://localhost/watch'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  for(const [width,height] of [[1440,900],[1920,1080]]){
    const run={width,height}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:captainKey,value:storage.raw}]}
    ]}})
    p.setDefaultTimeout(8000)
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const start=new Date('2026-01-01')
    const use=selector=>p.locator(selector+':visible').press('Enter')
    const press=k=>p.keyboard.press(k)
    const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
    const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
    async function inspect(stage){
      await p.clock.fastForward(200)
      const check=run[stage]={clock:await p.innerText('#clock'),hint:await p.innerText('#hintText'),
        heading:await p.inputValue('#heading'),speed:await p.inputValue('#speed'),depth:await p.inputValue('#depth')}
      await shot(stage)
      assert.equal(check.clock,'20:08')
      assert.ok(await p.isVisible('[data-act=pause].active'))
      await use('#patrolTaskNow')
      assert.equal(await p.getAttribute('#patrolDesk','data-page'),'Orders')
      check.orders=await p.innerText('#patrolDesk')
      await shot(stage+'-orders')
      await use('#deskClose')
      await press('q')
      await p.clock.fastForward(200)
      check.review=await p.innerText('#panel[open] #passageReview')
      await shot(stage+'-compare')
      await press('Escape')
    }
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    await press('n')
    await inspect('paused')
    await press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await slot()
    run.saved=hash(saved)
    await p.reload()
    await use('#continueCareer')
    await inspect('restored')
    assert.equal(await slot(),saved)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}

assert.deepEqual(report.events.map(e=>e.seconds),[0,0,1])
assert.equal(report.events.at(-1).report,'Unidentified vessel off station · East exit.')
for(const {paused,restored} of report.runs){
  assert.equal(paused.hint,'PAUSED · Unidentified vessel holds East exit.')
  if(!baseline)assert.match(restored.hint,/Blocked · Clearance unknown/)
  assert.equal(restored.orders,paused.orders)
  assert.equal(restored.review,paused.review)
  for(const check of [paused,restored]){
    assert.deepEqual([check.clock,check.heading,check.speed,check.depth],['20:08','20','9','38'])
    assert.match(check.orders,/Return via East exit · Booked · Hold 90 s/)
    assert.match(check.orders,/West exit · Hold 210 s · Clear now/)
    assert.match(check.review,/East exit\s+ETA 21:04/)
    assert.match(check.review,/East exit booked at 06:01:12 UTC/)
    assert.doesNotMatch(check.hint+check.orders+check.review,/\bTern\b|22:57|169 s|C0[0-9]/i)
    if(baseline){
      assert.match(check.orders,/Hold 90 s · Open/)
      assert.match(check.review,/Traffic clear now\s+◆ Possible finish 22:33/)
    }else{
      assert.match(check.orders,/Hold 90 s\s+Blocked · Clearance unknown/)
      assert.match(check.review,/ETA 21:04\s+Blocked · Clearance unknown/)
      assert.doesNotMatch(check.review,/Traffic clear now|Possible finish|22:33/)
    }
  }
}
