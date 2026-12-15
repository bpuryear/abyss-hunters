// BUILD=dist/Abyss.html OUT=results/inset48 node tools/inset48.mjs
// Compare public chart labels across a paused trip through the exterior inset.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/inset48')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  p.setDefaultTimeout(60000)
  const errors=[],frames=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const click=key=>p.locator('[data-act='+key+']:visible').last().click()
  await p.locator('[data-act=ocean]').evaluate(b=>{
    b.click()
    const pause=document.querySelector('[data-act=pause]')
    if(!pause.classList.contains('active'))pause.click()
  })
  await p.waitForSelector('#sea:visible')
  await click('convoy')
  await p.click('[data-member=G2]:visible')
  assert.match(await p.innerText('#watch'),/WATCHING BERGEN/i)
  await click('chart')
  const map=p.locator('#map')
  await map.evaluate(async canvas=>{
    await document.fonts.ready
    const ctx=canvas.getContext('2d')
    const draw=ctx.fillText.bind(ctx),reset=ctx.setTransform.bind(ctx)
    window.insetTest={labels:[],wheels:0,drags:0}
    canvas.addEventListener('wheel',()=>window.insetTest.wheels++)
    canvas.addEventListener('pointermove',e=>{if(e.buttons===1)window.insetTest.drags++})
    ctx.setTransform=(...args)=>{
      window.insetTest.labels=[]
      return reset(...args)
    }
    ctx.fillText=(text,x,y,...args)=>{
      if(/^(BERGEN|SABLE|CONVOY)\b|km from Sable/i.test(text)){
        const pt=ctx.getTransform().transformPoint({x,y})
        window.insetTest.labels.push({text,x:Math.round(pt.x),y:Math.round(pt.y)})
      }
      return draw(text,x,y,...args)
    }
  })
  async function capture(name){
    await p.mouse.move(3,3)
    await p.screenshot({path:resolve(out,name+'.png')})
    const state=await map.evaluate(canvas=>({
      ...window.insetTest,width:canvas.width,height:canvas.height,
      clock:document.querySelector('#clock').textContent,
      pressed:document.querySelector('[data-act=pair]').getAttribute('aria-pressed')
    }))
    assert.match(state.clock,/^00:00/)
    assert.ok(await p.isVisible('[data-act=pause].active'))
    frames.push({name,...state})
    await writeFile(resolve(out,'states.json'),JSON.stringify(frames,null,2)+'\n')
    console.log(name,state)
    return state
  }
  async function wheel(n){
    const box=await map.boundingBox()
    const x=box.x+box.width*.47,y=box.y+box.height*.45
    await p.mouse.move(x,y)
    await p.mouse.wheel(0,-120)
    await p.waitForFunction(n=>window.insetTest.wheels===n,n)
    return {x,y}
  }
  await click('pair')
  const initial=await capture('paired')
  assert.equal(initial.pressed,'true')
  for(const label of [/^BERGEN\b/i,/^SABLE\b/i,/\b12\.76 km from Sable$/i])
    assert.ok(initial.labels.some(v=>label.test(v.text)&&v.x>=0&&v.y>=0&&v.x<initial.width&&v.y<initial.height),String(label))
  await p.keyboard.press('v')
  await p.waitForSelector('#sea:visible')
  await p.waitForSelector('#map:visible')
  assert.match(await p.innerText('#watch'),/WATCHING BERGEN/i)
  const inset=await capture('inset')
  assert.ok(inset.width<initial.width&&inset.height<initial.height)
  const {x,y}=await wheel(1)
  const before=await map.evaluate(c=>c.toDataURL())
  await p.mouse.down()
  await p.mouse.move(x+34,y-22,{steps:4})
  await p.mouse.up()
  const moved=await capture('dragged')
  assert.ok(moved.drags>0)
  assert.ok(before!==await map.evaluate(c=>c.toDataURL()),'Inset did not repaint after drag')
  await p.keyboard.press('v')
  await p.waitForSelector('#sea',{state:'hidden'})
  await p.waitForSelector('[data-act=pair]:visible')
  const restored=await capture('restored')
  assert.equal(restored.pressed,'true')
  assert.deepEqual(restored.labels,initial.labels,'Inset input changed the paired chart')
  await wheel(2)
  await p.waitForSelector('[data-act=pair][aria-pressed="false"]')
  const manual=await capture('manual')
  assert.equal(manual.pressed,'false')
  assert.ok(!manual.labels.some(v=>/km from Sable/i.test(v.text)))
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
}finally{await browser.close()}
