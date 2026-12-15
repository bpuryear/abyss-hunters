import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const out=resolve(process.env.OUT||'/tmp/hold86')
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={width,height,sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),cases:[],errors:[]}
try{
  const p=await browser.newPage({viewport:{width,height}})
  const raw=await readFile('docs/evidence/core86/hold.txt','utf8')
  await p.addInitScript(data=>localStorage.setItem('abyss.single.1',data),raw)
  p.on('pageerror',e=>summary.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(()=>document.fonts.ready)
  await p.clock.pauseAt(new Date(+now+60000))
  const act=a=>p.locator('[data-act='+a+']:visible').last()
  const click=async name=>{
    const button=act(name)
    await button.evaluate(el=>el.scrollIntoView({block:'nearest'}))
    const box=await button.boundingBox()
    await p.mouse.click(box.x+box.width/2,box.y+box.height/2)
    await p.clock.fastForward(35)
  }
  const capture=async name=>{
    const state=await p.evaluate(()=>{
      const get=id=>document.getElementById(id)
      const panel=get('panel')
      return {clock:get('clock').innerText,main:get('mainLane').innerText,outer:get('alternateLane').innerText,
        speed:get('speed').value,heading:get('heading').value,paused:!!document.querySelector('[data-act=pause].active'),
        dialog:panel.open?panel.innerText:'',focus:document.activeElement.dataset.act,overflow:panel.scrollHeight-panel.clientHeight}
    })
    summary.cases.push({name,...state})
    console.log(name,state)
    await p.screenshot({path:resolve(out,name+'.png')})
    return state
  }
  await click('continueBattle')
  const start=await capture('before')
  await click('changeLane')
  const first=await capture('selected')
  if(!process.env.BASELINE){
    assert.equal(first.focus,'close')
    assert.match(first.dialog,/8 s held/)
    assert.match(first.dialog,/16:20/)
    assert.equal(first.overflow,0)
    await p.clock.fastForward(5000)
    await p.keyboard.press('Escape')
    await p.clock.fastForward(50)
    const same=entry=>{
      for(const key of ['main','outer','speed','heading','clock','paused','dialog'])assert.equal(entry[key],start[key],key)
    }
    same(await capture('escaped'))
    await click('changeLane')
    assert.ok(await p.isVisible('#panel[open] #passageReview'))
    await p.keyboard.press('Enter')
    await p.clock.fastForward(50)
    same(await capture('kept'))
    await click('changeLane')
    await click('confirmPassage')
    const changed=await capture('changed')
    assert.ok(changed.outer.includes('◆'))
    assert.equal(changed.speed,'16')
    assert.equal(changed.clock,start.clock)
    assert.ok(changed.paused)
    await click('changeLane')
    assert.ok(!await p.isVisible('#panel[open]'))
    await click('nextEvent')
    for(let i=0;i<20&&!await p.isVisible('#reviewTime');i++)await p.clock.fastForward(1000)
    const end=await capture('end')
    assert.match(end.dialog,/8 s of hold lost/)
    assert.match(end.dialog,/Route changed and restored/)
  }else assert.ok(first.outer.includes('◆'))
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await browser.close()
  await writeFile(resolve(out,'report.json'),JSON.stringify(summary,null,2)+'\n')
}
