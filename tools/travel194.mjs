// Compare with BUILD=../Abyss-0.193.0.html. Override OUT or CHROME as needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.193.0.html')??false
const out=process.env.OUT||'docs/evidence/core194/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={baseline,runs:[],sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
async function check(viewport){
  const run={viewport}
  log.runs.push(run)
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(1,1)
    await tick(150)
  }
  await click('[data-act=ocean]')
  await p.waitForSelector('#sea:visible')
  if(!await p.isVisible('[data-act=pause].active'))await p.keyboard.press('Space')
  await tick(150)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))

  await p.keyboard.press('v')
  const map=p.locator('#map'),measure='[data-act=measure]',clear='[data-act=clearMeasure]'
  async function record(name,order=false){
    await tick(200)
    const state=run[name]={
      actual:await p.innerText('#speedVal'),
      time:await p.isVisible('#measureTime')?await p.innerText('#measureTime'):'',
      paused:await p.isVisible('[data-act=pause].active'),
      clock:await p.innerText('#clock'),
      mode:await p.textContent('#helmMode'),
      orders:{heading:await p.inputValue('#heading'),depth:await p.inputValue('#depth'),speed:await p.inputValue('#speed')},
      review:await p.isVisible('#detourPreview'),
      length:await p.isVisible('#measureLength')?await p.innerText('#measureLength'):'',
      button:await p.innerText(measure),
      active:await p.getAttribute(measure,'aria-pressed'),
      clear:await p.isVisible(clear)
    }
    assert.ok(state.paused&&await map.isVisible()&&!await p.isVisible('#game.exterior'),name)
    assert.ok(!state.review&&!await p.isVisible('#panel[open]'),name)

    assert.equal(state.mode,run.initial.mode,name)
    assert.deepEqual(state.orders,order?{...run.initial.orders,speed:'16'}:run.initial.orders,name)
    if(state.time){
      const match=state.time.match(/^≈ (\d+)m (\d+)s\n(\d+\.\d) kn over ground$/)
      assert.ok(match,state.time)
      const knots=Number(match[3]),metres=parseFloat(state.length)*1000
      state.seconds=Number(match[1])*60+Number(match[2])
      assert.ok((await p.textContent('#groundTrack')).includes(match[3]+' kn'),state.time)
      // The displayed length rounds to 10 m and the displayed speed to 0.1 kn.
      assert.ok(state.seconds>=(metres-5)/((knots+.05)*.514444))
      assert.ok(state.seconds<=Math.ceil((metres+5)/((knots-.05)*.514444)))
      const boxes=await p.locator('#plotTools > :visible,#zoom > :visible').evaluateAll(els=>els.map(el=>{
        const {left,top,right,bottom}=el.getBoundingClientRect()
        return {id:el.id||el.dataset.act,left,top,right,bottom}
      }))
      for(const [i,a] of boxes.entries()){
        assert.ok(a.left>=0&&a.top>=0&&a.right<=viewport.width&&a.bottom<=viewport.height,a.id)
        for(const b of boxes.slice(i+1))assert.ok(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top,JSON.stringify([a,b]))
      }
      state.toolbar=boxes.map(b=>[b.id,Math.round(b.left),Math.round(b.right)])
    }
  }
  async function point(x,y){
    const r=await map.boundingBox()
    const pos={x:r.x+x*r.width,y:r.y+y*r.height}
    assert.ok(await map.evaluate((el,{x,y})=>document.elementFromPoint(x,y)===el,pos))
    await p.mouse.click(pos.x,pos.y)
    await p.mouse.move(1,1)
    await tick(150)
  }
  const shot=name=>p.screenshot({path:out+'/'+name+'-'+viewport.width+'.jpg',quality:82})
  await record('initial')
  assert.equal(run.initial.time,'')
  await click(measure)
  await point(.21,.66)
  await record('first')
  assert.equal(run.first.time,'')
  await point(.41,.49)
  await record('completed')
  assert.match(run.completed.length,/\d+(?:[.,]\d+)?\s*(?:km|m)\b/i)
  assert.equal(run.completed.clock,run.initial.clock)
  assert.ok(run.completed.clear)
  if(!baseline)assert.match(run.completed.time,/\d/)
  await shot('completed')
  await click('#helm .thermal button')
  await record('ordered',true)
  assert.equal(run.ordered.clock,run.initial.clock)
  assert.equal(run.ordered.actual,run.initial.actual)
  assert.equal(run.ordered.time,run.completed.time)
  assert.equal(run.ordered.length,run.completed.length)
  await shot('ordered')
  await p.keyboard.press('Space')
  for(let i=0;i<8;i++)await tick(1000)
  assert.ok(!await p.isVisible('[data-act=pause].active'))
  await p.keyboard.press('Space')
  await record('advanced',true)
  assert.match(run.advanced.clock,/^00:08 /)
  assert.ok(parseFloat(run.advanced.actual)>parseFloat(run.ordered.actual))
  assert.equal(run.advanced.length,run.completed.length)
  if(!baseline){
    assert.match(run.advanced.time,/\d/)
    assert.ok(run.advanced.seconds<run.completed.seconds)
  }
  await shot('advanced')
  await click(measure)
  await record('done',true)
  assert.equal(run.done.active,'false')
  assert.equal(run.done.time,run.advanced.time)
  assert.equal(run.done.length,run.advanced.length)
  await shot('done')
  await click(clear)
  await record('cleared',true)
  assert.equal(run.cleared.clock,run.advanced.clock)
  assert.equal(run.cleared.actual,run.advanced.actual)
  assert.equal(run.cleared.length,'')
  assert.equal(run.cleared.time,'')
  assert.equal(run.cleared.clear,false)
  await p.close()
}
try{
  await check({width:1152,height:720})
  await check({width:1440,height:900})
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
