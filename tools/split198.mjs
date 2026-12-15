// Compare with BUILD=../Abyss-0.197.0.html. Override OUT or CHROME as needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.197.0.html')??false
const out=process.env.OUT||'docs/evidence/core198/'+(baseline?'before':'play')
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
  await p.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype
    const fill=proto.fillText,clear=proto.setTransform
    window.labels=[]
    proto.setTransform=function(...args){
      if(this.canvas.id==='map')window.labels=[]
      return clear.apply(this,args)
    }
    proto.fillText=function(text,x,y,...args){
      if(this.canvas.id==='map'&&/CONVOY|BERGEN|FJORD|PUFFIN/.test(text)){
        const r=this.canvas.getBoundingClientRect()
        const w=this.measureText(text).width
        const center=x+({center:0,left:.5,start:.5,right:-.5,end:-.5}[this.textAlign]??0)*w
        const point=this.getTransform().transformPoint({x:center,y:y-(this.textBaseline==='middle'?0:4)})
        window.labels.push({text,x:r.left+point.x*r.width/this.canvas.width,y:r.top+point.y*r.height/this.canvas.height})
      }
      return fill.call(this,text,x,y,...args)
    }
  })
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const region=2
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
    await tick(120)
  }
  await click('[data-act=planner]')
  await p.fill('#encounterNumber','5')
  await click('#areaMap')
  await click('[data-area="'+region+'"]')
  await click('#sailArea')
  run.location=await p.innerText('#areaMap')
  run.seed=await p.inputValue('#encounterNumber')
  assert.equal(run.seed,'5')
  await click('[data-act=launchPlan]')
  await p.waitForSelector('#sea:visible')
  await p.keyboard.press('Space')
  await tick(150)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  assert.match(run.location,/Norwegian Sea/)
  const key=async k=>{await p.keyboard.press(k);await tick(150)}
  await key('v')
  const paused=()=>p.isVisible('[data-act=pause].active')
  const orders=()=>p.evaluate(()=>['heading','speed','depth'].map(k=>+document.getElementById(k).value))
  const initial=run.initial=await orders()
  assert.deepEqual(initial,[36,9,38])
  await click('[data-rate="32"]')
  const time=async()=>{const [m,s]=(await p.innerText('#clock')).slice(0,5).split(':');return +m*60+ +s}
  for(const [name,target] of [['group',64],['split',160],['released',192]]){
    if(name==='released')await click('[data-rate="32"]')
    for(let i=0;i<30&&await time()<target;i++){
      if(await paused())await p.keyboard.press('Space')
      await tick(1000)
    }
    if(!await paused())await key('Space')
    const state=run[name]={time:await time(),orders:await orders(),history:await p.innerText('#history')}

    assert.ok(await paused()&&await p.isVisible('#history'))
    assert.ok(state.time>=target&&state.time<=target+18)
    assert.deepEqual(state.orders,initial)
    state.labels=await p.evaluate(()=>window.labels)

    await p.screenshot({path:out+'/'+name+'-'+viewport.width+'.jpg',quality:56})
    if(name==='group'||baseline){
      assert.ok(state.labels.some(l=>l.text.includes(name==='group'?'CONVOY · 3':'CONVOY · SPLIT')))
      continue
    }
    assert.deepEqual(state.labels.map(l=>l.text).sort(),[name==='split'?'BERGEN · Port hold':'BERGEN · Under way','FJORD · Solo','PUFFIN · Holding back'])
    for(const ship of ['Fjord','Bergen','Puffin']){
      const label=state.labels.findLast(l=>l.text.startsWith(ship.toUpperCase()))
      assert.ok(label,ship)
      await p.mouse.click(label.x,label.y)
      await tick(150)
      state[ship]=await p.innerText('#memberReport')
      assert.match(state[ship],new RegExp(ship+' · '+(ship==='Puffin'?'Tug':'Cargo liner')))
      assert.deepEqual(await orders(),initial)
      await key('Escape')
      assert.ok(await paused())
      assert.equal(await time(),target)
    }
  }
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
