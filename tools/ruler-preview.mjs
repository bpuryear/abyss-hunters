// BEFORE=1 BUILD=previous.html node tools/ruler-preview.mjs
// BUILD=dist/Abyss.html node tools/ruler-preview.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BEFORE==='1'
const out=process.env.OUT||'results/ruler87-'+(baseline?'before':'play')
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
  async function record(name){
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
    assert.deepEqual(state.orders,run.initial.orders,name)
    assert.equal(state.clock,run.initial.clock,name)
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
  async function point(x,y,commit=false){
    const r=await map.boundingBox()
    const pos={x:Math.round(r.x+x*r.width),y:Math.round(r.y+y*r.height)}
    assert.ok(await map.evaluate((el,{x,y})=>document.elementFromPoint(x,y)===el,pos))
    if(commit)await p.mouse.click(pos.x,pos.y)
    else await p.mouse.move(pos.x,pos.y)
    await tick(150)
  }
  const shot=name=>p.screenshot({path:out+'/'+viewport.width+'-'+name+'.jpg',quality:82})
  const reading=state=>[state.length,state.time]
  await record('initial')
  assert.equal(run.initial.time,'')
  await click(measure)
  await point(.21,.66,true)
  await record('first')
  assert.equal(run.first.time,'')
  await point(.30,.56)
  await record('near')
  await point(.41,.49)
  await record('preview')
  assert.equal(run.preview.active,'true')
  if(baseline){
    assert.equal(run.preview.time,'')
    assert.equal(run.preview.length,'Choose end')
  }else{
    assert.ok(run.preview.seconds>run.near.seconds)
    assert.notEqual(run.preview.length,run.near.length)
  }
  await shot('preview')
  await p.mouse.move(1,1)
  await record('left')
  assert.equal(run.left.time,'')
  assert.equal(run.left.active,'true')
  await point(.41,.49)
  await record('returned')
  assert.deepEqual(reading(run.returned),reading(run.preview))
  await point(.41,.49)
  await p.mouse.down()
  await record('held')
  assert.deepEqual(reading(run.held),reading(run.preview))
  await p.mouse.up()
  await record('completed')
  assert.ok(run.completed.seconds>0&&run.completed.clear)
  if(!baseline)assert.deepEqual(reading(run.completed),reading(run.preview))
  await shot('completed')
  await point(.35,.69,true)
  await point(.47,.61)
  await record('replacement')
  if(!baseline){
    assert.ok(run.replacement.seconds>0)
    assert.notEqual(run.replacement.length,run.completed.length)
  }
  await p.keyboard.press('Escape')
  await record('restored')
  assert.equal(run.restored.active,'false')
  assert.deepEqual(reading(run.restored),reading(run.completed))
  assert.ok(run.restored.clear)
  await shot('restored')
  await click(clear)
  await record('cleared')
  assert.deepEqual(reading(run.cleared),['',''])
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
