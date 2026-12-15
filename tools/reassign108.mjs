// BASE=1 BUILD=../Abyss-0.107.0.html OUT=/tmp/reassign-before node tools/reassign108.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/reassign108')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const base=process.env.BASE==='1'
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const width=Number(process.env.WIDTH||1280),height=Math.round(width*9/16)
const data={base,width,height,sha256:createHash('sha256').update(body).digest('hex'),chromium:b.version(),errors:[],steps:[]}
try{
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>data.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')data.errors.push(m.text())})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),'[2,0,260,[[0,"ocean",0],[255,"support",0]],1922143556]')
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready)
  await p.clock.pauseAt(new Date(+now+120000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const el=p.locator(selector+':visible').last()
    const {x,y}=await el.evaluate(btn=>{
      btn.scrollIntoView({block:'nearest'})
      const r=btn.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      if(btn.disabled||!btn.contains(document.elementFromPoint(x,y)))throw Error('Covered or disabled '+btn.innerText)
      return {x,y}
    })
    await p.mouse.click(x,y)
  }
  const clock=async()=> (await p.innerText('#clock')).slice(0,5)
  async function capture(label){
    await p.mouse.move(1,1)
    await tick(50)
    const shot=await p.evaluate(()=>{
      const el=id=>document.getElementById(id)
      const panel=el('panel')
      const crew=el('crewRecord')
      return {clock:el('clock').innerText.slice(0,5),review:el('logClock')?.value,crew:crew?.innerText,dialog:panel.innerText,
        overflow:[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight],
        clipped:crew?[crew,...crew.querySelectorAll('*')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.innerText):[]}
    })
    data.steps.push({label,...shot})
    console.log(label,shot.clock,shot.review,shot.crew,shot.overflow)
    await p.screenshot({path:resolve(out,label+'.jpg'),quality:83})
    assert.ok(shot.overflow[0]<=1)
    assert.deepEqual(shot.clipped,[])
    return shot
  }
  await click('[data-act=continueBattle]')
  assert.equal(await clock(),'04:20')
  await p.keyboard.press('Shift+d')
  await p.waitForSelector('#damageSheet[data-ready=true][data-deck=support]')
  assert.equal(await p.getAttribute('[data-support="0"]','aria-pressed'),'true')
  await click('[data-support="1"]')
  assert.equal(await p.getAttribute('[data-support="1"]','aria-pressed'),'true')
  await capture('reassigned')
  await p.keyboard.press('Escape')
  await tick(50)
  for(let i=0;i<5&&(await clock())<'04:35';i++){
    await p.keyboard.press('n')
    for(let j=0;j<16&&!await p.isVisible('[data-act=pause].active');j++)await tick(1000)
  }
  assert.equal(await clock(),'04:35')
  assert.ok(await p.isVisible('[data-act=pause].active'))
  await p.keyboard.press('k')
  const done=await capture('done')
  assert.equal(done.review,'275')
  if(!base){
    const text=done.crew.replace(/\s+/g,' ')
    assert.match(text,/Workshop.*Saved/i)
    assert.match(text,/Quarters.*Done/i)
    assert.match(text,/40\s*s/i)
    await click('[data-prev-crew]')
    const previous=await capture('previous')
    assert.ok(Number(previous.review)<275)
    assert.equal(previous.clock,'04:35')
  }
  const slider=p.locator('#logClock')
  await slider.fill('261')
  const selected=await capture('switch')
  assert.equal(selected.clock,'04:35')
  assert.equal(selected.review,'261')
  if(!base)assert.match(selected.crew,/Quarters/i)
  await p.keyboard.press('Escape')
  await tick(1000)
  assert.equal(await clock(),'04:35')
  assert.deepEqual(data.errors,[])
  console.log('PASS')
}finally{
  await writeFile(resolve(out,'review.json'),JSON.stringify(data,null,2)+'\n')
  await b.close()
}
