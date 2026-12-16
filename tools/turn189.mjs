// FILM=1 OUT=results/stern-film node tools/turn189.mjs captures a 4 s wide stern pass.
// Add BEAM=1 to film the same passage in profile.
// Compare broadside and stern views through a manual turn. Override BUILD, OUT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const film=process.env.FILM==='1'
const wide=film||process.env.WIDE==='1'
const out=process.env.OUT||(film?'results/stern-film':'docs/evidence/core189/'+(wide?'wide/':'')+(process.env.BUILD?'before':'play'))
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:Number(process.env.WIDTH||1440),height:Number(process.env.HEIGHT||900)},broadside={x:120,y:wide?28:110},drag={x:155,y:wide?15:35}
const log={viewport,broadsideDrag:broadside,drag,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  const start=await p.locator('[data-act=ocean]').boundingBox()
  await p.mouse.click(start.x+start.width/2,start.y+start.height/2)
  await p.mouse.move(1,1)
  await tick(150)
  await p.waitForSelector('#sea:visible')
  await p.keyboard.press('Space')
  await tick(150)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  async function advance(){
    await p.keyboard.press('Space')
    for(let i=0;i<8;i++)await tick(1000)
    assert.ok(!await p.isVisible('[data-act=pause].active'))
    await p.keyboard.press('Space')
    await tick(150)
  }
  const helm=async()=>({
    heading:await p.inputValue('#heading'),speed:await p.inputValue('#speed'),depth:await p.inputValue('#depth'),
    actual:await p.locator('#headingVal,#speedVal,#depthVal').allTextContents()
  })
  async function capture(name){
    await tick(350)
    await tick(350)
    const angle=await p.innerText('#viewRibbon b')
    const clock=await p.innerText('#clock')
    const paused=await p.isVisible('[data-act=pause].active')
    for(const selector of ['#game.bridge','#sea','#viewRibbon','#map','#helm','#clock'])assert.ok(await p.isVisible(selector),selector)
    assert.ok(paused)
    assert.match(angle,/^[0-9]{3}°$/)
    const range=await p.textContent('#range')
    const jpg=await p.screenshot({path:out+'/'+name+'.jpg',quality:84})
    log[name]={angle,clock,paused,range,helm:await helm(),bytes:jpg.length}
  }
  const r=await p.locator('#sea').boundingBox()
  const x=r.x+r.width*.5,y=r.y+r.height*.4
  async function orbit(drag,reverse=false){
    await p.mouse.move(reverse?x+drag.x:x,reverse?y+drag.y:y)
    await p.mouse.down()
    await p.mouse.move(reverse?x:x+drag.x,reverse?y:y+drag.y,{steps:5})
    await p.mouse.up()
    await p.mouse.move(1,1)
  }
  if(wide){
    await p.mouse.move(x,y)
    await p.mouse.wheel(0,440)
    await tick(350)
    await tick(350)
  }
  await advance()
  await orbit(broadside)
  await capture('broadside')
  assert.match(log.broadside.clock,/^00:08 /)
  const cruise=await p.locator('#helm .thermal button').boundingBox()
  await p.mouse.click(cruise.x+cruise.width/2,cruise.y+cruise.height/2)
  await p.mouse.move(1,1)
  await p.locator('#heading').press('PageUp')
  await p.locator('#heading').blur()
  await tick(150)
  log.order=await helm()
  const change=Number(log.order.heading)-Number(log.broadside.helm.heading)
  assert.ok(change>=25&&change<=45)
  assert.equal(log.order.speed,'16')
  assert.equal(log.order.depth,log.broadside.helm.depth)
  assert.deepEqual(log.order.actual,log.broadside.helm.actual)
  assert.equal(await p.innerText('#clock'),log.broadside.clock)
  await advance()
  await capture('turn')
  assert.match(log.turn.clock,/^00:16 /)
  assert.notEqual(log.turn.range,log.broadside.range)
  assert.notDeepEqual(log.turn.helm.actual,log.broadside.helm.actual)
  assert.equal(log.turn.helm.heading,log.order.heading)
  assert.equal(log.turn.helm.speed,'16')
  await orbit(drag)
  await capture('stern')
  assert.notEqual(log.stern.angle,log.turn.angle)
  if(process.env.PHOTO==='1'){
    await p.keyboard.press('p')
    await tick(350)
    assert.ok(await p.isVisible('#photoTools'))
    await p.screenshot({path:out+'/photo.jpg',quality:84})
    await p.keyboard.press('Escape')
    await capture('restored')
    assert.deepEqual(log.restored.helm,log.stern.helm)
    assert.equal(log.restored.angle,log.stern.angle)
    assert.equal(log.restored.clock,log.stern.clock)
  }
  await orbit(drag,true)
  await capture('returned')
  for(const state of [log.stern,log.returned]){
    assert.deepEqual(state.helm,log.turn.helm)
    assert.equal(state.clock,log.turn.clock)
    assert.equal(state.range,log.turn.range)
  }
  const delta=Math.abs(parseInt(log.returned.angle,10)-parseInt(log.turn.angle,10))
  assert.ok(Math.min(delta,360-delta)<=2)
  if(film){
    const beam=process.env.BEAM==='1'
    if(!beam)await orbit(drag)
    await capture('start')
    assert.equal(log.start.angle,beam?log.returned.angle:log.stern.angle)
    assert.equal(log.start.clock,log.stern.clock)
    const fps=16,frames=[]
    log.film={angle:beam?'beam':'stern',fps,frames}
    const orders=async()=>{
      const {heading,speed,depth}=await helm()
      return {heading,speed,depth}
    }
    const startOrders=await orders()
    log.film.startOrders=startOrders
    await p.keyboard.press('Space')
    assert.ok(!await p.isVisible('[data-act=pause].active'))
    for(let i=0,elapsed=0;i<fps*4;i++){
      const ms=Math.round(1000*(i+1)/fps)
      await tick(ms-elapsed)
      elapsed=ms
      const file='frame-'+String(i).padStart(3,'0')+'.jpg'
      const jpg=await p.screenshot({path:out+'/'+file,quality:95,
        style:'body *{visibility:hidden!important} #sea{visibility:visible!important}'})
      frames.push({file,ms,sha256:createHash('sha256').update(jpg).digest('hex')})
      if((i+1)%fps===0){
        const clock=await p.innerText('#clock')
        console.log(file,clock)
        assert.equal(clock.slice(0,5),'00:'+(16+(i+1)/fps))
        assert.deepEqual(await orders(),startOrders)
      }
    }
    await p.keyboard.press('Space')
    await capture('end')
    log.film.endOrders=await orders()
    assert.deepEqual(log.film.endOrders,startOrders)
    assert.equal(new Set(frames.map(f=>f.sha256)).size,fps*4)
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
