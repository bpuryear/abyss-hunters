// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/formation73')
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
  async function shot(name,formation,id,inset){
    await p.mouse.move(1,1)
    await p.clock.fastForward(1800)
    await tick()
    const state=await p.evaluate(()=>{
      const read=q=>document.querySelector(q)
      return {
        clock:read('#clock').innerText,watch:read('#watch').innerText,
        labels:[...document.querySelectorAll('#formationLabels button')].filter(el=>el.getClientRects().length).map(el=>{
          const r=el.getBoundingClientRect()
          return {ship:el.dataset.ship,x:r.x,y:r.y,clear:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
        }),
        helm:['heading','speed','depth'].map(id=>read('#'+id).value),
        selected:[...document.querySelectorAll('#groupWatch [data-member][aria-pressed=true]')].map(e=>e.dataset.member),
        pressed:read('#groupWatch [data-act=formation]')?.getAttribute('aria-pressed'),
        button:read('#groupWatch [data-act=formation]')?.innerText,
        map:read('#map').getBoundingClientRect().toJSON()
      }
    })
    summary.steps.push({name,...state})
    console.log(name,state.watch,state.pressed,state.selected,state.map.width)
    const bytes=await p.screenshot({path:resolve(out,name+'.png')})
    summary.steps.at(-1).hash=createHash('sha256').update(bytes).digest('hex')
    assert.ok(await paused()&&await p.isVisible('#sea'))
    assert.match(state.clock,/^00:00/)
    assert.equal(state.clock,summary.steps[0].clock)
    assert.deepEqual(state.helm,summary.steps[0].helm)
    assert.equal(state.pressed,String(formation))
    assert.equal(await p.isVisible('#map'),inset!=='hidden')
    if(inset!=='hidden')assert.equal(await act('wide').getAttribute('aria-pressed'),String(inset==='large'))
    assert.equal(state.labels.length,formation?3:0)
    assert.ok(state.labels.every(l=>l.clear),'obscured ship tag')
    if(formation)assert.match(state.watch,/convoy formation/i)
    else assert.match(state.watch,id==='G1'?/watching fjord/i:/watching puffin/i)
    if(!formation||state.selected.length)assert.deepEqual(state.selected,[id])
    return state
  }
  await click(act('ocean'))
  await key('Space')
  await p.waitForSelector('#sea:visible')
  await click(act('convoy'))
  await shot('fjord',false,'G1','small')
  await click(mode)
  const normal=await shot('formation',true,'G1','small')
  await key('v')
  assert.ok(await p.isHidden('#formationLabels'))
  await key('v')
  const fromChart=await shot('after-chart',true,'G1','small')
  assert.deepEqual(fromChart.labels,normal.labels)
  await key('p')
  await p.waitForSelector('#photoTools:visible')
  await click(act('switchBoat'))
  await key('Escape')
  const fromPhoto=await shot('after-photo',true,'G1','small')
  assert.deepEqual(fromPhoto.labels,normal.labels)
  await key('i')
  assert.match(await p.innerText('#cameraName'),/Convoy formation.*Fjord/i)
  await key('Escape')
  if(process.env.LOCK){
    const lock=act('lockFrame')
    assert.ok(await p.isHidden('[data-act=common]'))
    await key('g')
    assert.equal(await lock.getAttribute('aria-pressed'),'true')
    await key('i')
    await key('Escape')
    assert.equal(await lock.getAttribute('aria-pressed'),'true')
    await shot('locked',true,'G1','small')
    await click(act('wide'))
    await tick()
    assert.equal(await lock.getAttribute('aria-pressed'),'false')
    assert.match(await p.innerText('#watch'),/Tracking resumed/)
    await shot('resumed',true,'G1','large')
    await click(lock)
    await key('v')
    await key('v')
    assert.equal(await lock.getAttribute('aria-pressed'),'false')
  }else await click(act('wide'))
  const large=await shot('formation-large',true,'G1','large')
  assert.ok(large.map.width>normal.map.width)
  if(process.env.LABELS){
    const labels=act('shipLabels')
    await click(labels)
    assert.ok(await p.isHidden('#formationLabels'))
    await key('v')
    await key('v')
    assert.ok(await p.isHidden('#formationLabels'))
    assert.equal(await labels.innerText(),'Show labels')
    await key('l')
    assert.ok(await p.isVisible('#formationLabels'))
  }
  await click(act('inset'))
  await shot('formation-hidden',true,'G1','hidden')
  await click(p.locator('#groupWatch [data-member=G3]'))
  const puffin=await shot('puffin',false,'G3','hidden')
  await click(mode)
  await shot('formation-puffin',true,'G3','hidden')
  await click(mode)
  const restored=await shot('puffin-return',false,'G3','hidden')
  assert.equal(restored.watch,puffin.watch)
  assert.deepEqual(summary.errors,[])
}finally{
  await b.close()
  await writeFile(resolve(out,'formation.json'),JSON.stringify(summary,null,2)+'\n')
}
