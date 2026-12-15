// BASELINE=1 checks the previous standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'
const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.142.0.html':'dist/Abyss.html'))
const out=process.env.OUT||('/tmp/heat143'+(baseline?'-old':''))
await mkdir(out,{recursive:true})
const raw='[15,15,331,[[0,"ocean112",1,"auto"],[0,"speed",16],[300,"speed",20]],1013007050]'
assert.equal(decodeBattle(raw).state.battle.drive.heat,55)
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas']})
const log={baseline,viewport,raw,sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),steps:[],errors:[]}
try{
  const p=await b.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const el=p.locator(selector+':visible')
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
    await tick(125)
  }
  async function read(name,shot=false){
    const data=await p.evaluate(()=>({
      time:document.querySelector('#clock').innerText.slice(0,5),
      order:+document.querySelector('#speed').value,
      thermal:document.querySelector('.thermal span').textContent,
      paused:!!document.querySelector('[data-act=pause].active'),
      rate:+document.querySelector('[data-rate].active').dataset.rate,
      hint:document.querySelector('#hintText').innerText
    }))
    log.steps.push({name,...data})
    console.log(name,data)
    if(shot)await p.screenshot({path:out+'/'+name+'.jpg',quality:86})
    return data
  }
  for(const mode of ['assist','next','manual']){
    await p.evaluate(({raw,assist})=>{
      localStorage.setItem('abyss.single.1',raw)
      localStorage.setItem('options',JSON.stringify({assist}))
    },{raw,assist:mode==='assist'})
    await p.reload()
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await click('[data-act=continueBattle]')
    if(mode==='assist'){
      const before=await read('start')
      assert.equal(before.time,'05:31')
      assert.match(before.thermal,/55%/)
      assert.ok(before.paused)
    }
    if(mode==='next')await p.keyboard.press('n')
    else{
      await click('[data-rate="32"]')
      await p.keyboard.press('Space')
    }
    await tick(1000)
    const event=await read(mode,mode==='assist')
    assert.equal(event.order,20)
    if(mode==='manual'){
      assert.equal(event.time,'06:03')
      assert.equal(event.rate,32)
      assert.ok(!event.paused)
      assert.match(event.thermal,/Cooling.*51s/)
      continue
    }
    assert.ok(event.paused)
    if(baseline){
      assert.equal(event.time,'05:54')
      assert.match(event.thermal,/Cooling.*60s/)
      continue
    }
    assert.equal(event.time,'05:44')
    assert.equal(event.rate,1)
    assert.match(event.thermal,/81%/)
    assert.match(event.hint,/Drive heat/i)
    assert.equal(await p.getAttribute('.rates [aria-pressed=true]','data-rate'),'1')
    assert.match(event.hint,/16 kn avoids it/)
    assert.equal(await p.locator('.thermal .heatChoice').count(),1)
    if(mode==='assist'){
      await click('.thermal button')
      const order=await read('ordered')
      assert.equal(order.order,16)
      assert.equal(order.time,event.time)
      assert.ok(order.paused)
      assert.match(order.hint,/16 kn set/)
      assert.equal(await p.locator('.thermal .heatChoice').count(),0)
      await p.keyboard.press('Space')
      for(let i=0;i<12;i++)await tick(1000)
      const cooled=await read('cooled',true)
      assert.equal(cooled.time,'05:56')
      assert.equal(cooled.order,16)
      assert.ok(!cooled.paused)
      assert.match(cooled.thermal,/Heat 63%/)
    }
  }
  if(process.env.FINISH&&!baseline){
    const close='[15,3235947510,315,[[0,"ocean112",0,"auto"],[0,"speed",16],[60,"speed",0],[180,"takePilot",null],[315,"divert",null],[315,"speed",20]],1343152410]'
    assert.equal(decodeBattle(close).state.time,315)
    log.close=close
    for(const burst of [false,true]){
      await p.evaluate(save=>{
        localStorage.setItem('abyss.single.1',save)
        localStorage.setItem('options',JSON.stringify({assist:true}))
      },close)
      await p.reload()
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      await click('[data-act=continueBattle]')
      if(!burst)await click('.thermal button')
      await click('[data-rate="32"]')
      await p.keyboard.press('Space')
      if(burst){
        for(let i=0;i<4&&!await p.isVisible('[data-act=pause].active');i++)await tick(1000)
        const stop=await read('decision',true)
        assert.equal(stop.time,'06:31')
        assert.equal(stop.order,20)
        assert.equal(stop.rate,1)
        assert.ok(stop.paused)
        await click('.thermal button')
        await click('[data-rate="32"]')
        await p.keyboard.press('Space')
      }
      for(let i=0;i<40&&!await p.isVisible('#reviewTime');i++)await tick(1000)
      const result=await read(burst?'burst':'fixed',true)
      assert.ok(await p.isVisible('#reviewTime'))
      assert.equal(result.time,burst?'21:55':'22:00')
      assert.match(await p.innerText('#panel'),burst?/Passage cleared/i:/Time expired/i)
      assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),close)
    }
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await b.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
