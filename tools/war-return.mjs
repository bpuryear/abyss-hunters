// Reconstruct a verified return one second before port, then hand control
// to the browser. No hand-edited save or injected result.
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {saveWar,loadCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/war-return'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
const state=startCareerPatrol('wolf')
const inputs=[[0,'ocean207-2',0,'manual']]
function issue(key,value=null){
  record(inputs,state,key,value)
  if(key==='select')state.battle.selected=value
  else order(state,key,value)
}
function wait(n){
  while(n--&&!state.result){step(state);if(!state.result)respond(state)}
}
for(let i=0;i<4&&!state.battle.seen164.C04;i++){
  issue('survey','Sonar')
  wait(12)
}
issue('select','C04')
issue('prepare','heavy')
wait(24)
issue('fire')
wait(36)
issue('guide')
while(!state.result&&state.time<2000&&state.battle.plan.seconds!==state.goal.hold-1)wait(1)
assert.equal(state.battle.plan.seconds,state.goal.hold-1)
let raw=null
const storage={getItem:()=>raw,setItem:(_,value)=>raw=value}
assert.ok(saveWar({name:'Clarke',version:2,seed:7},[],state,inputs,null,storage).ok)
const initial=raw
const baseline=process.argv.includes('--baseline')
const runs=[]
async function play(browser,width,height,scale){
  const run={width,height,scale,papers:{},errors:[]}
  runs.push(run)
  const recordVideo=process.env.FILM==='1'&&width===1440?{dir:out,size:{width,height}}:undefined
  const p=await browser.newPage({offline:true,recordVideo,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'abyss.captain.1',value:initial},{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>run.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  async function saved(){
    const value=await p.evaluate(()=>localStorage.getItem('abyss.captain.1'))
    return loadCaptain({getItem:()=>value})
  }
  async function capture(stage,selector='#panel'){
    const panel=p.locator(selector)
    await panel.waitFor()
    if(recordVideo)await p.waitForTimeout(1400)
    await p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:88})
    const paper=await panel.evaluate(el=>{
      const a=document.activeElement
      const {left,right,top,bottom}=a.getBoundingClientRect()
      const visible=(el.closest('#patrolDesk')??el).contains(a)&&left>=0&&top>=0&&right<=innerWidth&&bottom<=innerHeight&&
        a.contains(document.elementFromPoint((left+right)/2,(top+bottom)/2))
      return {text:el.innerText,focus:a.id||a.dataset.war||a.dataset.act||a.tagName,visible,
        overflowX:el.scrollWidth-el.clientWidth,overflowY:el.scrollHeight-el.clientHeight}
    })
    run.papers[stage]=paper
    if(!baseline){
      assert.equal(paper.overflowX,0,stage)
      assert.ok(paper.visible,stage)
      assert.equal(paper.overflowY,0,stage)
      if(stage.startsWith('port'))assert.equal(paper.focus,'nextWar')
      if(stage==='next-orders')assert.equal(paper.focus,'raider')
    }
    return paper.text
  }
  await p.goto(url)
  await p.click('#continueCareer')
  await p.click('[data-act=pause]:visible')
  await p.waitForSelector('#nextWar')
  const report=await capture('port')
  for(const field of [/Clarke/i,/Faslane/i,/18 Jun/i,/Petrel/i,/3,200 t confirmed/i])assert.match(report,field)
  const port=await saved()
  assert.equal(port.reports.length,1)
  assert.deepEqual(port.reports[0].sunk,['C04'])
  assert.equal(port.reports[0].heavySpent,true)
  run.reports=port.reports
  await p.reload()
  await p.click('#continueCareer')
  assert.equal(await capture('port-reloaded'),report)
  assert.equal((await saved()).raw,port.raw)
  await p.keyboard.press('Enter')
  await p.waitForSelector('#sailWar')
  assert.equal(await p.locator('[data-war=wolf]').count(),0)
  const orders=await capture('next-orders')
  for(const field of [/Clarke/i,/19 Jun/i,/UTC/,baseline?/Heavy round expended/i:/Heavy upgrade spent/i,/Kelda/i])assert.match(orders,field)
  assert.equal((await saved()).raw,port.raw)
  if(!baseline){
    assert.match(orders,/5 torpedoes · 1 VLS round · Heavy upgrade spent/)
    assert.match(orders,/24 h available/)
    assert.ok(await p.locator('#panel').evaluate(el=>getComputedStyle(el).backgroundImage.startsWith('url(')))
    await p.click('[data-war=sweep]')
    assert.equal((await saved()).raw,port.raw)
    await p.keyboard.press('Escape')
    await p.waitForSelector('#nextWar')
    assert.equal(await p.innerText('#panel'),report)
    await p.click('#nextWar')
    assert.equal(await p.innerText('#panel'),orders)
    run.backPreserved=true
  }
  await p.click('#sailWar')
  await p.waitForSelector('#map:visible')
  const slot=await saved()
  assert.deepEqual(slot.reports,port.reports)
  assert.equal(slot.journal.length,2)
  assert.deepEqual(slot.journal[0],port.journal[0])
  const next=slot.replay.state
  run.second=next.battle.career
  assert.equal(run.second.mission,'raider')
  assert.equal(run.second.heavySpent,true)
  assert.deepEqual(run.second.sunk,['C04'])
  assert.equal(next.contacts.some(v=>v.id==='C04'),false)
  await p.click('#patrolTaskNow')
  const fields=['Commander Clarke','19 June','UTC','Heavy upgrade spent','24 h remaining']
  const task=await capture('second-orders','#orderDetails')
  for(const field of fields)assert.ok(task.includes(field),task)
  await p.click('#patrolDesk [data-act=brief]')
  const brief=await capture('second-brief')
  for(const field of fields)assert.ok(brief.includes(field),brief)
  await p.keyboard.press('Escape')
  assert.equal(await p.innerText('#clock'),'00:00')
  assert.deepEqual(run.errors,[])
  await p.close()
  if(recordVideo)await p.video().saveAs(out+'/return.webm')
}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  await play(browser,1440,900,120)
  await play(browser,1920,1080,100)
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify({baseline,sha256:createHash('sha256').update(body).digest('hex'),runs},null,2)+'\n')
}
