// BUILD=/tmp/before-pickup.html OUT=/tmp/pickup-before node tools/pickup-reach.mjs --baseline
// BUILD=/tmp/before-east.html OUT=/tmp/east-before node tools/pickup-reach.mjs --before-exit
// OUT=/tmp/pickup-after node tools/pickup-reach.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,nextCaptain,saveCaptain} from '../captain-save.js'
import {prepareDeparture} from '../captain-flow.js'
import {mailSite,pierSite} from '../captain-calendar.js'
import {order,step} from '../sim.js'
import {record} from '../single-check.js'
import {respond} from '../combat-watch.js'

const baseline=process.argv.includes('--baseline')
const beforeExit=process.argv.includes('--before-exit')
const out=process.env.OUT||'results/pickup-reach'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=data=>createHash('sha256').update(data).digest('hex')
const report={baseline,beforeExit,sha256:hash(body),runs:[],errors:[],passed:false}
const url='http://localhost/play'
await mkdir(out,{recursive:true})

async function checkpoint(recovery,time=recovery?1195:895){
  const fixture=recovery?'recorder-recovery/reid':'second-patrol/m'
  const {slots}=JSON.parse(await readFile('docs/evidence/'+fixture+'.json','utf8'))
  let raw=Object.values(slots).find(value=>loadCaptain({getItem:()=>value})?.inPort)
  const store={getItem:()=>raw,setItem:(_,value)=>{raw=value}}
  const career=nextCaptain(loadCaptain(store).career,recovery?'recovery':'explore',!recovery)
  const {state:s,inputs}=prepareDeparture(career,true)
  function command(key,value){
    assert.notEqual(order(s,key,value),false)
    record(inputs,s,key,value)
  }
  function advance(time){
    while(!s.result&&s.time<time){step(s);respond(s)}
    assert.equal(s.time,time)
  }
  if(recovery){
    assert.equal(career.seed,10)
    advance(576)
    command('speed',0)
    advance(608)
    assert.equal(s.battle.career.pickup.at,590)
    command('heading',270)
    command('speed',4)
    advance(900)
  }else{
    assert.ok(s.battle.career.larkSailing)
    advance(128)
  }
  command('speed',0)
  advance(time)
  const site=recovery?pierSite:mailSite(895)
  const distance=Math.hypot(s.x-site.x,s.y-site.y)
  assert.ok(distance>site.radius+17*(site.due-s.time))
  assert.ok(saveCaptain(career,s,inputs,raw,store).ok)
  assert.deepEqual(loadCaptain(store).replay.state,s)
  return {raw,site,distance,inputs,time:s.time,helm:[s.targetHeading,s.targetSpeed,s.targetDepth]}
}

// Rounded-up CSS heights measured on the pre-exit build, including wrapped rows.
const heightLimits={
  1440:{pier:524,returned:413,late:469,reload:469,closed:413,clear:413,prior:413,reserved:441,ending:441,reopened:385},
  1920:{pier:441,returned:348,late:418,reload:418,closed:371,clear:348,prior:348,reserved:371,ending:371,reopened:325}
}
function checkRoutes(orders,time,recovery){
  const schedule='East closed 06:30–06:35 UTC'
  const reserved=time>=1800&&time<2100
  const reason=time<904?'Closed · '+(beforeExit?'00:0'+(904-time):'Crossing traffic · '+(904-time)+' s')+' left':
    reserved?'Closed · North Haven traffic · '+(time===1800?'05:00':'00:01')+' left':'Open'
  assert.equal(orders.includes(schedule),time<(beforeExit?2100:1800),orders)
  assert.equal(orders.includes('Later · '),!beforeExit&&time<1800,orders)
  assert.equal(orders.split('North Haven traffic').length-1,Number(reserved))
  assert.equal(orders.includes('Crossing traffic'),!beforeExit&&time<904)
  assert.match(orders,/Traffic resets exit holds\./)
  assert.match(orders,time<=904?/Convoy · Bergen in circle/:/Clear now · Bergen nearby/)
  if(recovery)assert.match(orders,/Alternate · East exit · Hold 210 s · Open/)
  else{
    assert.match(orders,/Alternate · West exit · Hold 210 s/)
    assert.ok(orders.includes(reason),orders)
    if(reason!=='Open')assert.doesNotMatch(orders,/Open/)
  }
  if(!beforeExit){
    assert.equal(orders.split('Return via ').length,2,orders)
    assert.ok(orders.includes('Return via '+(recovery?'West':'East')+' exit · Hold 12 s'),orders)
    const alternate=orders.indexOf('Alternate · ')
    assert.ok(orders.indexOf('Return via ')<alternate&&alternate<orders.indexOf('Traffic resets'))
    if(time<1800)assert.ok(orders.indexOf('Later · '+schedule)>alternate)
  }
  return recovery?'Clear now · Bergen nearby':reason==='Open'?'Traffic clear now':reason
}

async function play(browser,{raw,site,...sample},width,height,scale){
  const id=width+'-'+site.name.replace(' ','-')+(sample.time>=1799?'-'+sample.time:'')
  const run={width,height,scale,site,...sample,journal:hash(raw)}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:raw}]}
  ]}})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  p.on('pageerror',e=>report.errors.push(e.message))
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
  const invitation=site.name==='Lark'?/Take mail within 400 m of Lark by 06:15 UTC/:/Take supplies within 400\s*m of West Pier by 06:20 UTC/
  const cutoff=site.name==='Lark'?'06:15':'06:20'
  const warning=site.name+' out of reach · '+Math.ceil(sample.distance)+' m away · Pickup closes at '+cutoff+' UTC'
  const desk=p.locator('#patrolDesk[data-page=Orders]:visible')
  async function check(time){
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
    assert.deepEqual(await p.evaluate(()=>{
      const [m,s]=document.querySelector('#clock').innerText.split(':').map(Number)
      return {time:m*60+s,helm:['heading','speed','depth'].map(k=>+document.querySelector('#'+k).value)}
    }),{time,helm:sample.helm})
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await p.locator('#continueCareer').press('Enter')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await check(sample.time)
    const recovery=site.name==='West Pier'
    const stages=recovery||baseline?{late:sample.time,closed:site.due+1}:
      sample.time===895?{late:895,reload:895,closed:901,clear:904}:
      sample.time===1799?{prior:1799,reserved:1800}:{ending:2099,reopened:2100}
    let now=sample.time
    run.panels={}
    for(const [stage,time] of Object.entries(stages)){
      if(stage==='reload'){
        await p.reload()
        await p.locator('#continueCareer').press('Enter')
        await p.waitForSelector('#game.patrolShell #map:visible')
        await check(now)
      }
      if(time===now){
        await p.keyboard.press('Space')
        await p.locator('#patrolTaskNow').press('Enter')
      }
      while(now<time){await p.clock.fastForward(1000);now++}
      const orders=run[stage]=await desk.innerText({timeout:3000})
      const q=desk.locator('[data-act=changeLane]')
      const panel=run.panels[stage]=await desk.evaluate(d=>{
        const box=d.getBoundingClientRect(),button=d.querySelector('[data-act=changeLane]').getBoundingClientRect()
        return {height:box.height,qVisible:document.elementFromPoint(button.x+button.width/2,button.y+button.height/2)?.closest('button')?.dataset.act==='changeLane'}
      })
      const compact=await p.innerText('#patrolTaskNow')
      panel.compact=compact
      console.log(id,stage,panel.height)
      await shot(stage)
      await check(time)
      assert.equal(await desk.locator('[data-act=takeMail],[data-act=takeSupplies]').count(),0)
      assert.equal(orders.includes(warning),!baseline&&time<site.due,orders)
      if(!baseline&&recovery&&stage==='late'){
        assert.match(orders,/No pier assist. Deliver the recorder for assignment credit/)
        assert.match(await p.innerText('#patrolTaskNow'),/Hold 12 s at West exit/)
      }
      if(baseline&&stage==='late')assert.match(orders,invitation)
      else assert.doesNotMatch(orders,/Take (mail|supplies) within|(?:Lark|West Pier) · \d+ m away/,orders)
      if(stage==='closed'){
        assert.doesNotMatch(orders,/out of reach|m away|Pickup closes/)
        assert.match(orders,!baseline&&recovery?/Hold 12 s at West exit|Return via West exit · Hold 12 s/:/Return via (East|West) exit/)
      }
      if(!baseline){
        assert.ok(panel.qVisible)
        assert.equal(await q.innerText(),'Compare exits [Q]')
        const limit=heightLimits[width][recovery?(stage==='late'?'pier':'returned'):stage]
        assert.ok(panel.height<=limit,id+' '+stage+' grew to '+panel.height+' px')
        panel.status=checkRoutes(orders,time,recovery)
        if(stage==='late'&&!recovery||time===Object.values(stages).at(-1)){
          await p.keyboard.press('Escape')
          assert.ok(await p.locator('#patrolTaskNow').isVisible())
          assert.equal(await p.innerText('#patrolTaskNow'),compact)
          assert.match(compact,recovery?/Hold 12 s at West exit/:time===1800?/Use West or wait 05:00/:/Return via East exit · 12 s/)
          await p.keyboard.press('q')
          panel.compare=await p.locator('#panel[open]').innerText({timeout:3000})
          assert.ok(panel.compare.includes(panel.status),panel.compare)
          await check(now)
          await shot(stage+'-compare')
        }
        if(stage==='reload')assert.equal(orders,run.late)
      }
    }
  }catch(error){
    await shot('failure')
    throw error
  }finally{await p.close()}
}

const fixtures=await Promise.all([checkpoint(true),checkpoint(false),...(baseline?[]:[checkpoint(false,1799),checkpoint(false,2099)])])
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  report.browser=browser.version()
  for(const size of [[1440,900,120],[1920,1080,100]])
    for(const fixture of fixtures)await play(browser,fixture,...size)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
