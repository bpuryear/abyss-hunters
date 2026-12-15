// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/chart113')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  summary.viewport={width,height}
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
  const map=p.locator('#map'),pair=p.locator('[data-act=pair]')
  const helm=()=>p.evaluate(()=>['heading','speed','depth'].map(id=>document.getElementById(id).value))
  const clock=()=>p.innerText('#clock')
  async function sample(name){
    await p.mouse.move(3,3)
    await tick()
    const crop=await map.evaluate(canvas=>{
      const w=canvas.width,h=canvas.height
      const image=document.createElement('canvas')
      image.width=Math.floor(w*.7);image.height=Math.floor(h*.6)
      image.getContext('2d').drawImage(canvas,-Math.floor(w*.15),-Math.floor(h*.2))
      return image.toDataURL()
    })
    const bytes=Buffer.from(crop.split(',')[1],'base64')
    await writeFile(resolve(out,name+'.png'),bytes)
    const state={name,sha256:createHash('sha256').update(bytes).digest('hex'),clock:await clock(),helm:await helm(),paused:await paused(),
      pair:await pair.isVisible()?await pair.innerText():null,pressed:await pair.getAttribute('aria-pressed'),hulls:await act('hulls').getAttribute('title')}
    console.log(name,state.sha256.slice(0,12),state.pair,state.hulls)
    summary.steps.push(state)
    assert.ok(state.paused)
    assert.deepEqual(state.helm,summary.steps[0].helm)
    assert.equal(state.clock,summary.steps[0].clock)
    return state
  }
  await click(act('ocean'))
  if(!await paused())await key('Space')
  await p.waitForSelector('#sea:visible')
  await click(act('chart'))
  const original=await sample('default')
  assert.equal(original.pair,null)
  assert.match(original.hulls,/Sable/)
  await click(act('in'))
  const zoom=await sample('zoom')
  assert.notEqual(zoom.sha256,original.sha256)
  const box=await map.boundingBox()
  const x=box.x+box.width*.57,y=box.y+box.height*.43
  assert.ok(await p.evaluate(([x,y])=>document.elementFromPoint(x,y).id==='map',[x,y]))
  await p.mouse.move(x,y)
  await p.mouse.down()
  await p.mouse.move(x-73,y+38,{steps:5})
  await p.mouse.up()
  const before=await sample('panned')
  assert.notEqual(before.sha256,zoom.sha256)
  for(const [way,id,name] of [['button','G2','Bergen'],['shortcut','G3','Puffin']]){
    await key('i')
    await click(p.locator('[data-inspect='+id+']'))
    const fit=act('frameCivilian')
    assert.ok((await fit.innerText()).includes(name))
    await click(fit)
    assert.ok(await p.isHidden('#panel'))
    const framed=await sample(way+'-paired')
    assert.notEqual(framed.sha256,before.sha256)
    assert.equal(framed.pressed,'true')
    assert.ok(framed.hulls.includes(name))
    if(way==='button')await click(pair)
    else await key('r')
    const back=await sample(way+'-back')
    assert.match(framed.pair,/^Back to chart \[R\](?: · .+)?$/i)
    assert.equal(back.sha256,before.sha256,'Expected identical central chart crop after '+way)
    assert.equal(back.pressed,'false')
    // With Sable as the exterior subject a cleared chart member hides Pair.
    assert.equal(back.pair,null)
    assert.equal(back.hulls,original.hulls)
  }
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'browser.json'),JSON.stringify(summary,null,2)+'\n')
}
