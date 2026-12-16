// Run at the repository root. Requires the standalone build.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/transfer136')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const width=Number(process.env.WIDTH||1280),height=width*9/16
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const reload=process.argv.includes('--reload')
const report={reload,width,height,sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),captures:[],errors:[]}
try{
  const p=await browser.newPage({viewport:{width,height}})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const saves=()=>p.evaluate(()=>Object.keys(localStorage).filter(key=>key.startsWith('abyss.single.')))
  assert.deepEqual(await saves(),[])
  await p.clock.pauseAt(new Date(+start+120000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const el=p.locator(selector+':visible').last()
    const {x,y}=await el.evaluate(b=>{
      b.scrollIntoView({block:'nearest'})
      const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      if(b.disabled||!b.contains(document.elementFromPoint(x,y)))throw Error('Covered or disabled '+b.innerText)
      return {x,y}
    })
    await p.mouse.click(x,y)
  }
  async function shot(name){
    await p.mouse.move(2,2)
    await tick(150)
    const capture=await p.evaluate(()=>{
      const by=id=>document.getElementById(id)
      const clipped=[...document.querySelectorAll('#panel[open],#panel[open] button,#dispatchDesk')].filter(el=>{
        if(!el.checkVisibility()||el.closest("details:not([open])"))return false
        const r=el.getBoundingClientRect()
        return el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1||r.x< -1||r.y< -1||r.right>innerWidth+1||r.bottom>innerHeight+1
      }).map(el=>el.id||el.innerText)
      return {clipped,dialog:by('panel').open?by('panel').innerText:null,time:by('clock').innerText}
    })
    report.captures.push({name,...capture})
    console.log(name,capture.clipped,capture.time)
    await p.screenshot({quality:88,path:resolve(out,name+'.jpg')})
    return capture
  }
  let saved
  if(await p.isVisible('#newPatrol')){
    if(!await p.isVisible('#training'))await click('#newPatrol')
    await click('#training')
  }else await click('[data-act=planner]')
  await click('[data-act=dispatchDrill]')
  await shot('desk')
  if(!process.env.BASELINE){
    await click('[data-act=pilotDesk]')
    await shot('pilot')
    const paused=()=>p.isVisible('[data-act=pause].active')
    const done=()=>p.isVisible('#singleReview summary')
    const first=width===1280?'A':'B'
    for(const watch of [first,first==='A'?'B':'A']){
      for(const divert of [false,true]){
        const action=divert?'retryPilot':watch!==first?'otherPilot':first==='A'?'pilotFirst':'pilotSecond'
        await click('[data-act='+action+']')
        if(!divert&&watch===first)await click('#pilotStart')
        await tick(100)
        assert.equal(await paused(),true)
        assert.match(await p.innerText('#chartReading'),/Fjord · 10:43.*Holds swapped.*East 210 s · West 12 s/s)
        if(!divert)await shot(watch)
        const originalHeading=await p.inputValue('#heading')
        await p.keyboard.press('q')
        await tick(100)
        assert.ok(await p.isVisible('#passageReview'))
        if(!divert){
          await shot(watch+'-routes')
          const buttons=await p.locator('#passageReview footer button').evaluateAll(list=>list.map(b=>{
            const {backgroundColor,color,border,boxShadow}=getComputedStyle(b)
            return {backgroundColor,color,border,boxShadow}
          }))
          assert.equal(buttons.length,2)
          assert.deepEqual(buttons[0],buttons[1])
          assert.ok(await p.isVisible('#panel h2:focus'))
          await p.keyboard.press('Enter')
          assert.ok(await p.isVisible('#passageReview'))
          await p.keyboard.press('Tab')
          assert.ok(await p.isVisible('#passageReview [data-act=confirmPassage]:focus-visible'))
          await p.keyboard.press('Tab')
          assert.ok(await p.isVisible('#passageReview [data-act=close]:focus-visible'))
        }
        await click('#passageReview [data-act='+(divert?'confirmPassage':'close')+']')
        assert.equal(await paused(),true)
        assert.match(await p.innerText('#clock'),/^10:43/)
        assert.equal(await p.inputValue('#speed'),'16')
        assert.equal(await p.inputValue('#heading'),originalHeading)
        // Selecting West now releases automatic steering. Issue a separate
        // helm command via the visible range input for each manual crossing.
        if(divert){
          assert.match(await p.innerText('#helm .instrument:has(#heading) .edgeNotice'),/Manual helm/)
          await shot(watch+'-manual')
          await click('#patrolTaskNow')
          assert.match(await p.innerText('#orderDetails'),/Manual/)
          await p.keyboard.press('Escape')
          await click('[data-helm-edit=heading]')
          const heading=watch==='A'?318:332
          await p.locator('#heading').press('End')
          for(let h=359;h>heading;h--)await p.keyboard.press('ArrowLeft')
          assert.equal(await p.inputValue('#heading'),String(heading))
          await p.keyboard.press('Escape')
          await tick(100)
        }
        if(reload&&!divert&&watch===first){
          for(const selector of ['#stationsToggle','[data-act=menu]','[data-act=saveLoad]','[data-act=saveBattle]']){
            await click(selector)
            await tick(100)
          }
          saved=await p.evaluate(()=>localStorage.getItem('abyss.single.1'))
          assert.ok(saved)
          await p.reload()
          await tick(300)
          if(await p.isVisible('#chooseSave'))await click('#chooseSave')
          await tick(100)
          await click('[data-act=continueBattle]')
          await tick(100)
          assert.equal(await paused(),true)
          assert.match(await p.innerText('#clock'),/^10:43/)
          await shot(watch+'-restored')
        }
        for(let i=0;i<25&&!await done();i++){
          await p.keyboard.press('n')
          await tick(100)
          for(let j=0;j<80&&!await done()&&!await paused();j++)await tick(1000)
        }
        const end=await shot(watch+(divert?'-divert':'-stay'))
        assert.ok(await done())
        const won=watch==='A'?!divert:divert
        assert.ok(end.dialog.includes('Pilot transfer · Watch '+watch))
        const seed='#512345'+(watch==='A'?'145':'241')
        assert.ok(!end.dialog.includes(seed))
        await p.locator('#singleReview summary').press('Enter')
        await tick(100)
        const id=p.locator('#reviewMission').getByText(seed,{exact:true})
        assert.ok(await id.isVisible())
        await id.scrollIntoViewIfNeeded()
        assert.ok(await id.evaluate(e=>{
          const r=e.getBoundingClientRect()
          return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }))
        if(!divert)await p.screenshot({path:resolve(out,watch+'-review.jpg'),quality:88})
        await p.keyboard.press('Escape')
        await tick(100)
        assert.ok(!await id.isVisible())
        assert.equal(end.dialog.includes('Patrol complete'),won)
        assert.ok(end.time.startsWith(won?watch==='A'?'21:44':'21:59':'22:00'))
      }
    }
  }
  if(saved){
    assert.deepEqual(await saves(),['abyss.single.1'])
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),saved)
  }else assert.deepEqual(await saves(),[])
  assert.deepEqual(report.errors,[])
  assert.deepEqual(report.captures.flatMap(c=>c.clipped),[])
  console.log('PASS')
}finally{
  await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
