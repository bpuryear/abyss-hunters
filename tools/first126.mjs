// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/first126')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=()=>p.clock.fastForward(150)
  const act=name=>p.locator('[data-act="'+name+'"]:visible').last()
  async function click(el){
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,'Control clipped: '+el)
    assert.ok(await el.evaluate(e=>{
      const r=e.getBoundingClientRect()
      return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),'Control obscured: '+el)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await tick()
  }
  const paused=()=>p.isVisible('[data-act=pause].active')
  const key=async k=>{await p.keyboard.press(k);await tick()}
  summary.viewport={width,height}
  async function shot(name){
    await p.mouse.move(1,1)
    await tick()
    const state=await p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      const visible=e=>e&&e.getClientRects().length>0
      const active=q('#panel').open?q('#panel'):visible(q('#home'))?q('#home'):q('#top')
      const buttons=[...active.querySelectorAll('button')].filter(visible).map(el=>{
        const r=el.getBoundingClientRect()
        return {id:el.dataset.act||el.dataset.rate,label:el.innerText,hit:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),inside:r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}
      })
      return {screen:active.id,buttons,clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),view:visible(q('#sea'))?'exterior':visible(q('#map'))?'chart':'home',hint:active.id==='home'?q('#menuHint').innerText:active.id==='panel'?active.innerText:q('#hint').innerText}
    })
    summary.steps.push({name,...state})
    console.log(name,state.screen,state.clock,state.view,state.hint,state.buttons.filter(b=>!b.hit||!b.inside))
    await p.screenshot({path:resolve(out,name+'.jpg'),quality:85})
    return state
  }
  assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
  if(await p.isVisible('#newPatrol')){
    await click(p.locator('#newPatrol'))
    await act('ocean').focus()
  }
  const first=await shot('home')
  const orders=await p.textContent('#menuOrders')
  assert.equal(orders.replaceAll('\u00a0',' '),'Hunt Petrel. Then stay in the East exit for 12 s.')
  assert.match(await p.innerText('#menuLocation'),/Norwegian Sea/i)
  assert.doesNotMatch(await p.innerText('#home'),/Scenario ID/i)
  assert.match(await p.innerText('#menuConditions'),/Limit 22 min/)
  assert.equal(first.screen,'home')
  await key('Enter')
  summary.startedPaused=await paused()
  if(!summary.startedPaused)await key('Space')
  await p.waitForSelector('#sea:visible')
  await p.clock.fastForward(1800)
  const open=await shot('first')
  assert.equal(await p.innerText('#liveLeg p:visible'),'Now · Hunt Petrel')
  assert.equal(await p.textContent('.selectedExit small:visible'),'◆ Return · East · Hold 12 s')
  assert.match(open.clock,/^00:00/)
  assert.ok(open.paused&&open.view==='exterior')
  await key('v')
  const chart=await shot('chart')
  assert.ok(chart.paused&&chart.view==='chart')
  assert.equal(chart.clock,open.clock)
  assert.equal(await p.innerText('#objective:visible'),'Now · Hunt Petrel')
  assert.equal(await p.textContent('#mainLane small:visible'),'◆ Return · East · 12 s')
  await key('Space')
  assert.ok(!await paused())
  for(let i=0;i<6&&(await p.innerText('#clock'))===chart.clock;i++)await p.clock.fastForward(500)
  await key('Space')
  assert.ok(await paused())
  assert.notEqual(await p.innerText('#clock'),chart.clock)
  await key('Escape')
  const menu=await shot('paused')
  assert.equal(menu.screen,'panel')
  assert.match(menu.hint,/Scenario ID 1987/i)
  await click(act('quit'))
  await click(act('home'))
  const home=await shot('returned')
  assert.equal(home.screen,'home')
  assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
  assert.ok(summary.steps.every(s=>s.buttons.every(b=>b.hit&&b.inside)),'Hidden or clipped navigation control')
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'live.json'),JSON.stringify(summary,null,2)+'\n')
}
