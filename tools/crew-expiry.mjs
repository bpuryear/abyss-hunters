// BUILD=/tmp/expiry-before.html OUT=/tmp/ex-old node tools/crew-expiry.mjs --baseline
// OUT=/tmp/ex-one node tools/crew-expiry.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/crew-expiry'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  const views=[['chart',960,600,120],['exterior',1280,720,100]]
  for(const [view,width,height,scale] of views)for(const gap of ['resize','accelerate',250,500,16,0]){
    if(process.argv.includes('--resize-only')&&gap!=='resize')continue
    if(view==='exterior'&&typeof gap==='string')continue
    const run={view,width,height,scale,gap}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    const press=k=>p.keyboard.press(k),tick=()=>p.clock.fastForward(1000)
    const shot=name=>p.screenshot({path:out+'/'+view+'-'+(gap?gap+'-':'')+name+'.jpg',quality:88})
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    const clock=()=>p.innerText('#clock')
    async function sample(stage,time){
      const state=run[stage]=await p.evaluate(()=>{
        const q=sel=>document.querySelector(sel),call=q('#crewCall')
        const crew=call.getBoundingClientRect(),water=q('#hintText').getBoundingClientRect()
        return {separate:crew.bottom<=water.top||crew.right<=water.left||crew.left>=water.right,
          time:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
          exterior:q('#game').classList.contains('exterior'),
          orders:['heading','speed','depth'].map(id=>q('#'+id).value),
          message:call.checkVisibility()?call.innerText:'',
          task:q('#crewTask').checkVisibility()?q('#crewTask').innerText:'',
          buttons:[...call.querySelectorAll('button')].filter(b=>b.checkVisibility()).map(b=>b.dataset.act),
          warning:q('#hintText').checkVisibility()?q('#hintText').innerText:''}
      })
      if(time)assert.equal(state.time,time)
      assert.equal(state.paused,stage==='start'||stage==='paused')
      assert.equal(state.exterior,view==='exterior')
      assert.deepEqual(state.orders,run.start.orders)
      await shot(stage)
      return state
    }
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const before=await storage()
    if(baseline&&!await p.isVisible('#training'))await p.locator('#newPatrol').press('Enter')
    for(const sel of ['#training','[data-act=crewDrill]'])await p.locator(sel+':visible').press('Enter')
    await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
    await press('Escape')
    if(view==='exterior'){
      await press('v')
      await p.waitForSelector('#game.exterior #sea:visible')
    }
    await p.clock.pauseAt(new Date(+start+60000))
    await sample('start','03:03')
    await press('Space')
    // One real game tick per browser animation frame, with no crew response.
    for(let i=0;i<16&&await clock()!=='03:14';i++)await tick()
    assert.deepEqual((await sample('last','03:14')).buttons,['patch','declinePatch'])
    if(gap){
      if(gap==='accelerate')await tick() // first shown at 1×
      if(gap==='resize'){
        await p.setViewportSize({width:759,height})
        await p.clock.fastForward(16)
        await p.waitForSelector('#game:not(.patrolShell)')
      }
      for(let i=0;i<5;i++)await press('t')
      assert.equal(await p.locator('[data-rate="32"]').first().evaluate(el=>el.classList.contains('active')),true)
      const advance=ms=>p.clock.fastForward(ms)
      if(gap==='resize'){
        await advance(500)
        await p.setViewportSize({width,height})
        await p.clock.fastForward(16)
        await p.waitForSelector('#game.patrolShell')
        assert.equal((await sample('returned','03:30')).message,'')
        await p.close()
        continue
      }
      if(gap!=='accelerate')await advance(gap)
      if(gap===16)await advance(16)
      const first=await sample('first',gap===16||gap==='accelerate'?'03:15':gap===250?'03:22':'03:30')
      await press('Space')
      await advance(3000)
      const paused=await sample('paused',first.time)
      await press('Space')
      for(let i=0;i<3;i++)await advance(250)
      for(let i=0;i<4;i++)await press('t') // 8× to avoid the end of the drill
      for(let i=0;i<4;i++)await advance(250)
      await advance(220)
      const late=await sample('late')
      for(const state of [first,paused,late]){
        if(!state.task.includes('Drive patch window closed'))report.losses.push(view+' '+gap+' '+state.time+' missing receipt')
        assert.deepEqual(state.buttons,[])
        assert.match(state.warning,/Water/)
        assert.ok(state.separate)
      }
      await advance(160)
      assert.equal((await sample('clear')).message,'')
      await press('k')
      await press('/')
      await p.keyboard.type('patch window closed')
      run.history=await p.locator('#allLog [data-time]:visible').evaluateAll(rows=>rows.map(el=>+el.dataset.time))
      assert.deepEqual(run.history,[195,111])
      assert.deepEqual(await storage(),before)
      await p.close()
      continue
    }
    await tick()
    for(const [stage,time] of [['expired','03:15'],['receipt','03:20']]){
      if(stage==='receipt')for(let i=0;i<5;i++)await tick()
      const state=await sample(stage,time)
      assert.deepEqual(state.buttons,[])
      assert.match(state.warning,/Water/)
      if(!state.task.includes('Drive patch window closed'))report.losses.push(view+' '+time+' missing receipt')
    }
    await tick()
    assert.equal((await sample('clear','03:21')).message,'')
    await press('k')
    await press('/')
    const search=p.locator('#reportSearch')
    assert.ok(await search.evaluate(el=>el===document.activeElement))
    await p.keyboard.type('patch window closed')
    const matches=p.locator('#allLog [data-time]:visible')
    run.matches=await matches.evaluateAll(rows=>rows.map(el=>({time:+el.dataset.time,text:el.innerText})))
    await shot('search')
    console.log(view,run.expired,run.matches)
    const slider=p.locator('#logClock')
    const target=p.locator('#allLog [data-time="195"]:visible')
    if(await target.count()===1){
      assert.equal(run.matches[0].time,195)
      const point=await target.evaluate(el=>{
        const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
        return el.contains(document.elementFromPoint(x,y))?[x,y]:null
      })
      run.hit=point
      run.layout=await target.evaluate(el=>{
        const box=sel=>{const r=document.querySelector(sel).getBoundingClientRect();return [r.top,r.bottom]}
        return {row:box('#allLog [data-time="195"]'),list:box('#allLog'),back:box('#panel>[data-act=close]')}
      })
      if(point)await p.mouse.click(...point)
      else{
        report.losses.push(view+' 03:15 entry covered')
        await press('Enter')
      }
      assert.equal(await slider.inputValue(),'195')
      run.reading=await p.innerText('#watchReading output b')
      assert.equal(run.reading,'Review 03:15')
      run.context=await p.evaluate(()=>{
        const root=document.querySelector('#watchHistory')
        const rect=root.getBoundingClientRect()
        const read=sel=>{
          const el=document.querySelector(sel),r=el.getBoundingClientRect()
          return {text:el.innerText,bounds:[r.top,r.bottom],visible:r.top>=rect.top&&r.bottom<=rect.bottom&&
            r.width>0&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
        }
        return {top:rect.top,scroll:root.scrollTop,age:read('#watchAge'),time:read('#watchReading output b')}
      })
      assert.ok(run.context.age.visible&&run.context.time.visible)
      assert.deepEqual(run.matches.map(r=>r.time),[195,111])
      console.log(view,run.hit,run.context)
      await shot('review')
      await p.locator('#watchReading button').press('Enter')
    }else{
      report.losses.push(view+' Watch matches: '+run.matches.length)
      await press('Escape')
    }
    assert.equal(await search.inputValue(),'')
    assert.equal(await slider.inputValue(),'201')
    await tick()
    assert.equal(await clock(),'03:21')
    await press('Escape')
    assert.ok(await p.locator('#panel').isHidden())
    await tick()
    await sample('live','03:22')
    assert.deepEqual(await storage(),before)
    run.storageUnchanged=true
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
