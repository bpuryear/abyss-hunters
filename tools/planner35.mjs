// Run at project root. BASELINE=1 BUILD=../Abyss-0.34.0.html OUT=/tmp/before35 captures the old title.
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BASELINE==='1'
const out=resolve(process.env.OUT||'results/planner35')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  const action=name=>p.locator('[data-act="'+name+'"]:visible').last()
  const click=name=>action(name).click()
  const clock=async()=> (await p.innerText('#clock')).slice(0,5)
  const capture=async name=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.screenshot({path:resolve(out,name+'.png')})
  }
  const pausedChart=async target=>{
    await p.waitForSelector('[data-act=pause].active')
    assert.ok(await p.isVisible('#map')&&await p.isHidden('#sea'),'Expected chart')
    assert.equal(await clock(),target)
  }
  await p.goto(url)
  const planner=p.locator('#planner')
  const number=p.locator('#encounterNumber')
  const launch=action('launchPlan')
  async function layout(name){
    await capture(name)
    const layout=await planner.evaluate(el=>{
      const panel=el.closest('dialog')||el
      const issues=[]
      for(const node of new Set([panel,el,...panel.querySelectorAll('input,button,canvas')])){
        const r=node.getBoundingClientRect()
        if(!r.width||!r.height)continue
        const label=node.id||node.textContent.trim().slice(0,28)
        if(r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5)issues.push(label+' outside viewport')
        if(node.scrollWidth>node.clientWidth+1)issues.push(label+' horizontal overflow')
        if(node.matches('button,input')&&!node.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push(label+' obscured')
      }
      return {height:panel.offsetHeight,scroll:panel.scrollHeight-panel.clientHeight,issues}
    })
    console.log(name,layout)
    assert.deepEqual(layout.issues,[])
  }
  async function checkPlanner(){
    await click('planner')
  if(await p.locator('[data-size=drill]').count())await p.click('[data-size=drill]')
    await planner.waitFor()
    await layout('planner120')
    for(const value of ['', '-1', '1.5', '4294967296']){
      await number.fill(value)
      assert.ok(await launch.isDisabled(),'Invalid encounter accepted '+JSON.stringify(value))
    }
    await capture('invalid')
    for(const value of ['0','4294967295']){
      await number.fill(value)
      assert.ok(await launch.isEnabled(),'Boundary value rejected '+value)
      assert.equal(await number.inputValue(),value)
    }
    for(const [id,weather] of [[97,'Calm'],[197,'Settled'],[92,'Gale']]){
      await p.locator('[data-preset="'+id+'"]').click()
      assert.equal(await number.inputValue(),String(id))
      assert.ok(await launch.isEnabled())
      const preview=await planner.evaluate(el=>{
        const clone=el.cloneNode(true)
        clone.querySelectorAll('[data-preset]').forEach(n=>n.remove())
        return clone.textContent.replace(/\s+/g,' ').trim()
      })
      console.log(id,preview.slice(0,360))
      assert.match(preview,new RegExp(weather,'i'),'Expected '+weather+' in preview')
      if(id===97)await capture('calm')
    }
    await p.locator('[data-route=outer]').click()
    await p.locator('[data-watch="2"]').click()
    assert.match(await p.innerText('[data-route=north]'),/330 m radius · 03:26/)
    assert.match(await p.innerText('[data-route=outer]'),/290 m radius · 03:13/)
    await layout('outer')
    const checkPlan=async name=>{
      assert.match(await p.innerText('#objective'),/Outer reach/i)
      await capture(name)
      await click('menu')
      assert.match(await p.innerText('#panel'),/Outer reach · Extra stores/)
      assert.match(await p.innerText('#panel'),/Encounter\s+#?92\b/i)
    }
    const enter=async key=>{
      // Activate both controls in one turn so the initial clock is deterministic.
      await action(key).evaluate(b=>{
        b.click()
        document.querySelector('[data-act=pause]').click()
      })
      await p.waitForSelector('#game.single.exterior #sea:visible')
      await p.waitForSelector('[data-act=pause].active')
      assert.equal(await clock(),'00:00')
      await click('chart')
      await pausedChart('00:00')
    }
    await enter('launchPlan')
    await click('pause')
    await p.waitForFunction(()=>!document.querySelector('#clock').innerText.startsWith('00:00'))
    await click('pause')
    const time=await clock()
    await pausedChart(time)
    await checkPlan('chart')
    await click('saveBattle')
    await p.waitForFunction(()=>document.querySelector('#panel h2')?.innerText==='Battle saved')
    await p.reload()
    await action('continueBattle').waitFor()
    await capture('saved')
    await click('continueBattle')
    await pausedChart(time)
    await checkPlan('restored')
    await click('restart')
    await enter('replay')
    await checkPlan('restarted')
    const {startEncounter}=await import('../planner.js')
    const {encodeBattle}=await import('../single-check.js')
    const classic=encodeBattle(startEncounter(92,false,0,false),[])
    await p.evaluate(raw=>localStorage.setItem('abyss.single.1',raw),classic)
    await click('saveBattle')
    assert.match(await p.innerText('#panel'),/Classic timing · North passage · Standard.*Outer reach · Extra stores/)
    await capture('replace')
    await p.reload()
    await click('continueBattle')
    await pausedChart('00:00')
    await click('menu')
    assert.match(await p.innerText('#panel'),/Classic timing · North passage · Standard/)
    console.log('Encounter 92, Outer reach, restored at',time,'and restarted at 00:00')
  }
  await action('single').waitFor()
  await capture('title')
  if(!baseline){
    await click('planner')
  if(await p.locator('[data-size=drill]').count())await p.click('[data-size=drill]')
    await planner.waitFor()
    await layout('planner')
    await p.keyboard.press('Escape')
    await planner.waitFor({state:'hidden'})
  }
  await click('settings')
  await p.selectOption('#scale','120')
  await click('close')
  await p.mouse.move(1190,30)
  await capture('title120')
  if(baseline){
    assert.deepEqual(errors,[])
    console.log('Baseline title captured',out)
  }else{
    await checkPlanner()
    assert.deepEqual(errors,[])
    console.log('Planner passed',out)
  }
}finally{await browser.close()}
