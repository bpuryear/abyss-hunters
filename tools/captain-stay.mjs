// BUILD=dist/Abyss.html OUT=results/captain-stay node tools/captain-stay.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,newCaptain,loadCaptain,settleCaptain} from '../captain-save.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/captain-stay',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
const decode=raw=>loadCaptain({getItem:k=>k===captainKey?raw:null})
// Use the same first returns as the credit replay. No second patrol is simulated.
function first(mission,responder){
  const s=startCareerPatrol(mission)
  order(s,'heading',responder==='Sable'?22:36)
  while(!s.result&&s.time<3600){
    if(s.time===1200)order(s,'guide')
    step(s)
    respond(s)
  }
  assert.equal(s.result,'win')
  let raw=null
  const storage={getItem:()=>raw,setItem:(k,v)=>{assert.equal(k,captainKey);raw=v}}
  assert.ok(settleCaptain(newCaptain('Sam Reid',mission),s,null,storage).ok)
  assert.equal(decode(raw).career.portReport.responder,responder)
  return raw
}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],losses:[],passed:false}
async function play(width,height,scale,mission,responder,rate,raw){
  const id=width+'-'+responder,run={id,width,height,scale,mission,responder,rate,raw,screens:{}}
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
  function verify(rawSave,waiting){
    const {career,ended}=decode(rawSave)
    assert.equal(career.stayed,true)
    assert.equal(!!career.waiting,waiting)
    assert.equal(!!ended,!waiting)
    assert.equal(career.calendar,'1984-06-19T06:'+(waiting?'44:55':'45:00')+'Z')
    assert.equal(career.mission,mission)
    assert.equal(career.secondReport,undefined)
    assert.deepEqual(career.portReport,decode(raw).career.portReport)
    assert.equal(career.events.filter(e=>e==='ceasefire').length,waiting?0:1)
    return career
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('#continueCareer')
    await enter('#reviewOrders')
    const closure=/East exit closed · 06:30–06:35 UTC/
    assert.match(await screen('orders'),closure)
    const onward=responder==='Sable'
    assert.ok(await p.isVisible('[data-patrol='+(onward?'onward':'replacement')+']:focus'))
    const explore='[data-patrol=explore]'
    await enter(explore)
    const preview=await screen('preview')
    assert.match(preview,closure)
    assert.equal(await p.getAttribute(explore,'aria-pressed'),'true')
    assert.equal(await slot(),raw)
    await enter('#stayPort')
    const confirm=await screen('confirm')
    assert.match(confirm,onward?/island mail pickup will expire/:/West Pier pickup window will close/)
    assert.equal(run.screens.confirm.focus,'keepOrdersAtPort')
    assert.equal(await slot(),raw)
    await enter('#keepOrdersAtPort')
    assert.equal(await p.getAttribute(explore,'aria-pressed'),'true')
    assert.equal(await screen('cancelled'),preview)
    assert.ok(await p.isVisible(explore+':focus'))
    assert.equal(await slot(),raw)
    await enter('#stayPort')
    await enter('#confirmStay')
    const waiting=await slot()
    run.waiting=verify(waiting,true)
    const radio=await p.innerText('#panel[open]')
    const update=onward?'Lark sailed at 06:00 with the island mail.':'The West Pier pickup window closed at 06:20.'
    assert.ok(radio.includes(update))
    await resume(waiting)
    assert.equal(await screen('waiting'),radio)
    assert.equal(await p.innerText('#radioTime'),'06:44:55')
    await enter(rate===1?'#waitNormal':'#waitFast')
    await p.clock.runFor(rate===1?4000:125)
    assert.equal(await p.innerText('#radioTime'),'06:44:59')
    assert.equal(await slot(),waiting)
    await p.clock.runFor(rate===1?1050:100)
    assert.equal(await p.innerText('#panelTitle'),'Ceasefire')
    const ending=await screen('ending')
    assert.ok(ending.includes(update))
    assert.match(ending,/1 patrol · 1 return\b/)
    assert.doesNotMatch(ending,/missed|patrol 2|cargo delivered/i)
    const ledger=await p.locator('.reviewLedger section').allInnerTexts()
    assert.equal(ledger.length,1)
    assert.ok(ledger[0].includes(responder==='Sable'?'You brought Morrow’s passengers home.':'Lark took Morrow’s passengers.'))
    const final=await slot()
    run.ending=verify(final,false)
    assert.equal(run.ending.ending.location,'port')
    await resume(final)
    assert.equal(await screen('restored'),ending)
    assert.deepEqual(await p.locator('.reviewLedger section').allInnerTexts(),ledger)
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
    console.log(id,rate+'×',report.errors,report.losses)
  }catch(e){
    console.error(await p.locator('#panel').innerText())
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  for(const [mission,responder] of [['ferry','Sable'],['free','Lark']]){
    const raw=first(mission,responder)
    await play(1440,900,120,mission,responder,responder==='Sable'?1:32,raw)
    await play(1920,1080,100,mission,responder,responder==='Sable'?32:1,raw)
  }
  assert.deepEqual(report.errors,[])
  assert.deepEqual(report.losses,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
