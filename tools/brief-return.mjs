import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'
const out=process.env.OUT||'results/brief-return',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const exits=process.argv.includes('--exits')
const evade=process.argv.includes('--evade')
const frameControl=process.argv.includes('--frame-control')
const covered=process.argv.includes('--covered')
const prior=process.argv.includes('--prior')
const baseline=process.argv.includes('--baseline')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={covered,evade,exits,frameControl,prior,baseline,sha256:hash(body),runs:[],errors:[],passed:false,browser:browser.version()}
await mkdir(out,{recursive:true})
// #102. Read Battle orders without spending the seven-second decision window.
const incoming=(await readFile('docs/evidence/incoming-watch/close.json','utf8')).trim()
const impact=(await readFile('docs/evidence/withdrawal-credit/wolf-out-end.json','utf8')).trim()
const resume='#panel [data-act=resumeBriefing]'
async function checkFrame(p,row){
  const measure=()=>p.locator('#panel').evaluate(panel=>{
    const body=panel.querySelector('.briefBody'),summary=body.querySelector('#patrolHelp summary')
    const frame=panel.getBoundingClientRect(),r=summary.getBoundingClientRect()
    const controls=[summary,...panel.querySelectorAll(':scope > button:not([hidden])')]
    const visible=controls.every(el=>{
      const b=el.getBoundingClientRect()
      return [b.left+3,b.right-3].every(x=>[b.top+3,b.bottom-3].every(y=>el.contains(document.elementFromPoint(x,y))))
    })
    return {top:frame.top,bottom:innerHeight-frame.bottom,overflow:body.scrollWidth-body.clientWidth,
      scroll:body.scrollTop,open:summary.parentElement.open,visible,x:r.x+r.width/2,y:r.y+r.height/2,
      actions:controls.slice(1).map(el=>el.getBoundingClientRect().top)}
  })
  const initial=await measure()
  row.frame={initial}
  assert.equal(initial.scroll,0)
  if(!initial.visible)await p.locator('#patrolHelp summary').scrollIntoViewIfNeeded()
  const start=await measure()
  const toggle=async()=>{
    if(row.width===1920)await p.keyboard.press('Enter')
    else await p.mouse.click(start.x,start.y)
    await p.clock.runFor(80)
  }
  if(row.width===1920){
    for(let n=0;n<10&&!await p.locator('#patrolHelp summary:focus').count();n++)await p.keyboard.press('Tab')
    assert.ok(await p.locator('#patrolHelp summary:focus').count())
  }
  await toggle()
  const expanded=await measure()
  row.frame.expanded=expanded
  if(row.mode==='impact')await p.screenshot({path:out+'/'+row.width+'-help.jpg',quality:89})
  assert.ok(expanded.open)
  await toggle()
  const end=await measure()
  row.frame.end=end
  assert.ok(!end.open)
  if(!frameControl){
    for(const box of [initial,expanded,end]){
      assert.ok(box.top>=19&&box.bottom>=19&&box.visible&&box.overflow===0,JSON.stringify(box))
      assert.ok(Math.abs(box.y-start.y)<=1)
      assert.deepEqual(box.actions,start.actions)
    }
  }
}
async function check(width,height,scale){
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:incoming},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  if(exits&&evade)await p.addInitScript(()=>{
    // Measure the rendered exit rings, independent of the simulation coordinates.
    const proto=CanvasRenderingContext2D.prototype,{arc,stroke}=proto
    let ring
    proto.arc=function(x,y,r,start,end,...args){
      if(this.canvas.id==='map')ring=end-start>=2*Math.PI?[x,y,r]:null
      return arc.call(this,x,y,r,start,end,...args)
    }
    proto.stroke=function(...args){
      if(this.canvas.id==='map'&&ring){
        const gate={'#ffce77':'proposed','#a6efca':'current'}[this.strokeStyle]
        if(gate&&ring[2]>15)(window.gates??={})[gate]=ring
        ring=null
      }
      return stroke.apply(this,args)
    }
  })
  async function use(q){
    const el=p.locator(q+':visible')
    if(width===1920)return el.press('Enter')
    const {x,y,width:w,height:h}=await el.boundingBox()
    await p.mouse.click(x+w/2,y+h/2)
  }
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const pause='[data-act=pause]',close='#panel [data-act=close]'
  for(const mode of evade?['fast','running','hidden']:['paused','running','fast','hidden','impact']){
    const raw=mode==='impact'?impact:incoming
    const time=mode==='impact'?'02:53':'02:27'
    if(evade||mode==='impact')await p.evaluate(([k,v])=>localStorage.setItem(k,v),[captainKey,raw])
    if(mode!=='paused')await p.reload()
    await use('#continueCareer')
    if(mode==='fast'||mode==='hidden'){
      await p.keyboard.press('t')
      await p.keyboard.press('t')
    }
    if(mode!=='paused'&&mode!=='impact')await use(pause)
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    const row={width,height,scale,mode,initial:await p.innerText(close)}
    report.runs.push(row)
    if(mode==='hidden'){
      // Simulate the browser visibility event without moving physical windows.
      await p.evaluate(()=>{
        Object.defineProperty(document,'hidden',{configurable:true,value:true})
        document.dispatchEvent(new Event('visibilitychange'))
        delete document.hidden
        document.dispatchEvent(new Event('visibilitychange'))
      })
    }
    await p.clock.fastForward(2000)
    row.label=await p.innerText(close)
    row.held=await p.innerText('#clock')
    assert.equal(row.held,time)
    row.resume=await p.isVisible(resume)?await p.innerText(resume):null
    assert.ok(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight))
    assert.equal(await p.evaluate(()=>document.activeElement.id),'panelTitle')
    await p.screenshot({path:out+'/'+width+'-'+mode+'.jpg',quality:89})
    if(!prior&&!baseline&&['paused','impact'].includes(mode))await checkFrame(p,row)
    if(exits){
      const before=await p.innerText('#panel')
      const card=p.locator('#crewCall')
      const position=()=>card.evaluate(el=>{
        const {x,y,width}=el.getBoundingClientRect()
        return {x,y,width}
      })
      const original=evade?await position():null
      await p.keyboard.press('q')
      row.routes=await p.innerText('#passageReview')
      await p.screenshot({path:out+'/'+width+'-'+mode+'-routes.jpg',quality:89})
      if(evade&&!baseline){
        assert.match(row.routes,/Incoming torpedo · 7 s left\. Exit orders do not trigger Evade/)
        row.overflow=await p.locator('#passageReview .routeReadings').evaluate(el=>
          [el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
        assert.deepEqual(row.overflow,[0,0])
        row.clear=await p.evaluate(()=>{
          const box=id=>document.getElementById(id).getBoundingClientRect()
          return box('helm').right<=box('hint').left&&box('hint').right<=box('panel').left&&
            Math.abs(box('stage').right-box('panel').left)<=1
        })
        assert.ok(row.clear)
        row.crew=await card.innerText()
        assert.match(row.crew,/Incoming torpedo.*Evade within 7s.*Routine helicopter passage/s)
        row.gates=await card.evaluate(card=>{
          const c=card.getBoundingClientRect(),m=document.getElementById('map').getBoundingClientRect()
          return Object.fromEntries(['current','proposed'].map(key=>{
            const [x,y,r]=window.gates[key],u=m.left+x,v=m.top+y
            const gap=Math.hypot(Math.max(c.left-u,u-c.right,0),Math.max(c.top-v,v-c.bottom,0))-r
            return [key,{x,y,r,gap}]
          }))
        })
        assert.ok(row.gates.current.gap>0)
        assert.equal(row.gates.proposed.gap>0,!covered||width===1920,JSON.stringify(row.gates))
      }
      assert.match(row.routes,/Keep or Esc · Battle orders, paused/)
      await p.clock.fastForward(3000)
      assert.equal(await p.innerText('#clock'),time)
      await p.keyboard.press('Escape')
      assert.equal(await p.innerText('#panel'),before)
      if(evade){
        assert.deepEqual(await position(),original)
        if(row.crew)assert.equal(await card.innerText(),row.crew)
      }
      assert.ok(await p.isVisible('#panel [data-act=briefExits]:focus'))
      await p.keyboard.press('Shift+Tab')
    }
    if(evade){
      const choice='#panel [data-act=evadeBriefing]'
      assert.match(await p.innerText('.battleAlert'),/Evade within 7s.*Time stays paused in Battle orders/)
      if(!exits)await p.keyboard.press('Tab')
      assert.ok(await p.isVisible(choice+':focus'))
      await use(choice)
      await p.keyboard.press('Enter')
      await p.clock.fastForward(2000)
      row.receipt=await p.innerText('#panel')
      assert.equal(await p.innerText('#clock'),time)
      assert.equal(await p.innerText(close),row.label)
      assert.equal(await p.isVisible(choice),false)
      assert.match(row.receipt,/Sable evading.*45s left/)
      assert.match(row.receipt,/Target Petrel · Loaded · Launch suspended/)
      await p.screenshot({path:out+'/'+width+'-'+mode+'-receipt.jpg',quality:89})
    }
    if(mode==='running')await p.keyboard.press('Escape')
    else await use(close)
    row.focus=await p.evaluate(()=>document.activeElement.dataset.act)
    row.destination=await p.innerText('#deskTitle')
    row.paused=await p.isVisible(pause+'.active')
    await p.clock.fastForward(1000)
    row.clock=await p.innerText('#clock')
    console.log(row)
    assert.equal(row.focus,'brief')
    assert.equal(row.destination,'Orders')
    assert.equal(row.paused,mode==='paused'||mode==='hidden'||mode==='impact')
    assert.equal(row.clock,row.paused?time:mode==='fast'?'02:31':'02:28')
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
    if(!baseline&&!prior){
      assert.equal(row.resume,row.paused?'Resume at '+(mode==='hidden'?4:1)+'×':null)
      if(row.paused){
        await use('#patrolDesk [data-act=brief]')
        if(width===1920){
          for(let n=0;n<12&&!await p.locator(resume+':focus').count();n++)await p.keyboard.press('Tab')
          assert.ok(await p.locator(resume+':focus').count())
          await p.keyboard.press('Enter')
        }else await use(resume)
        assert.ok(!await p.isVisible('#panel')&&!await p.isVisible('#patrolDesk'))
        assert.ok(await p.isVisible(pause+':focus')&&!await p.isVisible(pause+'.active'))
        await p.clock.fastForward(1000)
        row.resumed=await p.innerText('#clock')
        assert.equal(row.resumed,mode==='impact'?'02:54':mode==='hidden'?'02:31':'02:28')
        await p.keyboard.press('Space')
        assert.ok(await p.isVisible(pause+'.active'))
        await p.clock.fastForward(1000)
        assert.equal(await p.innerText('#clock'),row.resumed)
        assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
      }
    }
    if(evade){
      if(!row.paused)await use(pause)
      if(await p.isVisible('#deskClose'))await use('#deskClose')
      await p.keyboard.press('Escape')
      await use('[data-act=leaveCareer]')
      await use('[data-act=saveCaptainExit]')
      await p.waitForSelector('#continueCareer:visible')
      const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
      const {state,inputs}=loadCaptain({getItem:()=>saved}).replay
      assert.deepEqual(inputs.filter(([,key])=>key==='evade'),[[147,'evade',null]])
      assert.equal(state.battle.ammo,5)
      assert.equal(state.battle.prepared.id,'C04')
      const helm=s=>[s.targetHeading,s.targetSpeed,s.targetDepth]
      assert.deepEqual(helm(state),helm(loadCaptain({getItem:()=>incoming}).replay.state))
      row.saved=hash(saved)
      await p.reload()
      await use('#continueCareer')
      assert.equal(await p.innerText('#clock'),mode==='running'?'02:28':'02:31')
      row.bank=await p.innerText('#ownWeapons small')
      assert.equal(row.bank,mode==='running'?'Hold · 44s':'Hold · 41s')
    }
    if(!baseline){
      assert.equal(row.label,'Back to Orders · '+(row.paused?'Stay paused':mode==='fast'?'Resume at 4×':'Resume at 1×'))
      if(mode==='hidden')assert.match(row.initial,/Resume at 4×/)
    }
  }
  await p.close()
}
try{
  await check(1440,900,120)
  await check(1920,1080,150)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
