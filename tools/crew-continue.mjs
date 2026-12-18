// #6 #397 #60. Resume when a one-second repair decision blocks withdrawal.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {order,step} from '../sim.js'
import {record} from '../single-check.js'
import {respond} from '../combat-watch.js'
import {startCareerPatrol} from '../captain-patrol.js'

const out=process.env.OUT||'results/crew-continue',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const review=process.argv.includes('--review'),prior=process.argv.includes('--prior')
const baseline=process.argv.includes('--baseline')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={review,prior,baseline,sha256:hash(body),runs:[],errors:[],passed:false,browser:browser.version()}
await mkdir(out,{recursive:true})
function fixture(){
  const s=startCareerPatrol('raider'),inputs=[[0,'ocean207-2',0,'manual']]
  const store={raw:null,getItem(){return this.raw},setItem(_,v){this.raw=v}}
  function until(t){while(s.time<t){step(s);respond(s)}}
  function issue(key,value=null){
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value))
    record(inputs,s,key,value)
  }
  issue('survey','Sonar')
  until(12)
  issue('select','C05')
  issue('prepare','single')
  until(37)
  issue('fire')
  until(134)
  issue('survey','Sonar')
  until(144)
  assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,null,store).ok)
  return store.raw
}

async function check(name,width,height,scale){
  const raw=fixture()
  const s=loadCaptain({getItem:()=>raw}).replay.state
  const row={name,width,height,scale,time:s.time,save:hash(raw)}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const journal=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  const shot=phase=>p.screenshot({path:out+'/'+width+'-'+name+'-'+phase+'.jpg',quality:88})
  const pause='[data-act=pause]',leave='#crewCall [data-act=breakOff]'
  async function use(selector){
    const control=p.locator(selector+':visible')
    if(width===1920)return control.press('Enter')
    if(selector.includes('data-act=brief'))await control.scrollIntoViewIfNeeded()
    const {x,y,width:w,height:h}=await control.boundingBox()
    assert.ok(await control.evaluate(el=>{
      const r=el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),selector)
    await p.mouse.click(x+w/2,y+h/2)
  }
  async function preview(){
    await p.focus('#continueCareer')
    const hint=p.locator('#menuHint')
    assert.ok(await hint.evaluate(el=>{
      const range=document.createRange()
      range.selectNodeContents(el)
      return Array.from(range.getClientRects()).every(r=>!r.width||
        r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&
        [r.left+1,r.right-1].every(x=>el.contains(document.elementFromPoint(x,(r.top+r.bottom)/2))))
    }))
    return hint.innerText()
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    row.before=await preview()
    await shot('before')
    assert.match(row.before,/Sonar report in 2 s/)
    if(!baseline){
      assert.match(row.before,/Drive patch · Decide in 1 s[\s\S]*Helicopter hunting submarines · Resolve the patch decision first/)
      assert.doesNotMatch(row.before,/Break off/)
    }
    await use('#continueCareer')
    row.crew=await p.innerText('#crewCall')
    assert.match(row.crew,/Drive · Decide in 1s/)
    assert.match(row.crew,/Resolve the patch decision first/)
    assert.ok(!await p.isVisible(leave))
    assert.equal(await journal(),raw)
    await shot('chart')
    if(review){
      const running=name!=='declinePatch'
      if(running)await use(pause)
      await use('#patrolTaskNow')
      await use('#patrolDesk [data-act=brief]')
      const jump='#panel [data-act=reviewBreach]'
      row.brief=await p.innerText('#panel')
      assert.match(row.brief,/Drive patch · 1 s left/)
      assert.match(row.brief,/Helicopter hunting submarines · Resolve the patch decision first/)
      assert.equal(await p.isVisible('#panel [data-act=breakOffBriefing]'),false)
      assert.equal(await p.isVisible(jump),!prior)
      await shot('brief')
      await p.clock.fastForward(2000)
      if(prior){
        await p.keyboard.press('Escape')
        await use('#deskClose')
        if(running)await use(pause)
      }else{
        assert.ok(row.brief.includes(await p.innerText('#crewCost')))
        assert.equal(row.brief.split('Sonar report in 2 s').length,2)
        await p.keyboard.press('Tab')
        assert.ok(await p.isVisible(jump+':focus'))
        await use(jump)
        assert.equal(await p.evaluate(()=>document.activeElement.id),'crewCall')
        await p.keyboard.press('Enter')
        await p.clock.fastForward(2000)
        await shot('review')
        await p.keyboard.press('Tab')
        assert.ok(await p.isVisible('#crewCall [data-act=patch]:focus'))
        if(name==='declinePatch'){
          await p.keyboard.press('Tab')
          assert.ok(await p.isVisible('#crewCall [data-act=declinePatch]:focus'))
        }
      }
      assert.ok(await p.isVisible(pause+'.active'))
      assert.equal(await p.innerText('#clock'),'02:24')
      assert.equal(await p.innerText('#crewCall'),row.crew)
      assert.equal(await journal(),raw)
    }
    const expires=name==='timeout'
    if(expires){
      await use(pause)
      await p.clock.fastForward(1000)
      if(!await p.isVisible(pause+'.active'))await use(pause)
    }else await use('#crewCall [data-act='+name+']')
    assert.ok(await p.isVisible(leave))
    assert.ok(await p.isVisible(pause+'.active'))
    const time=expires?'02:25':'02:24'
    assert.equal(await p.innerText('#clock'),time)
    if(review&&!prior){
      await use('#patrolTaskNow')
      await use('#patrolDesk [data-act=brief]')
      assert.ok(await p.isVisible('#panel'))
      row.next=await p.innerText('#panel')
      assert.equal(row.next.split('Sonar report in '+(expires?1:2)+' s').length,2)
      assert.equal(row.next.includes('Drive patch · 30 s'),name==='patch')
      assert.ok(await p.isVisible('#panel [data-act=breakOffBriefing]'))
      assert.equal(await p.isVisible('#panel [data-act=reviewBreach]'),false)
      await shot('next')
      await p.keyboard.press('Escape')
      assert.ok(await p.locator('#deskClose').evaluate(el=>{
        const r=el.getBoundingClientRect()
        return [r.top+3,r.bottom-3].every(y=>el.contains(document.elementFromPoint(r.x+r.width/2,y)))
      }))
      await shot('orders')
      await use('#deskClose')
    }
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await journal()
    row.saved=hash(saved)
    const restored=loadCaptain({getItem:()=>saved}).replay.state
    assert.equal(restored.battle.observation.until,146)
    assert.equal(restored.repairs,s.repairs-Number(name==='patch'))
    await p.reload()
    row.after=await preview()
    await shot('after')
    if(!baseline){
      const receipt=expires?'Drive patch timed out · Kit kept':
        name==='patch'?'Drive patch · 30 s':'Drive patch skipped · Kit kept'
      assert.equal(row.after.split(receipt).length,2)
    }
    assert.match(row.after,/Helicopter hunting submarines.*Break off for port/)
    assert.doesNotMatch(row.after,/Decide in|patch decision first/)
    assert.ok(row.after.includes('Sonar report in '+(expires?1:2)+' s'))
    await use('#continueCareer')
    assert.ok(await p.isVisible(leave))
    assert.ok(await p.isVisible(pause+'.active'))
    assert.equal(await p.innerText('#clock'),time)
    assert.equal(await journal(),saved)
    console.log(width,name,row.saved)
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])
    for(const name of ['declinePatch','patch','timeout'])await check(name,...size)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
