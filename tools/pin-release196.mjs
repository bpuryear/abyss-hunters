// Check that controls reclaim the paused exterior without issuing helm orders.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core196/release'
const viewport={width:1440,height:900}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const log={sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),viewport,steps:[],errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=()=>p.clock.fastForward(350)
  async function click(selector){
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
  }
  await click('[data-act=ocean]')
  await tick()
  await p.waitForSelector('#sea:visible')
  if(!await p.isVisible('[data-act=pause].active'))await p.keyboard.press('Space')
  await tick()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const pin='[data-act=pinCamera]'
  async function check(step,pressed=false,view='corner'){
    await tick()
    const state=await p.evaluate(selector=>{
      const q=id=>document.querySelector(id)
      const el=q(selector),{x,y,width,height}=el.getBoundingClientRect()
      return {clock:q('#clock').textContent,paused:!!q('[data-act=pause].active'),
        orders:['heading','speed','depth'].map(id=>+q('#'+id).value),
        view:q('#photoTools').getClientRects().length?'photo':!q('#sea').getClientRects().length?'chart':q('#game.bridge')?'corner':'full',
        pressed:el.getAttribute('aria-pressed'),label:el.textContent,title:el.title,
        bounds:width?{x,y,width,height}:null,
        fits:!!width&&x>=0&&y>=0&&x+width<=innerWidth&&y+height<=innerHeight&&
          el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1&&
          el.contains(document.elementFromPoint(x+width/2,y+height/2))}
    },pin)
    log.steps.push({step,...state})
    assert.equal(state.pressed,String(pressed),step)
    assert.match(state.title,pressed?/Resume following Sable/:/up to 500 m/,step)
    assert.equal(state.label,pressed?'Follow Sable':'Fix camera',step)
    assert.equal(Boolean(state.bounds),view==='corner',step)
    assert.equal(state.view,view,step)
    assert.equal(state.clock,log.steps[0].clock,step)
    assert.deepEqual(state.orders,[36,9,38],step)
    assert.ok(state.paused,step)
    if(view==='corner')assert.ok(state.fits,step)
  }
  const key=k=>p.keyboard.press(k)
  await check('start')
  await key('g')
  await check('G on',true)
  // Off and back on before another animation frame.
  await key('g')
  assert.equal(await p.getAttribute(pin,'aria-pressed'),'false')
  await key('g')
  await check('rapid repin',true)
  await key('g')
  await check('G off')
  async function hold(name){
    await click(pin)
    await check('pin before '+name,true)
  }
  await hold('drag')
  const r=await p.locator('#sea').boundingBox()
  const x=r.x+r.width*.5,y=r.y+r.height*.4
  await p.mouse.move(x,y)
  await p.mouse.down()
  await p.mouse.move(x+90,y+20,{steps:4})
  await p.mouse.up()
  await check('drag')
  await hold('wheel')
  await p.mouse.move(x,y)
  await p.mouse.wheel(0,100)
  await p.waitForSelector(pin+'[aria-pressed=false]',{state:'attached'})
  await check('wheel')
  await hold('photo')
  await key('p')
  await check('photo',false,'photo')
  await key('Escape')
  await check('photo return')
  await hold('chart')
  await key('v')
  await check('chart',false,'chart')
  await key('v')
  await check('chart return')
  await hold('full HUD')
  await click('#moreDetails')
  await check('full HUD',false,'full')
  await click('#moreDetails')
  await check('corner HUD return')
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
