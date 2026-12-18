// #397 #22 #6. Restore real Hunt Petrel saves, keep the tube through a miss,
// and give a new launch order only after the hold expires.
import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {clock} from '../operations.js'
import {respond} from '../combat-watch.js'
import {order,step} from '../sim.js'
import {record} from '../single-check.js'

const out=process.env.OUT||'results/launch-hold',url='http://localhost/play'
const baseline=process.argv.includes('--baseline')
const late=process.argv.includes('--late')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const report={baseline,late,sha256:hash(body),runs:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
report.browser=browser.version()
async function play(width,height,scale,name){
  const raw=(await readFile('docs/evidence/incoming-watch/'+name+'.json','utf8')).trim()
  const {career,replay:{state:s,inputs}}=loadCaptain({getItem:()=>raw})
  const row={width,height,scale,name,journal:hash(raw),samples:[],briefs:[]}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+name+'-'+stage+'.jpg',quality:90})
  const pause='[data-act=pause]',fire='#weaponDrawer [data-act=fire]'
  const read=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  async function use(q){
    const el=p.locator(q+':visible')
    if(width!==1440)return el.press('Enter')
    const {x,y,width:w,height:h}=await el.boundingBox()
    await p.mouse.click(x+w/2,y+h/2)
  }
  async function advance(end){
    while(s.time<end){
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.clock.fastForward(1000)
      step(s)
      respond(s)
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
  }
  async function brief(stage){
    const time=await p.innerText('#clock')
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    const text=await p.innerText('#panel')
    const overflow=await p.locator('#panel').evaluate(el=>el.scrollHeight-el.clientHeight)
    const priority=await p.locator('.briefBody').evaluate(body=>{
      const alert=body.querySelector('.battleAlert')
      if(!alert)return null
      const rect=alert.getBoundingClientRect(),deadline=body.querySelector('.warBrief').getBoundingClientRect()
      return {tone:alert.classList[1],first:alert===body.firstElementChild,
        visible:rect.top>=body.getBoundingClientRect().top&&rect.bottom<=Math.min(deadline.top,body.getBoundingClientRect().bottom)&&alert.scrollWidth<=alert.clientWidth}
    })
    row.briefs.push({stage,time,text,overflow,priority})
    await shot('brief-'+stage)
    await p.keyboard.press('Escape')
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'brief')
    await use('#deskClose')
    assert.equal(await p.innerText('#clock'),time)
    assert.ok(await p.isVisible(pause+'.active'))
    assert.equal(await read(),raw)
    if(!await p.isVisible('#weaponDrawer'))await use('#ownWeapons')
    if(!baseline){
      assert.equal(overflow,0)
      const tone=stage==='released'||name==='evade-before'?null:
        stage==='restored'&&['close','continue-after'].includes(name)?'danger':'hold'
      assert.deepEqual(priority,tone?{tone,first:true,visible:true}:null)
      assert.equal(text.includes('On the chart, Evade works while paused'),stage==='restored'&&name==='close')
      assert.match(text,/Single torpedo · Target Petrel/)
      assert.doesNotMatch(text,/Prepare a round|Request a report/)
      if(stage==='restored'){
        const expected={close:/Evade within 7s.*blocks fire for 45s/,'evade-before':/Possible torpedo.*Unconfirmed/,'evade-after':/Torpedo missed Sable.*21s left/,'continue-after':/Torpedo hit Sable.*18 s left/}
        assert.match(text,expected[name])
      }else if(stage==='evading')assert.match(text,/Sable evading.*45s left/)
      else if(stage==='missed')assert.match(text,/Torpedo missed Sable.*38s left/)
      else if(stage==='last')assert.match(text,/Launch suspended/i)
      else if(stage==='released'){
        assert.match(text,/Ready to launch/)
        assert.doesNotMatch(text,/Launch suspended|blocks Sable/)
      }
    }
    return text
  }
  async function sample(stage){
    await p.clock.fastForward(100)
    const info=await p.evaluate(()=>{
      const text=q=>document.querySelector(q).innerText
      return {time:text('#clock'),crew:text('#crewCall'),target:text('#weaponTarget'),note:text('#tubeNote'),
        action:text('#weaponDrawer [data-act=fire]'),disabled:document.querySelector('#weaponDrawer [data-act=fire]').disabled,
        bank:text('#ownWeapons small'),stock:text('#tubeStatus'),helm:['heading','speed','depth'].map(k=>document.getElementById(k).value)}
    })
    row.samples.push({stage,...info})
    console.log(width,name,stage,info.time,info.note)
    assert.ok(await p.isVisible('#tubeNote'))
    if(!baseline){
      assert.ok(await p.isVisible('#ownWeapons small'))
      assert.ok(await p.locator('#ownWeapons').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    }
    await shot(stage)
    assert.equal(info.time,clock(s.time))
    assert.deepEqual(info.helm,[s.targetHeading,s.targetSpeed,s.targetDepth].map(String))
    assert.ok(await p.isVisible('#helm .helmIdentity'))
    assert.equal(await read(),raw)
    return info
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await p.focus('#continueCareer')
    row.hint=await p.innerText('#menuHint')
    assert.ok(await p.isVisible('#menuHint'))
    if(!baseline){
      assert.match(row.hint,/Single torpedo · Target Petrel · /)
      assert.match(row.hint,/1 VLS round aboard/)
      assert.equal(row.hint.includes('Evade blocks fire 45s.'),name==='close')
      assert.ok(await p.locator('#menuHint').evaluate(el=>{
        const range=document.createRange()
        range.selectNodeContents(el)
        return Array.from(range.getClientRects()).every(r=>!r.width||
          r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&
          [r.left+1,r.right-1].every(x=>el.contains(document.elementFromPoint(x,(r.top+r.bottom)/2))))
      }),'Continue text clipped')
    }
    await shot('title')
    await use('#continueCareer')
    await p.waitForSelector('#map:visible')
    assert.ok(await p.isVisible(pause+'.active'))
    await use('#ownWeapons')
    const restored=await sample('restored')
    await brief('restored')
    assert.match(restored.target,/Order · Petrel/)
    assert.match(restored.stock,/5 torpedoes/)
    if(!baseline){
      assert.match(row.hint,/Chart and timers paused · .* exit selected/)
      const pattern={'evade-before':/Possible torpedo/,'close':/Incoming torpedo.*Evade within 7s/,'continue-after':/Torpedo hit Sable/,'evade-after':/Torpedo missed Sable/}
      assert.match(row.hint,pattern[name])
      assert.equal(row.hint.includes('Ready to launch'),!restored.disabled)
      assert.equal(row.hint.includes('Loaded · Launch suspended'),restored.disabled)
    }
    if(late){
      // The archived miss ordered Evade at 02:10. Branch this exact
      // 02:27 save instead so its seven seconds cost seven seconds.
      await use('#crewCall [data-act=evade]')
      assert.ok(order(s,'evade'))
      record(inputs,s,'evade')
      await brief('evading')
      await use('#ownWeapons')
      await advance(154)
      assert.equal(await p.innerText('#ownWeapons small'),'Hold · 38s')
      assert.match(await p.innerText('#crewCall'),/Torpedo missed Sable/)
      await brief('missed')
      await use('#ownWeapons')
      await p.keyboard.press('Escape')
      await use('[data-act=leaveCareer]')
      await use('[data-act=saveCaptainExit]')
      await p.waitForSelector('#continueCareer:visible')
      const saved=await read(),store={raw,getItem(){return this.raw},setItem(_,value){this.raw=value}}
      assert.ok(saveWar(career,[],s,inputs,raw,store).ok)
      assert.equal(saved,store.raw)
      row.saved=hash(saved)
      await writeFile(out+'/'+width+'-late.json',saved+'\n')
      await p.reload()
      await p.focus('#continueCareer')
      row.miss=await p.innerText('#menuHint')
      assert.match(row.miss,/Evade blocks Sable’s launches · 38s left/)
      assert.match(row.miss,/Single torpedo · Target Petrel · Loaded · Launch suspended/)
      await shot('miss')
      await use('#continueCareer')
      assert.equal(await p.innerText('#clock'),'02:34')
      assert.ok(await p.isVisible(pause+'.active'))
      assert.equal(await p.innerText('#ownWeapons small'),'Hold · 38s')
      return
    }
    if(name!=='evade-after')return
    assert.ok(restored.disabled)
    if(!baseline)assert.equal(restored.bank,'Hold · 21s')
    assert.match(restored.crew,/Torpedo missed Sable/)
    if(!baseline){
      assert.doesNotMatch(row.hint,/VLS 1 ready/)
      assert.match(row.hint,/Evade blocks Sable’s launches · 21s left/)
      assert.match(restored.note,/Evade launch hold · Single torpedo loaded · Manual launch/)
      assert.ok(!await p.isVisible('#tubeMeter'))
      assert.doesNotMatch(restored.note,/Evading/)
    }
    await advance(174)
    await brief('last')
    const last=await sample('last')
    assert.ok(last.disabled)
    if(!baseline)assert.equal(last.bank,'Hold · 1s')
    assert.match(last.action,/suspended · 1s/)
    await advance(175)
    await brief('released')
    const ready=await sample('released')
    assert.ok(!ready.disabled)
    assert.match(ready.note,/Ready to launch/)
    assert.equal(ready.stock,restored.stock)
    assert.match(ready.bank,/Ready · Petrel/)
    await use(fire)
    assert.ok(order(s,'fire'))
    record(inputs,s,'fire')
    assert.equal(s.battle.ammo,4)
    await p.clock.fastForward(100)
    assert.equal(await p.innerText('#ownWeapons small'),'In water')
    await shot('launched')
    await p.keyboard.press('Escape')
    if(!await p.isVisible('[data-act=leaveCareer]'))await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await read(),store={raw,getItem(){return this.raw},setItem(_,value){this.raw=value}}
    assert.ok(saveWar(career,[],s,inputs,raw,store).ok)
    assert.equal(saved,store.raw)
    row.saved=hash(saved)
    await writeFile(out+'/'+width+'-launched.json',saved+'\n')
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])
    for(const name of late?['close']:['evade-after','close','evade-before','continue-after'])await play(...size,name)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
