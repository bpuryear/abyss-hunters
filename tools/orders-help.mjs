// BUILD=/tmp/orders-before.html OUT=results/help-before node tools/orders-help.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/orders-help'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
const url='http://localhost/play'
await mkdir(out,{recursive:true})
const fixture=async file=>JSON.parse(await readFile('docs/evidence/'+file+'.json','utf8'))
const saves={convoy:(await fixture('convoy-shell/with')).save,ocean:(await fixture('core203/play/report')).runs[0].raw}
try{
  for(const [name,raw] of Object.entries(saves)){
    const p=await browser.newPage({hasTouch:true,storageState:{cookies:[],origins:[{origin:new URL(url).origin,
      localStorage:[{name:'abyss.single.1',value:raw}]}]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=key=>p.keyboard.press(key)
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    const panel=p.locator('#panel')
    for(const [width,height,scale] of [[960,600,120],[1150,720,120],[1151,720,120],[1152,720,120],[1280,720,100],[1440,900,120],[1920,1080,100]]){
      await p.setViewportSize({width,height})
      if(p.url()===url)await p.evaluate(scale=>localStorage.setItem('options',JSON.stringify({scale})),scale)
      else await p.addInitScript(scale=>{
        if(!localStorage.getItem('options'))localStorage.setItem('options',JSON.stringify({scale}))
      },scale)
      await p.goto(url)
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      await p.locator('#home [data-act=continueBattle]').press('Enter')
      const task=p.locator('#patrolTaskNow')
      await task.waitFor({state:'visible'})
      const before=await storage(),clock=await p.innerText('#clock')
      await task.press('Enter')
      await p.locator('#patrolDesk [data-act=brief]').press('Enter')
      await p.waitForSelector('#panel[open].battleBrief')
      const run=await panel.evaluate(el=>{
        const b=el.querySelector('.briefBody')
        return {first:b.firstElementChild.innerText,scroll:b.scrollHeight-b.clientHeight,
          overflow:b.scrollWidth-b.clientWidth,focus:document.activeElement.id,
          summaries:[...b.querySelectorAll('summary')].map(s=>s.innerText)}
      })
      Object.assign(run,{name,width,height,scale,clock})
      report.runs.push(run)
      const shot=stage=>width===960&&p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:88})
      await shot('initial')
      const summary=p.locator('#patrolHelp summary')
      const settle=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      const geometry=()=>panel.evaluate(panel=>{
        const help=panel.querySelector('#patrolHelp'),body=help.parentElement
        const summary=help.querySelector('summary'),r=summary.getBoundingClientRect()
        const b=body.getBoundingClientRect(),group=help.getBoundingClientRect()
        const hit=el=>{
          const box=el.getBoundingClientRect()
          return [box.left+3,box.right-3].every(x=>[box.top+3,box.bottom-3].every(y=>
            el.contains(document.elementFromPoint(x,y))))
        }
        return {x:r.x+r.width/2,y:r.y+r.height/2,open:help.open,focused:summary===document.activeElement,
          revealed:group.top>=b.top-1&&group.bottom<=b.bottom+1&&body.scrollWidth===body.clientWidth,
          reachable:[summary,...panel.querySelectorAll(':scope > button')].every(hit)}
      })
      if(await summary.count()){
        for(const method of ['mouse','touch']){
          const start=await geometry()
          assert.ok(!start.open&&start.reachable)
          const activate=()=>method==='mouse'?p.mouse.click(start.x,start.y):p.touchscreen.tap(start.x,start.y)
          await activate()
          await settle()
          const expanded=await geometry()
          assert.ok(expanded.open&&expanded.revealed&&expanded.reachable)
          if(method==='mouse')await shot('expanded')
          await activate()
          await settle()
          assert.ok(await p.isVisible('#panel[open].battleBrief'),'repeat activated a decision')
          const end=await geometry()
          const delta=Math.hypot(start.x-expanded.x,start.y-expanded.y)
          run[method]={x:start.x,y:start.y,delta,closed:!end.open,focus:expanded.focused&&end.focused}
          if(!baseline){
            assert.ok(delta<=1&&end.reachable&&!end.open,JSON.stringify(run))
            assert.ok(run[method].focus)
          }
          if(end.open)await summary.press('Space')
          await settle()
        }
      }
      if(!baseline){
        assert.equal(run.focus,'panelTitle')
        assert.ok(run.first.includes(clock))
        assert.equal(run.overflow,0)
        assert.equal(run.scroll,0)
        await panel.locator('#panelTitle').focus()
        await press('Enter')
        assert.ok(await panel.isVisible())
        for(let i=0;i<10&&!await p.locator('#patrolHelp summary:focus').count();i++)await press('Tab')
        assert.ok(await p.locator('#patrolHelp summary:focus').count())
        await press('Enter')
        await p.waitForFunction(()=>{
          const help=document.querySelector('#patrolHelp'),r=help.getBoundingClientRect()
          const frame=help.parentElement.getBoundingClientRect()
          return help.open&&r.top>=frame.top-1&&r.bottom<=frame.bottom+1
        },null,{timeout:3000})
        assert.ok((await geometry()).focused)
        await press('Space')
        assert.ok(await p.locator('#patrolHelp:not([open])').count())
        assert.ok((await geometry()).focused)
        await press('Enter')
        await settle()
        assert.ok((await geometry()).open)
      }
      await press('Escape')
      await panel.waitFor({state:'hidden'})
      assert.ok(await p.locator('#patrolDesk [data-act=brief]:focus').count())
      assert.equal(await p.innerText('#clock'),clock)
      assert.ok(await p.isVisible('[data-act=pause].active'))
      assert.deepEqual(await storage(),before)
      console.log(name,width,scale,run.scroll)
    }
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
