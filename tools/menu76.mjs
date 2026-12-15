// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/menu76')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const seed=process.env.SEED
  const control=a=>p.locator('[data-act="'+a+'"]:visible').last()
  const tick=(ms=100)=>p.clock.fastForward(ms)
  const click=async target=>{
    const el=typeof target==='string'?control(target):target
    await el.waitFor({state:'visible',timeout:6000})
    await el.evaluate(e=>e.scrollIntoView({block:'nearest'}))
    const pt=await el.evaluate(e=>{
      const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      return {x,y,hit:!e.disabled&&e.contains(document.elementFromPoint(x,y)),label:e.innerText||e.title}
    })
    assert.ok(pt.hit,'Obscured or disabled '+pt.label+' '+target)
    summary.clicks.push(pt.label)
    await p.mouse.click(pt.x,pt.y)
    await tick()
  }
  const shot=async name=>{
    await p.mouse.move(2,2)
    const info=await p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText,paused:!!document.querySelector('[data-act=pause].active'),
      menu:document.querySelector('dialog[open]')?.innerText,
      helm:document.querySelector('#helm').innerText,
      lane:document.querySelector('#alternateLane')?.innerText
    }))
    summary.steps.push({name,...info})
    console.log(name,info.clock,info.paused)
    await p.screenshot({path:resolve(out,name+'.png')})
    return info
  }
  const choose=async q=>{
    const el=p.locator(q)
    if(await el.getAttribute('aria-pressed')!=='true')await click(el)
    assert.equal(await el.getAttribute('aria-pressed'),'true')
  }
  const save=async name=>{
    await click('menu')
    const menu=await shot(name+'-menu')
    await click('quit')
    await click('leaveBattle')
    if(await control('replaceBattle').isVisible())await click('replaceBattle')
    await control('continueBattle').waitFor({timeout:10000})
    const raw=await p.evaluate(()=>localStorage.getItem('abyss.single.1'))
    assert.ok(raw)
    await writeFile(resolve(out,name+'-journal.json'),raw)
    const packet=JSON.parse(raw)
    console.log(name,packet)
    assert.equal(packet[0],process.env.CLASSIC&&name!=='shuffled'?3:4)
    assert.equal(packet[3][0][1],'crossing')
    assert.match(menu.menu,new RegExp('Encounter '+packet[1]+'\\b'))
    summary.journals[name]=packet
    return packet
  }
  const stop=async name=>{
    if(!await p.isVisible('[data-act=pause].active'))await click('pause')
    await click('chart')
    const frame=await shot(name)
    assert.ok(frame.paused)
    assert.match(frame.clock,/^00:00/)
    return frame
  }
  summary.viewport={width,height}
  summary.journals={}
  summary.clicks=[]
  let opening,saved
  if(process.env.CLASSIC){
    saved=[3,197,400,[[0,'crossing',1]],4000930130]
    await p.evaluate(v=>localStorage.setItem('abyss.single.1',JSON.stringify(v)),saved)
    await p.reload()
    await click('continueBattle')
    const restored=await shot('classic')
    assert.match(restored.clock,/^06:40/)
    assert.ok(restored.paused)
    await p.keyboard.press('i')
    await click(p.locator('[data-inspect=G2]'))
    assert.match(await p.innerText('#memberHistory'),/04:33[\s\S]*Engine trouble/i)
    await shot('classic-history')
    await p.keyboard.press('Escape')
  }else{
    await shot('title')
    await click(process.env.ENTRY||'planner')
    if(!await p.isVisible('[data-size=crossing]'))throw Error('Expected crossing option')
    await choose('[data-size=crossing]')
    const field=p.locator('#encounterNumber')
    summary.defaults=await p.evaluate(()=>({seed:document.querySelector('#encounterNumber').value,choices:Array.from(document.querySelectorAll('#planner [aria-pressed=true]'),e=>e.innerText)}))
    await shot('defaults')
    if(seed!==undefined){
      const preset=p.locator('[data-preset="'+seed+'"]')
      if(await preset.isVisible())await click(preset)
      else await field.fill(seed)
    }
    await choose('[data-route="'+(process.env.ROUTE||"outer")+'"]')
    if(process.env.HELM)await choose('[data-helm="'+process.env.HELM+'"]')
    await choose('[data-watch="'+(process.env.WATCH||"0")+'"]')
    summary.seed=Number(await field.inputValue())
    await shot('plan')
    await click('launchPlan')
    opening=await stop('opening')
    await click('pause')
    for(let n=0;n<5;n++)await tick(1000)
    await click('pause')
    const current=await shot('before-save')
    assert.match(current.clock,/^00:05/)
    saved=await save('saved')
    assert.equal(saved[1],summary.seed)
    assert.equal(saved[2],5)
    await p.reload()
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await shot('continue')
    await click('continueBattle')
    const restored=await shot('restored')
    assert.ok(restored.paused)
    for(const k of ['clock','helm','lane'])assert.equal(restored[k],current[k],k)
  }
  await click('menu')
  await click('restart')
  await click('replay')
  const retry=await stop('retry')
  if(opening)for(const k of ['clock','helm','lane'])assert.equal(retry[k],opening[k],k)
  const restarted=await save('restarted')
  assert.deepEqual(restarted.slice(0,2),saved.slice(0,2))
  assert.deepEqual(restarted[3],saved[3])
  await click('continueBattle')
  await click('menu')
  const retryMenu=await shot('retry-menu')
  assert.match(retryMenu.menu,new RegExp('Encounter '+saved[1]+'\\b'))
  await click('newBattle')
  await click('shuffleBattle')
  await stop('shuffle')
  const next=await save('shuffled')
  assert.notEqual(next[1],saved[1])
  assert.equal(next[2],0)
  assert.deepEqual(summary.errors,[])
}finally{
  await b.close()
  await writeFile(resolve(out,'menu.json'),JSON.stringify(summary,null,2)+'\n')
}
