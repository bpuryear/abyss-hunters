// BUILD=/tmp/p900-old.html OUT=/tmp/p900-resize-old node tools/crew-resize.mjs --baseline
// BUILD=/tmp/p900-one.html OUT=/tmp/p900-resize-one node tools/crew-resize.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/crew-resize'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,scale:100,sha256:createHash('sha256').update(body).digest('hex'),
  browser:browser.version(),runs:[],errors:[],losses:[]}
function inspect(){
  const q=sel=>document.querySelector(sel),f=document.activeElement,r=f.getBoundingClientRect()
  return {width:innerWidth,height:innerHeight,shell:q('#game').classList.contains('patrolShell'),
    time:q('#clock').innerText.slice(0,5),paused:!!q('[data-act=pause].active'),
    orders:['heading','speed','depth'].map(id=>q('#'+id).value),
    focus:f.id||f.dataset.act||f.tagName,outline:getComputedStyle(f).outline,
    ring:f!==document.body&&f.matches(':focus-visible')&&r.top>=0&&r.bottom<=innerHeight&&
      r.left>=0&&r.right<=innerWidth&&f.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
    offer:q('#crewCall').checkVisibility()?q('#crewCall').innerText:'',
    buttons:[...document.querySelectorAll('#crewCall button')].filter(b=>b.checkVisibility()).map(b=>b.dataset.act),
    hint:q('#hintText').innerText}
}
try{
  for(const [name,width,target] of [['resize',1280,959],['fresh',900,900],['expiry',900,900],['prior',900,899],['small',899,800],['prior800',800,799],['compact',799,760],['fallback',760,759]]){
    const expiry=name==='expiry',expected=target>=760?'stationsToggle':'pause'
    const p=await browser.newPage({viewport:{width,height:720},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale:100})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const now=new Date('2026-01-01')
    await p.clock.install({time:now})
    const press=k=>p.keyboard.press(k)
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    const run={name,width,target,expected}
    report.runs.push(run)
    async function capture(stage){
      const data=run[stage]=await p.evaluate(inspect)
      await p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:88})
      console.log(name,stage,data.width,data.time,data.focus,data.ring,data.paused,data.hint)
      return data
    }
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const before=await storage()
    if(baseline&&!await p.isVisible('#training'))await p.locator('#newPatrol').press('Enter')
    for(const sel of ['#training','[data-act=crewDrill]'])await p.locator(sel+':visible').press('Enter')
    await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
    await press('Escape')
    await p.waitForSelector('#crewCall button:visible')
    if(expiry){
      await p.clock.pauseAt(new Date(+now+60000))
      await press('Space')
    }
    // Move from Patch to Skip by keyboard without deciding either option.
    await p.locator('#crewCall [data-act=patch]').focus()
    await press('Tab')
    const focused=await capture('focused')
    assert.equal(focused.focus,'declinePatch')
    assert.equal(focused.paused,!expiry)
    assert.equal(focused.time,'03:03')
    if(!focused.shell)report.losses.push(name+' initial layout missing Stations')
    if(width!==target){
      await p.setViewportSize({width:target,height:720})
      // Give both the media-query listener and the next frame time to run.
      await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
      await capture('narrow')
    }
    const narrow=run.narrow??focused
    assert.equal(narrow.width,target)
    assert.equal(narrow.focus,'declinePatch')
    assert.deepEqual(narrow.orders,focused.orders)
    if(narrow.shell!==(target>=760))report.losses.push(name+' wrong layout at '+target)
    if(!narrow.ring)report.losses.push(name+' Skip focus not visible')
    assert.deepEqual(narrow.buttons,['patch','declinePatch'])
    if(expiry){
      for(let i=0;i<11;i++)await p.clock.fastForward(1000)
      const last=await capture('last')
      assert.equal(last.time,'03:14')
      assert.equal(last.focus,'declinePatch')
      await p.clock.fastForward(1000)
    }else await press('Space')
    const after=await capture('after')
    assert.deepEqual(after.orders,focused.orders)
    assert.deepEqual(await storage(),before)
    run.storageUnchanged=true
    if(after.buttons.length||!after.ring||after.focus!==expected)report.losses.push(name+' actions still present or focus lost')
    if(expiry){
      assert.equal(after.time,'03:15')
      assert.equal(after.paused,false)
      run.expiryReceipt=after.offer.includes('Drive patch window closed')
      if(!run.expiryReceipt)report.losses.push(name+' no expiry receipt')
    }else{
      if(!after.paused||after.time!=='03:03')report.losses.push(name+' Space changed pause or time')
      if(!/Patch saved for a later breach/.test(after.hint))report.losses.push(name+' no Skip receipt')
      // Space must still operate the clock from either fallback.
      if(after.paused){
        await p.clock.pauseAt(new Date(+now+60000))
        await press('Space')
        await p.clock.fastForward(1000)
        const live=await capture('live')
        assert.ok(!await p.locator('#patrolDesk').isVisible())
        assert.equal(live.paused,false)
        assert.equal(live.time,'03:04')
        assert.equal(live.focus,after.focus)
        await press('Space')
        await p.clock.fastForward(1000)
        const stopped=await capture('paused')
        assert.ok(stopped.paused&&stopped.ring&&stopped.focus===after.focus)
        assert.equal(stopped.time,live.time)
        assert.deepEqual(stopped.orders,focused.orders)
        assert.deepEqual(await storage(),before)
      }
    }
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
