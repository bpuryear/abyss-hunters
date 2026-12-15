// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/live113')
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
  const mode=p.locator('#groupWatch [data-act=formation]')
  async function shot(name){
    await p.mouse.move(1,1)
    await p.clock.fastForward(1800)
    await tick()
    const state=await p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      const tags=[...document.querySelectorAll('#formationLabels [data-ship]')].filter(el=>el.getClientRects().length).map(el=>{
        const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
        return {ship:el.dataset.ship,x,y,leader:parseFloat(el.style.getPropertyValue('--leader')),clear:el.contains(document.elementFromPoint(x,y))}
      })
      const mode=q('#groupWatch [data-act=formation]')
      return {
        orders:{time:q('#clock').innerText,rate:q('[data-rate].active').dataset.rate,
          helm:['heading','speed','depth'].map(id=>q('#'+id).value),guide:q('[data-act=guide]').textContent},
        watch:q('#watch').innerText,tags,inset:q('#map').getBoundingClientRect().width,
        selected:q('#groupWatch [data-member][aria-pressed=true]')?.dataset.member,
        button:mode.innerText,overflow:mode.scrollWidth-mode.clientWidth,
        formation:mode.getAttribute('aria-pressed')==='true',locked:q('[data-act=lockFrame]').getAttribute('aria-pressed')==='true'
      }
    })
    summary.steps.push({name,...state})
    console.log(name,state.watch,state.button,state.locked,state.orders.time,state.orders.rate)
    await p.screenshot({path:resolve(out,name+'.jpg'),quality:77})
    assert.ok(await paused()&&await p.isVisible('#sea'))
    assert.equal(state.tags.length,state.formation?3:0)
    assert.ok(state.tags.every(t=>t.clear))
    assert.ok(state.overflow<=1,'Formation button overflow')
    return state
  }
  await click(act('ocean'))
  await key('Space')
  await p.waitForSelector('#sea:visible')
  await click(act('convoy'))
  await click(mode)
  await key('g')
  const start=await shot('fixed')
  assert.ok(start.formation&&start.locked)
  assert.match(start.button,/Fjord/i)
  await click(p.locator('#formationLabels [data-ship=G3]'))
  await click(p.locator('[data-rate="4"]'))
  await key('Space')
  assert.ok(!await paused())
  for(let i=0;i<12&&(await p.innerText('#clock')).slice(0,5)<'00:05';i++)await p.clock.fastForward(500)
  await key('Space')
  const away=await shot('paused-away')
  assert.equal(away.selected,'G3')
  assert.equal(away.orders.rate,'4')
  assert.match(away.orders.time,/^00:0[4-9]/)
  await key('r')
  const back=await shot('return')
  assert.ok(back.formation&&back.locked)
  assert.match(back.button,/Fjord/i)
  assert.deepEqual(back.orders,away.orders)
  assert.equal(back.inset,start.inset)
  summary.anchorMovement=back.tags.map((tag,i)=>{
    const prior=start.tags[i]
    assert.equal(tag.ship,prior.ship)
    return Math.hypot(tag.x-prior.x,tag.y-prior.y)
  })
  console.log('Tag movement in pixels',summary.anchorMovement)
  assert.ok(summary.anchorMovement.every(dx=>dx<22)&&summary.anchorMovement.some(dx=>dx>0))
  await click(p.locator('#formationLabels [data-ship=G2]'))
  await key('m')
  const wide=await shot('wide-away')
  assert.equal(wide.selected,'G2')
  assert.ok(wide.inset>back.inset)
  assert.match(wide.button,/Back to fixed view/i)
  await key('r')
  const edge=await shot('edge')
  assert.ok(edge.formation&&!edge.locked)
  assert.match(edge.button,/Fjord/i)
  assert.match(edge.watch,/Tracking resumed · edge/i)
  assert.equal(edge.inset,wide.inset)
  for(const state of [wide,edge])assert.deepEqual(state.orders,back.orders)
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'live.json'),JSON.stringify(summary,null,2)+'\n')
}
