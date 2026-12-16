// BUILD=dist/Abyss.html OUT=results/captain-port-relief node tools/captain-port-relief.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,newCaptain,loadCaptain,settleCaptain} from '../captain-save.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/captain-port-relief',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
const decode=raw=>loadCaptain({getItem:k=>k===captainKey?raw:null})
const baseline=process.argv.includes('--baseline')
function first(seed){
  const state=startCareerPatrol('ferry',false,seed)
  order(state,'heading',34)
  order(state,'speed',16)
  while(!state.result&&state.time<900){
    if(state.time===330)order(state,'guide')
    step(state)
    respond(state)
  }
  assert.equal(state.result,'win')
  assert.equal(state.time,seed===7?762:832)
  let raw=null
  const storage={getItem:()=>raw,setItem:(k,v)=>{assert.equal(k,captainKey);raw=v}}
  assert.ok(settleCaptain(newCaptain('Sam Reid','ferry',seed),state,null,storage).ok)
  const {portReport}=decode(raw).career
  assert.equal(portReport.responder,'none')
  assert.equal(portReport.reliefAvailable,seed===7)
  return raw
}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],losses:[],passed:false}
async function play(width,height,scale,seed,raw){
  const id=width+'-'+seed,run={id,width,height,scale,seed,raw,screens:{}}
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
  const freeOnly=baseline&&seed===7
  async function board(stage){
    await enter('#reviewOrders')
    run.choices=await p.locator('[data-patrol]:visible').evaluateAll(nodes=>nodes.map(e=>e.dataset.patrol).sort())
    const expected=freeOnly?['explore']:seed===7?['explore','replacement']:['explore','replacement','survey']
    assert.deepEqual(run.choices,expected)
    if(!freeOnly)await enter('[data-patrol=replacement]')
    const text=await screen(stage)
    assert.match(text,freeOnly?/No pickup assigned/:/West Pier/)
    assert.equal(await slot(),raw)
    return text
  }
  async function chart(stage,saved){
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.fastForward(50)
    const task=await p.innerText('#patrolTaskNow')
    assert.match(task,/Pier/i)
    assert.equal(await p.innerText('#clock'),'00:00')
    assert.equal(await slot(),saved)
    await shot(stage)
    return task
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('#continueCareer')
    const port=await screen('port')
    assert.equal(await slot(),raw)
    await enter('#serviceRecord')
    const record=await screen('service')
    assert.match(record,/1 patrol · 1 return\b/)
    assert.equal(await slot(),raw)
    await enter('#portBack')
    assert.equal(await p.innerText('#panel'),port)
    assert.equal(await slot(),raw)
    const preview=await board('orders')
    await enter('#backToPort')
    assert.equal(await p.innerText('#panel'),port)
    assert.equal(await slot(),raw)
    assert.equal(await board('reopened'),preview)
    if(!baseline){
      assert.match(preview,/Storm forecast for North Haven/)
      if(seed===7)assert.match(preview,/Lark will cover/)
      assert.doesNotMatch(record,/Lark took|No relief vessel reached|Storm closed/)
      await enter('#stayPort')
      await enter('#confirmStay')
      const waiting=await slot()
      const radio=await screen('radio')
      assert.match(radio,seed===7?/Lark took Morrow/:/No relief vessel reached Morrow/)
      await resume(waiting)
      assert.equal(await p.innerText('#panel'),radio)
      await enter('#waitFast')
      await p.clock.runFor(240)
      const end=await screen('ending')
      assert.match(end,/1 patrol · 1 return/)
      assert.match(end,seed===7?/Lark took Morrow/:/No relief vessel reached Morrow/)
      const final=await slot()
      assert.ok(decode(final).ended)
      await resume(final)
      assert.equal(await p.innerText('#panel'),end)
      // Restore the same earlier checkpoint to compare the sailing branch.
      await p.evaluate(([k,v])=>localStorage.setItem(k,v),[captainKey,raw])
      await resume(raw)
      assert.equal(await p.innerText('#panel'),port)
      assert.equal(await board('rewound'),preview)
    }
    if(!freeOnly){
      await enter('#sailPatrol')
      const saved=await slot()
      const {career,replay}=decode(saved)
      assert.equal(career.mission,'replacement')
      assert.equal(career.departure,'1984-06-19T06:00:00Z')
      assert.deepEqual(career.portReport,first)
      assert.equal(replay.state.time,0)
      run.departure=career
      run.task=await chart('replacement',saved)
      await resume(saved)
      run.restored=await chart('resumed',saved)
      assert.equal(run.restored,run.task)
      assert.ok(await p.isVisible('[data-act=pause].active'))
    }
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
    console.log(id,report.errors,report.losses)
  }catch(e){
    console.error(await p.locator('#panel').innerText())
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  for(const seed of [7,8]){
    const raw=first(seed)
    await play(1440,900,120,seed,raw)
    await play(1920,1080,100,seed,raw)
  }
  assert.deepEqual(report.errors,[])
  assert.deepEqual(report.losses,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
