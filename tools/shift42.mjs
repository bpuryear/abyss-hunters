// Run from repository root with BUILD=dist/Abyss.html OUT=results/shift42 node tools/shift42.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/shift42')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(60000)
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const click=a=>p.locator('[data-act='+a+']:visible').last().click()
  const snap=async name=>{await p.mouse.move(6,10);await p.waitForTimeout(500);await p.screenshot({path:resolve(out,name+'.png')})}
  await click('planner')
  await p.click('[data-size=ocean]')
  await p.click('[data-preset="197"]')
  assert.equal(await p.inputValue('#encounterNumber'),'197')
  const chartText=await p.textContent('#returnChart')
  assert.match(chartText,/8\.66 km/)
  assert.match(chartText,/7\.83 km/)
  await snap('plan')
  async function launch(action){
    await p.locator('[data-act='+action+']:visible').evaluate(button=>{
      button.click()
      document.querySelector('[data-act=pause]').click()
    })
    await p.waitForSelector('#sea:visible')
    await click('chart')
    assert.match(await p.innerText('#clock'),/^00:00/)
    assert.equal(await p.innerText('#range'),'8.66 km')
  }
  async function geometry(name){
    await p.waitForSelector('[data-act=pause].active')
    await p.waitForSelector('#map:visible')
    // Read the rendered circles after Patrol resets the chart. Check both
    // axes, since centre distances alone cannot catch a reflected layout.
    await p.locator('#map').evaluate(canvas=>{
      const ctx=canvas.getContext('2d')
      const arc=ctx.arc.bind(ctx)
      window.circles=[]
      ctx.arc=(x,y,r,...args)=>{
        window.circles.push({x,y,r})
        return arc(x,y,r,...args)
      }
    })
    await click('local')
    await snap(name)
    const gates=await p.locator('#map').evaluate(canvas=>{
      const w=canvas.clientWidth,h=canvas.clientHeight
      const scale=Math.min((w-80)/40000,(h-100)/26000)
      return [[5100,7000,330],[-300,7828,290]].map(([x,y,r])=>
        window.circles.find(c=>Math.abs(c.x-(w/2+x*scale))<1&&Math.abs(c.y-(h/2+(3000-y)*scale))<1&&Math.abs(c.r-r*scale)<1))
    })
    assert.ok(gates.every(Boolean),'Expected both easterly passages in '+name)
    const frame={clock:await p.innerText('#clock'),range:await p.innerText('#range'),roster:await p.innerText('#unitList'),gates}
    console.log(name,frame.clock,frame.range,gates)
    return frame
  }
  await launch('launchPlan')
  const opening=await geometry('start')
  await click('pause')
  await p.waitForFunction(()=>!document.querySelector('#clock').innerText.startsWith('00:00'))
  await click('pause')
  const saved=await geometry('saved')
  await click('menu')
  await click('saveBattle')
  await p.waitForFunction(()=>document.querySelector('#panel h2')?.innerText==='Battle saved')
  await p.reload()
  await click('continueBattle')
  assert.deepEqual(await geometry('restored'),saved)
  await click('menu')
  await click('restart')
  await launch('replay')
  assert.deepEqual(await geometry('retry'),opening)
  await click('changeLane')
  assert.equal(await p.innerText('#range'),'7.83 km')
  assert.deepEqual(errors,[])
  console.log('PASS · seed 197 retains both passages through save, reload and replay')
}finally{await browser.close()}
