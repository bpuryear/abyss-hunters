// #397 #60 #102. Same crew decision in the chart and Battle orders.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'
const out=process.env.OUT||'results/crew-brief',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const exits=process.argv.includes('--exits')
const direct=process.argv.includes('--break-off')
const prior=process.argv.includes('--prior')
const clockTest=process.argv.includes('--clock')
const baseline=process.argv.includes('--baseline')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={exits,direct,prior,clockTest,baseline,sha256:hash(body),runs:[],errors:[],passed:false,browser:browser.version()}
await mkdir(out,{recursive:true})
const saves={early:'escort-choice/early-before',late:'escort-choice/withdraw-before',hunt:'watch-hunt/before'}
async function check(name,width,height,scale){
  const raw=(await readFile('docs/evidence/'+saves[name]+'.json','utf8')).trim()
  const s=loadCaptain({getItem:()=>raw}).replay.state
  const keys=clockTest&&name==='late'?{pause:'KeyX',log:'KeyK',view:'KeyV',rate:'KeyT'}:undefined
  const row={name,width,height,scale,time:s.time,save:hash(raw)}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,keys,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+name+'-'+stage+'.jpg',quality:89})
  try{
    const epoch=new Date('2026-01-01')
    if(clockTest)await p.clock.install({time:epoch})
    await p.goto(url)
    if(clockTest)await p.clock.pauseAt(new Date(+epoch+60000))
    await use('#continueCareer')
    row.clock=await p.innerText('#clock')
    const prepare=name!=='late',leave='#crewCall [data-act=breakOff]'
    if(prepare){
      await use('#ownWeapons')
      await use('[data-act=prepareSingle]')
      await use('#closeWeapons')
    }
    const action='#panel [data-act=breakOffBriefing]'
    async function read(stage){
      const crew=await p.innerText('#crewTask'),cost=await p.innerText('#crewCost')
      const offered=await p.isVisible(leave)
      assert.equal(offered,stage==='before')
      await use('#patrolTaskNow')
      await use('#patrolDesk [data-act=brief]')
      const text=await p.innerText('#panel')
      const tone=await p.locator('.battleAlert').evaluateAll(nodes=>nodes[0]?.classList[1]??null)
      row[stage]={crew,cost,offered,text,tone}
      if(!baseline){
        assert.equal(await p.isVisible(action),offered&&!prior)
        if(offered&&!prior){
          assert.equal(await p.innerText(action),await p.innerText(leave))
          assert.ok(await p.locator(action).evaluate(el=>{
            const r=el.getBoundingClientRect()
            return el.scrollWidth<=el.clientWidth+1&&[r.left+3,r.right-3].every(x=>
              [r.top+3,r.bottom-3].every(y=>el.contains(document.elementFromPoint(x,y))))
          }))
        }
      }
      await shot(stage)
      if(exits&&stage==='before'){
        await p.keyboard.press('q')
        row.destination=await p.getAttribute('#panel','data-screen')
        assert.equal(row.destination,baseline?'battleOrders':'compareExits')
        if(!baseline){
          const review='#passageReview'
          assert.ok(!await p.isVisible('#patrolDesk'))
          row.routes=await p.innerText(review)
          if(name!=='hunt')assert.ok(row.routes.includes(crew+'. Exit orders do not trigger Break off.'))
          assert.match(row.routes,/Keep or Esc · Battle orders, paused/)
          assert.match(row.routes,/East/)
          assert.match(row.routes,/West/)
          assert.equal(await p.evaluate(()=>document.activeElement.id),'panelTitle')
          await shot('routes')
          await p.keyboard.press('Escape')
          assert.equal(await p.innerText('#panel'),text)
          const compare='#panel [data-act=briefExits]'
          assert.ok(await p.isVisible(compare+':focus'))
          await use(compare)
          assert.equal(await p.innerText(review),row.routes)
          await use(review+' [data-act=close]')
          assert.equal(await p.innerText('#panel'),text)
          assert.ok(await p.isVisible(compare+':focus'))
        }
      }
      await p.keyboard.press('Escape')
      assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'brief')
      await use('#deskClose')
      assert.equal(await p.innerText('#clock'),row.clock)
      assert.ok(await p.isVisible('[data-act=pause].active'))
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
      if(baseline)return
      assert.ok(text.includes(crew)&&text.includes(cost),JSON.stringify(row[stage]))
      assert.equal(tone,offered?'danger':name==='early'?null:'hold')
      if(offered){
        assert.match(text,prior?/Withdrawal blocks fire until port/:/Time stays paused in Battle orders.*Break off · No launches until port/s)
        if(prepare)assert.match(text,/Target Kelda · Preparing/)
      }else{
        assert.match(text,/Hold fire until port/)
        if(name==='late')assert.match(text,/3s to burst/)
        assert.doesNotMatch(text,/Target Kelda · Preparing|Break off for port|Request a report/)
      }
    }
    await read('before')
    if(exits&&!baseline&&name==='early'){
      await use('#patrolTaskNow')
      await use('#patrolDesk [data-act=brief]')
      await p.keyboard.press('q')
      await use('#passageReview [data-act=confirmPassage]')
      assert.ok(!await p.isVisible('#panel'))
      assert.ok(await p.isVisible(leave))
      await use('#patrolDesk [data-act=brief]')
      row.switched=await p.innerText('#panel')
      assert.match(row.switched,/West exit circle/)
      assert.match(row.switched,/Target Kelda · Preparing/)
      await p.keyboard.press('Escape')
      await use('#deskClose')
    }
    if(clockTest){
      const pause=p.locator('#top [data-act=pause]')
      const inspect=()=>pause.evaluate(el=>{
        const r=el.getBoundingClientRect(),style=getComputedStyle(el,'::before')
        return {focus:document.activeElement.dataset.act||document.activeElement.id,
          paused:el.classList.contains('active'),key:el.getAttribute('aria-keyshortcuts'),
          cue:style.content,box:[r.x,r.y,r.width,r.height],
          clear:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
          desk:document.querySelector('#patrolDesk').hidden?null:document.querySelector('#deskTitle').textContent}
      })
      row.initial=await inspect()
      if(width===1440){
        const r=await p.locator(leave).boundingBox()
        await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
      }else{
        await p.locator(leave).focus()
        await p.keyboard.down('Space')
        await p.keyboard.down('Space')
        await p.keyboard.up('Space')
      }
      row.accepted=await inspect()
      await shot('accepted')
      assert.equal(row.accepted.paused,true)
      assert.equal(row.accepted.key,keys?'X':'Space')
      assert.equal(await p.innerText('#clock'),row.clock)
      assert.match(await p.innerText('#crewCall'),/Hold fire until port/)
      if(!baseline){
        assert.equal(row.accepted.focus,'pause')
        assert.ok(row.accepted.clear)
        assert.deepEqual(row.accepted.box,row.initial.box)
        assert.ok(row.accepted.cue.includes(row.accepted.key)&&row.accepted.cue.includes('Resume'))
      }
      await p.keyboard.press('Space')
      row.next=await inspect()
      console.log(width,name,row.accepted.focus,row.next.paused,row.next.desk)
      if(baseline){
        assert.equal(row.next.desk,'Systems')
        await p.keyboard.press('Escape')
      }else{
        assert.equal(row.next.desk,null)
        assert.equal(row.next.paused,false)
        assert.ok(row.next.cue.includes('Pause'))
        // Stop before the next tick so both branches save identical choices.
        await p.keyboard.press(keys?'x':'Space')
        assert.ok((await inspect()).paused)
      }
    }else if(direct){
      await use('#patrolTaskNow')
      await use('#patrolDesk [data-act=brief]')
      assert.equal(await p.evaluate(()=>document.activeElement.id),'panelTitle')
      await p.keyboard.press('Tab')
      assert.ok(await p.isVisible(action+':focus'))
      await use(action)
      await p.keyboard.press('Enter')
      assert.equal(await p.evaluate(()=>document.activeElement.id),'panelTitle')
      assert.equal(await p.isVisible(action),false)
      row.receipt=await p.innerText('#panel')
      assert.match(row.receipt,/Hold fire until port/)
      assert.ok(await p.isVisible('[data-act=pause].active'))
      assert.equal(await p.innerText('#clock'),row.clock)
      await shot('receipt')
      await p.keyboard.press('Escape')
      await use('#deskClose')
    }else await use(leave)
    await read('after')
    if(direct)assert.equal(row.receipt,row.after.text)
    await use('#ownWeapons')
    row.weapons=await p.innerText('#weaponDrawer')
    assert.match(row.weapons,/Launches locked until port/i)
    await use('#closeWeapons')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
    const {state:restored,inputs}=loadCaptain({getItem:()=>saved}).replay
    assert.deepEqual(inputs.filter(([,key])=>key==='breakOff'),[[s.time,'breakOff',null]])
    if(exits)assert.deepEqual(inputs.filter(([,key])=>key==='selectExit'),!baseline&&name==='early'?[[s.time,'selectExit',null]]:[])
    const helm=v=>[v.targetHeading,v.targetSpeed,v.targetDepth,v.battle.guided]
    assert.deepEqual(helm(restored),helm(s))
    row.saved=hash(saved)
    assert.equal(restored.time,s.time)
    assert.equal(restored.battle.ammo,s.battle.ammo)
    assert.ok(!restored.battle.prepared)
    assert.equal((name==='hunt'?restored.battle.flight:restored.battle.response).withdrawn,s.time)
    await p.reload()
    await use('#continueCareer')
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    assert.equal(await p.innerText('#panel'),row.after.text)
    console.log(width,name,row.saved)
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])for(const name of Object.keys(saves))await check(name,...size)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
