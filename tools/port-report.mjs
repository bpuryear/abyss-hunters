// npm run build && npm run offline && OUT=/tmp/port-check node tools/port-report.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,nextCaptain,settleCaptain} from '../captain-save.js'
import {prepareDeparture} from '../captain-flow.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const diversion=process.argv.includes('--diversion')
const out=process.env.OUT||(diversion?'results/port-diversion':'results/port-report')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const fixture=async name=>JSON.parse(await readFile('docs/evidence/'+name+'.json'))
const cases=[]
for(const {id,first,second} of (await fixture('command-evidence/report')).cases){
  cases.push([id+'-first',first])
  if(second)cases.push([id+'-second',second])
}
const yard=await fixture('faslane-yard/report')
cases.push(['early',(await fixture('port-relief/after')).runs[0].raw],
  ['repair',yard.runs[0].raw],['delay',yard.runs[2].raw])

// Repeat the two real Morrow deliveries from tools/survey-pier.mjs.
const {port}=await fixture('morrow-history/report')
// The diversion comparison uses the two 9 kn routes from captain-estimates.test.js.
if(diversion)cases.length=0
for(const volunteer of [false,true]){
  let raw=port
  const storage={getItem:()=>raw,setItem:(_,value)=>{raw=value}}
  const career=nextCaptain(loadCaptain(storage).career,volunteer?'explore':'survey',volunteer)
  const {state:s}=prepareDeparture(career)
  function advance(to){
    while(!s.result&&s.time<to){step(s);respond(s)}
  }
  if(!volunteer)order(s,'heading',22)
  advance(480)
  if(volunteer)order(s,'volunteerSurvey')
  order(s,'speed',0)
  advance(550)
  if(!diversion||volunteer){
    order(s,'heading',255)
    order(s,'speed',9)
    advance(960)
    assert.ok(order(s,'takeSupplies'))
  }
  if(diversion){
    if(!volunteer)order(s,'selectExit')
    order(s,'guide')
    order(s,'speed',9)
  }else{
    order(s,'heading',43)
    order(s,'speed',16)
  }
  advance(2700)
  assert.ok(settleCaptain(career,s,port,storage).ok)
  if(diversion){
    assert.equal(s.time,volunteer?2111:1998)
    cases.push([volunteer?'reopened':'closed',raw])
    continue
  }
  const evidence=await fixture(volunteer?'volunteer-pier/report':'survey-pier/returns')
  assert.deepEqual(loadCaptain(storage).career.secondReport,{...evidence.runs.find(r=>r.take&&r.result.suppliesAt).result,exit:'East'})
  cases.push([volunteer?'volunteer':'survey',raw])
}

function inspect(panel){
  const report=panel.querySelector('#portReport'),issues=[]
  for(const el of [panel,...panel.querySelectorAll('*')]){
    if(!el.clientWidth||!el.clientHeight)continue
    const r=el.getBoundingClientRect(),style=getComputedStyle(el)
    if(r.left<0||r.top<0||r.bottom>innerHeight||r.right>innerWidth||
      el.scrollWidth>el.clientWidth+1&&style.overflowX!=='visible'||
      el.scrollHeight>el.clientHeight+1&&style.overflowY!=='visible')
      issues.push(el.id||el.tagName)
    if(el.matches('button')&&!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
      issues.push(el.id+' covered')
  }
  const read=id=>report.querySelector('#'+id).innerText
  return {text:panel.innerText,outcome:read('portOutcome'),next:read('portNext'),world:read('portWorld'),
    actions:Array.from(report.querySelectorAll('button'),b=>b.id),issues}
}

function check({text,outcome,next,world},career){
  const first=career.portReport,second=career.secondReport
  assert.doesNotMatch(text,/ceasefire|accord|war ended/i)
  assert.match(world,/North Haven/i)
  assert.match(world,/06:20/)
  if(!second&&first.time<1200){
    assert.match(world,/forecast/i)
    assert.doesNotMatch(text,/closed|through Thursday|cancelled|Lark took/i)
  }else assert.match(world,/closed/i)
  if(second){
    if(second.reportedAt)assert.match(outcome,/West exit reserved for Morrow 06:37–06:39 UTC/)
    if(diversion){
      assert.match(world,second.time<2100?/19 June · Diverted traffic has closed East until 06:35 UTC/:/19 June · East reopened at 06:35 UTC/)
      assert.doesNotMatch(world,/will close/)
      assert.match(outcome,/Weather report sent/)
      assert.match(outcome,/Morrow sailed/)
      assert.equal(outcome.includes('West Pier assist'),!!second.suppliesAt)
      assert.match(next,/06:45/)
      return
    }
    assert.match(world,/19 June · East will close at 06:30/i)
    assert.match(next,/06:45/)
    assert.match(outcome,/delivered/i)
    if(second.reportedAt){
      assert.match(outcome,/report sent/i)
      assert.match(text,/West Pier assist/i)
      assert.match(text,second.volunteeredAt?/free patrol assist/i:/assignment/i)
    }else assert.match(text,career.mission==='replacement'?/pier/i:/mail/i)
  }else{
    assert.match(outcome,first.responder==='Sable'?/passengers home/i:first.responder==='Lark'?/Lark took/i:/open/i)
    if(first.mission==='ferry'&&first.responder==='Lark')assert.match(outcome,/missed/i)
    if(next.includes('Next departure')&&first.responder==='Lark'){
      assert.match(next,/Sable made no transfer, so Lark cancelled its supply run/)
      assert.match(next,/West Pier pickup is optional/)
    }
    if(first.yard)assert.match(text,/yard/i)
    assert.match(next,/06:00|06:45/)
  }
}

await mkdir(out,{recursive:true})
const url='http://localhost/play'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
async function play(width,height,scale){
  const page=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  page.on('pageerror',e=>report.errors.push(e.message))
  page.setDefaultTimeout(6000)
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await page.goto(url)
  const focus=()=>page.evaluate(()=>document.activeElement.id)
  async function activate(id){
    for(let i=0;i<30&&await focus()!==id;i++)await page.keyboard.press('Tab')
    assert.equal(await focus(),id)
    await page.keyboard.press('Enter')
  }
  for(const [id,raw] of cases){
    const {career}=JSON.parse(raw)
    const primary=career.secondReport||id==='delay'?'waitAccord':'reviewOrders'
    const unchanged=async()=>assert.equal(await page.evaluate(k=>localStorage.getItem(k),captainKey),raw)
    const read=async expected=>{
      const snap=await page.locator('#panel[open]').evaluate(inspect)
      assert.equal(await focus(),expected,id)
      await unchanged()
      return snap
    }
    const reopen=async()=>{
      await page.reload()
      await page.locator('#continueCareer').press('Enter')
      return read(primary)
    }
    await page.evaluate(([k,v])=>localStorage.setItem(k,v),[captainKey,raw])
    const initial=await reopen()
    report.runs.push({id,width,height,scale,...initial})
    await page.screenshot({path:out+'/'+width+'-'+id+'.jpg',quality:90})
    assert.deepEqual(initial.issues,[],id)
    assert.ok(initial.actions.includes(primary)&&initial.actions.includes('serviceRecord'))
    check(initial,career)
    await activate('serviceRecord')
    await unchanged()
    await activate('portBack')
    assert.deepEqual(await read('serviceRecord'),initial)
    assert.equal(initial.actions.includes('previewFree'),primary==='reviewOrders')
    if(primary==='reviewOrders'){
      await activate('previewFree')
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.patrol),'explore')
      for(const [area,name] of [['areaWest','West Sound'],['areaLinden','Linden Roads']]){
        if(area==='areaLinden')await activate(area)
        assert.equal(await page.getAttribute('#'+area,'aria-pressed'),'true')
        assert.ok((await page.innerText('#patrolBrief')).includes(name+' · No deadline for patrol'))
        assert.match(await page.innerText('#patrolBrief'),/No pickup assigned/)
        await unchanged()
      }
      await activate('stayPort')
      await activate('keepOrdersAtPort')
      assert.equal(await page.getAttribute('#areaLinden','aria-pressed'),'true')
      await unchanged()
      await activate('backToPort')
      assert.deepEqual(await read('previewFree'),initial)
      await activate(primary)
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.patrol),
        career.portReport.responder==='Sable'&&career.portReport.reliefAvailable?'onward':'replacement')
      await unchanged()
      await activate('backToPort')
      assert.deepEqual(await read(primary),initial)
    }
    assert.deepEqual(await reopen(),initial)
  }
  await page.close()
}
try{
  await play(1440,900,120)
  await play(1920,1080,100)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
