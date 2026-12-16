// BUILD=dist/Abyss.html OUT=results/captain-yard node tools/captain-yard.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,newCaptain,loadCaptain,settleCaptain} from '../captain-save.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/captain-yard',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
const decode=raw=>loadCaptain({getItem:k=>k===captainKey?raw:null})
// Earn the same ferry credit with two different amounts of damage.
function first(heavy){
  const mission='ferry',s=startCareerPatrol(mission)
  order(s,'heading',22)
  while(!s.result&&s.time<3600){
    if(s.time===(heavy?1050:960))order(s,'depth',220)
    if(s.time===(heavy?1290:1090))order(s,'depth',38)
    if(s.time===1200)order(s,'guide')
    step(s)
    respond(s)
  }
  assert.equal(s.result,'win')
  let raw=null
  const storage={getItem:()=>raw,setItem:(k,v)=>{assert.equal(k,captainKey);raw=v}}
  assert.ok(settleCaptain(newCaptain('Sam Reid',mission),s,null,storage).ok)
  const first=decode(raw).career.portReport
  assert.equal(first.responder,'Sable')
  assert.deepEqual(first.yard,{points:heavy?74:8,kits:0})
  return raw
}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],losses:[],passed:false}
async function play(width,height,scale,heavy,raw){
  const id=width+'-'+(heavy?'heavy':'light'),run={id,width,height,scale,heavy,raw,screens:{}}
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(id+' '+e.message))
  p.setDefaultTimeout(15000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
  async function resume(expected){
    await p.reload()
    await p.clock.fastForward(100)
    assert.equal(await slot(),expected)
    await enter('#continueCareer')
    assert.equal(await slot(),expected)
  }
  async function screen(stage){
    const data=run.screens[stage]=await p.locator('#panel[open]').evaluate(panel=>{
      const b=panel.getBoundingClientRect(),issues=[]
      if(b.left<0||b.top<0||b.right>innerWidth||b.bottom>innerHeight)issues.push('panel outside viewport')
      for(const e of [panel,...panel.querySelectorAll('*')]){
        if(!e.clientHeight||!e.clientWidth)continue
        const tag=e.id||e.className||e.tagName
        if(e.scrollHeight>e.clientHeight+1&&getComputedStyle(e).overflowY!=='visible')issues.push(tag+' vertical overflow')
        if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflowX!=='visible')issues.push(tag+' horizontal overflow')
        if(e.tagName==='BUTTON'){
          const r=e.getBoundingClientRect()
          if(r.left<b.left||r.top<b.top||r.right>b.right||r.bottom>b.bottom||
            !e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push(tag+' obstructed')
        }
      }
      return {text:panel.innerText,focus:document.activeElement.id,width:b.width,height:b.height,issues}
    })
    for(const issue of data.issues)report.losses.push(id+' '+stage+' '+issue)
    await shot(stage)
    return data.text
  }
  const first=decode(raw).career.portReport
  const ready=heavy?'Ready 19 June at 19:23:19 UTC':'Ready 18 June at 10:21:04 UTC'
  async function ledger(stage){
    const text=await screen(stage)
    assert.match(text,/1 patrol · 1 return\b/)
    assert.doesNotMatch(text,/patrol 2/i)
    assert.ok(text.includes(ready))
    assert.equal(await p.locator('#reviewTotals dd').first().innerText(),'1 of 1')
    assert.equal(await p.locator('.reviewLedger section').count(),1)
    assert.match(text,/You brought Morrow’s passengers home/)
    return text
  }
  async function onward(){
    const preview=async stage=>{
      await enter('#reviewOrders')
      await enter('[data-patrol=onward]')
      const text=await screen(stage)
      assert.match(text,/Island mail/)
      assert.equal(await slot(),raw)
      return text
    }
    const orders=await preview('orders')
    await resume(raw)
    assert.equal(await preview('reopened'),orders)
    await enter('#sailPatrol')
    const saved=await slot()
    const {career,replay}=decode(saved)
    assert.equal(career.mission,'onward')
    assert.equal(career.departure,'1984-06-19T06:00:00Z')
    assert.deepEqual(career.portReport,first)
    const {time,hull,repairs}=replay.state
    run.departure={time,hull,repairs,career}
    assert.deepEqual({time,hull,repairs},{time:0,hull:100,repairs:2})
    async function chart(stage){
      await p.waitForSelector('#game.patrolShell #map:visible')
      await p.clock.fastForward(50)
      assert.match(await p.innerText('#patrolTaskNow'),/Lark/i)
      assert.equal(await p.innerText('#clock'),'00:00')
      await shot(stage)
    }
    await chart('onward')
    await resume(saved)
    await chart('resumed')
    assert.equal(await slot(),saved)
  }
  async function waitInPort(){
    await enter('#waitAccord')
    const waiting=await slot()
    run.waiting=decode(waiting).career
    assert.ok(run.waiting.waiting)
    const radio=await screen('radio')
    assert.match(radio,/Lark sailed at 06:00 with the island mail/)
    await resume(waiting)
    assert.equal(await screen('restored-radio'),radio)
    assert.equal(await p.innerText('#radioTime'),'06:44:55')
    await enter('#waitFast')
    await p.clock.runFor(225)
    assert.equal(await p.innerText('#panelTitle'),'Ceasefire')
    const ending=await ledger('ending')
    const final=await slot()
    const {career,ended}=decode(final)
    run.ending=career
    assert.ok(ended)
    assert.equal(career.calendar,'1984-06-19T06:45:00Z')
    assert.equal(career.ending.location,'port')
    assert.equal(career.mission,'ferry')
    assert.equal(career.secondReport,undefined)
    assert.deepEqual(career.portReport,first)
    await resume(final)
    assert.equal(await ledger('restored'),ending)
    await enter('#openTimeline')
    run.timeline=[]
    for(;;){
      const text=await p.innerText('#eventFrame section')
      run.timeline.push(text)
      if(text.includes('Sable still in the yard'))await screen('yard')
      if(text.includes('Island mail sailed'))await screen('mail')
      if(await p.isDisabled('#nextEvent'))break
      await enter('#nextEvent')
    }
    assert.ok(run.screens.yard&&run.screens.mail)
    assert.match(run.screens.mail.text,/Lark left with the island mail/)
    assert.doesNotMatch(run.timeline.join(' '),/Second departure|Patrol 2/)
    assert.equal(await slot(),final)
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('#continueCareer')
    const port=await screen('port')
    assert.ok(port.includes(ready))
    assert.equal(await p.isVisible('#reviewOrders'),!heavy)
    assert.equal(await p.isVisible('#waitAccord'),heavy)
    await enter('#serviceRecord')
    await ledger('service')
    assert.equal(await slot(),raw)
    await resume(raw)
    assert.equal(await screen('restored-port'),port)
    if(heavy)await waitInPort()
    else await onward()
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
    console.log(id,report.errors,report.losses)
  }catch(e){
    console.error(await p.locator('#panel').innerText())
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  for(const heavy of [false,true]){
    const raw=first(heavy)
    await play(1440,900,120,heavy,raw)
    await play(1920,1080,100,heavy,raw)
  }
  assert.deepEqual(report.errors,[])
  assert.deepEqual(report.losses,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
