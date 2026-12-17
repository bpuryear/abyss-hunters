// BUILD=dist/Abyss.html OUT=results/captain-seeds node tools/captain-seeds.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,settleCaptain} from '../captain-save.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/captain-seeds',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',name='Sam Reid'
const decode=raw=>loadCaptain({getItem:k=>k===captainKey?raw:null})
// Start only from the packet Chromium resumed. Advance using normal orders and simulation ticks.
function returnToPort(raw,heading){
  const {career,replay}=decode(raw)
  const s=replay.state
  assert.equal(s.time,0)
  order(s,'heading',heading)
  while(!s.result&&s.time<3600){
    if(s.time===1200)order(s,'guide')
    step(s)
    respond(s)
  }
  assert.equal(s.result,'win')
  let current=raw
  const storage={getItem:()=>current,setItem:(k,v)=>{assert.equal(k,captainKey);current=v}}
  assert.ok(settleCaptain(career,s,raw,storage).ok)
  assert.ok(decode(current).inPort)
  return current
}

await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],passed:false}
async function play(width,height,scale,seed,mission){
  const ferry=mission==='ferry',heading=ferry?22:36
  const responder=ferry?'Sable':seed===8?'none':'Lark'
  const offer=ferry&&seed!==8?'onward':'replacement'
  const id=width+'-'+seed+'-'+mission,run={id,width,height,scale,seed,heading}
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(id+' '+e.message))
  p.setDefaultTimeout(40000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:89})
  async function resume(raw){
    await p.reload()
    assert.equal(await slot(),raw)
    await enter('#continueCareer')
    assert.equal(await slot(),raw)
  }
  async function chart(){
    await p.waitForSelector('#game.patrolShell #map:visible')
    const data=await p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText,
      paused:!!document.querySelector('[data-act=pause].active'),
      task:document.querySelector('#patrolTaskNow').innerText,
      helm:['heading','speed','depth'].map(k=>+document.getElementById(k).value)
    }))
    assert.equal(data.clock,'00:00')
    assert.ok(data.paused)
    return data
  }
  async function sail(stage,mission,previous){
    assert.equal(await slot(),previous)
    // Read the preview before sailing. The actual launch packet is the independent reference.
    const preview=await p.locator('#patrolBoard').evaluate(board=>{
      const circles=[...board.querySelectorAll('.departureChart circle[r="8"]')]
      return {
        board:board.innerText,brief:board.querySelector('#patrolBrief').innerText,
        exits:Object.fromEntries(circles.map(c=>[c.parentElement.querySelector('text').textContent,
          {x:c.cx.baseVal.value,y:c.cy.baseVal.value,selected:!c.hasAttribute('stroke-dasharray')}]))
      }
    })
    await enter('#sailPatrol')
    const screen=await chart()
    const raw=await slot(),{career,replay}=decode(raw)
    const {goal,battle}=replay.state,{main,alternate}=battle.traffic
    const km=({x,y})=>(Math.hypot(x,y)/1000).toFixed(1)
    const distances='East exit '+km(main)+' km, West '+km(alternate)+' km.'
    assert.ok(preview.board.includes(distances),id+' '+stage+' expected '+distances)
    assert.ok(preview.brief.includes('Hold '+goal.hold+' s at the selected exit.'),preview.brief)
    for(const {name,x,y} of [main,alternate]){
      const mark=preview.exits[name]
      assert.equal(mark.selected,name===goal.name)
      assert.ok(Math.abs(mark.x-(270+.021*x))<=.06&&Math.abs(mark.y-(223-.021*y))<=.06,
        id+' '+stage+' '+name+' projection')
    }
    assert.equal(career.seed,seed)
    assert.equal(career.events.includes('relief-unavailable'),seed===8)
    assert.equal(career.events.includes('relief-sailing'),seed!==8)
    assert.equal(career.mission,mission)
    assert.equal(career.name,name)
    assert.equal(career.calendar,career.departure)
    if(previous)assert.deepEqual(career.portReport,decode(previous).career.portReport)
    await resume(raw)
    assert.deepEqual(await chart(),screen)
    assert.equal(await slot(),raw)
    run[stage]={...screen,mission,distances,hold:goal.hold,exits:preview.exits,calendar:career.calendar,events:career.events}
    await shot(stage)
    return raw
  }
  try{
    await p.goto(url)
    await enter('#newCareer')
    await p.fill('#captainName',name)
    const advanced=p.locator('details#campaignAdvanced')
    const select=advanced.locator('select#scenarioSeed')
    assert.ok(!await select.isVisible())
    await advanced.locator('summary').press('Enter')
    assert.ok(await select.isVisible())
    run.options=await select.locator('option').evaluateAll(rows=>rows.map(r=>[r.value,r.label]))
    assert.deepEqual(run.options.map(([v])=>v),['7','8','10'])
    assert.equal(await select.inputValue(),'7')
    await select.selectOption(String(seed))
    await shot('advanced')
    await enter('#choosePatrol')
    await enter(ferry?'[data-patrol=free]':'[data-patrol=ferry]')
    await enter('[data-patrol='+mission+']')
    run.preview=await p.innerText('#patrolBoard')
    assert.match(run.preview,seed===8?/Lark is unavailable/:/Lark may cover/)
    await shot('preview')
    await enter('#editCaptain')
    assert.equal(await p.inputValue('#captainName'),name)
    if(!await select.isVisible())await advanced.locator('summary').press('Enter')
    assert.equal(await select.inputValue(),String(seed))
    await enter('#choosePatrol')
    await enter('[data-patrol='+mission+']')
    assert.equal(await p.innerText('#patrolBoard'),run.preview)
    const raw=await sail('first',mission,null)
    const port=returnToPort(raw,heading)
    run.result=decode(port).career.portReport
    assert.equal(run.result.responder,responder)
    assert.equal(run.result.reliefAvailable,seed!==8)
    await p.evaluate(([k,v])=>localStorage.setItem(k,v),[captainKey,port])
    await resume(port)
    run.port=await p.innerText('#panel[open]')
    if(seed===8)assert.match(run.port,/Lark unavailable from departure.*Supplies at West Pier on 19 June at 06:00 UTC/)
    else if(ferry)assert.match(run.port,/Your transfer freed Lark/)
    assert.equal(run.port.includes('weather report'),responder==='none')
    if(responder==='none')assert.match(run.port,/request remains open/)
    await shot('port')
    await enter('#reviewOrders')
    const orders=await p.innerText('#patrolBoard')
    if(seed===8)assert.match(orders,/Lark unavailable from departure · Supplies at West Pier/)
    assert.equal(orders.includes('Passengers still waiting · Weather report requested'),responder==='none')
    run.offers=await p.locator('[data-patrol]:visible').evaluateAll(rows=>rows.map(r=>r.dataset.patrol))
    assert.deepEqual(run.offers,responder==='none'?[offer,'survey','explore']:
      seed===10&&responder==='Lark'?[offer,'recovery','explore']:[offer,'explore'])
    await enter('[data-patrol=explore]')
    await enter('[data-patrol='+offer+']')
    run.brief=await p.innerText('#patrolBrief')
    await shot('orders')
    await sail('second',offer,port)
    assert.match(run.second.task,offer==='onward'?/Lark/:/West Pier/)
    assert.equal(run.second.events.includes('lark-sailing'),offer==='onward')
    assert.equal(run.second.events.includes('west-pier-replacement'),offer==='replacement')
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
    console.log(id,run.result.responder,run.offers,run.second.task)
  }catch(e){
    await shot('failure')
    console.error(id,await p.innerText('#panel'))
    throw e
  }finally{await p.close()}
}

try{
  for(const size of [[1440,900,120],[1920,1080,100]]){
    for(const seed of [7,8,10])await play(...size,seed,'ferry')
    for(const seed of [8,10])await play(...size,seed,'free')
  }
  for(const a of report.runs.slice(0,5)){
    const b=report.runs.find(r=>r.width===1920&&r.seed===a.seed&&r.heading===a.heading)
    for(const key of ['result','first','second','offers'])assert.deepEqual(a[key],b[key])
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
