// BUILD=/tmp/before-pickup.html OUT=/tmp/pickup-before node tools/pickup-reach.mjs --baseline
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
const out=process.env.OUT||'results/pickup-reach'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=data=>createHash('sha256').update(data).digest('hex')
const report={baseline,sha256:hash(body),runs:[],errors:[],passed:false}
const url='http://localhost/play'
await mkdir(out,{recursive:true})

async function checkpoint(recovery){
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
  advance(recovery?1195:895)
  const site=recovery?pierSite:mailSite(s.time)
  const distance=Math.hypot(s.x-site.x,s.y-site.y)
  assert.ok(distance>site.radius+17*(site.due-s.time))
  assert.ok(saveCaptain(career,s,inputs,raw,store).ok)
  assert.deepEqual(loadCaptain(store).replay.state,s)
  return {raw,site,distance,inputs,time:s.time,helm:[s.targetHeading,s.targetSpeed,s.targetDepth]}
}

async function play(browser,{raw,site,...sample},width,height,scale){
  const id=width+'-'+site.name.replace(' ','-')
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
    await p.keyboard.press('Space')
    await p.locator('#patrolTaskNow').press('Enter')
    const recovery=site.name==='West Pier'
    for(const stage of ['late','closed']){
      if(stage==='closed'){
        for(let i=0;i<6;i++)await p.clock.fastForward(1000)
      }
      const orders=run[stage]=await desk.innerText({timeout:3000})
      await shot(stage)
      await check(stage==='late'?sample.time:site.due+1)
      assert.equal(await desk.locator('[data-act=takeMail],[data-act=takeSupplies]').count(),0)
      assert.equal(orders.includes(warning),!baseline&&stage==='late',orders)
      if(!baseline&&recovery&&stage==='late'){
        assert.match(orders,/No pier assist. Deliver the recorder for assignment credit/)
        assert.match(await p.innerText('#patrolTaskNow'),/Hold 12 s at West exit/)
      }
      if(baseline&&stage==='late')assert.match(orders,invitation)
      else assert.doesNotMatch(orders,/Take (mail|supplies) within|(?:Lark|West Pier) · \d+ m away/,orders)
      if(stage==='closed'){
        assert.doesNotMatch(orders,/out of reach|m away|Pickup closes/)
        assert.match(orders,!baseline&&recovery?/Hold 12 s at West exit/:/Return via (East|West) exit/)
      }
    }
    console.log(id,sample.distance,run.late)
  }catch(error){
    await shot('failure')
    throw error
  }finally{await p.close()}
}

const fixtures=await Promise.all([checkpoint(true),checkpoint(false)])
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
