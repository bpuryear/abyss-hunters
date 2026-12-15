// BASELINE=1 checks the previous standalone. Override BUILD, OUT, WIDTH, HEIGHT or CHROME.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const baseline=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.150.0.html':'dist/Abyss.html'))
const out=process.env.OUT||('/tmp/ferry-ui151'+(baseline?'-old':''))
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas']})
const log={baseline,viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:b.version(),steps:[],errors:[]}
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
  const shot=async name=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.screenshot({path:out+'/'+name+'.jpg',quality:78})
    log.steps.push(name)
  }
  const act=key=>click('[data-act='+key+']')
  const panel=()=>p.innerText('#panel')
  await p.evaluate(()=>localStorage.setItem('options',JSON.stringify({assist:true})))
  await p.reload()
  await act('planner')
  await click('[data-brief=kelda]')
  const seed=Number(process.env.SEED??6)
  await p.fill('#encounterNumber',String(seed))
  await click('[data-helm=auto]')
  const verifyNotice=async name=>{
    const notice=(await panel()).split('\n').find(line=>line.includes('Aster'))??''
    await shot(name)
    log.steps.push({name,notice})
    assert.equal(Boolean(notice),!baseline,name+' ferry notice')
    if(!baseline)assert.ok(await p.evaluate(()=>{
      const tree=document.createTreeWalker(document.querySelector('#panel'),NodeFilter.SHOW_TEXT)
      for(let n=tree.nextNode();n;n=tree.nextNode()){
        const i=n.data.indexOf('Aster')
        if(i<0)continue
        const range=document.createRange()
        range.setStart(n,i)
        range.setEnd(n,i+5)
        const r=range.getBoundingClientRect()
        if(r.width&&n.parentElement.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))return true
      }
      return false
    }),name+' Aster visible without scrolling')
    return notice
  }
  await verifyNotice('opening')
  await act('launchPlan')
  await act('chart')
  const brief=()=>click('.stations [data-act=brief]')
  await brief()
  await verifyNotice('orders')
  await click('#panel [data-act=close]')
  await click('[data-rate="32"]')
  const paused=()=>p.isVisible('[data-act=pause].active')
  if(await paused())await p.keyboard.press('Space')
  for(let i=0;i<15&&!await paused();i++)await tick(1000)
  assert.ok(await paused(),'assist stopped at first live event')
  const time=await p.innerText('#clock')
  log.steps.push({time,hint:await p.innerText('#hintText')})
  await shot('event')
  await brief()
  const before=await verifyNotice('live')
  await click('#panel [data-act=close]')
  await act('menu')
  await act('saveBattle')
  await p.waitForFunction(()=>!!localStorage.getItem('abyss.single.1'),null,{polling:25,timeout:4000})
  const save=()=>p.evaluate(()=>localStorage.getItem('abyss.single.1'))
  const raw=await save()
  log.packet=JSON.parse(raw)
  assert.equal(log.packet[0],baseline?17:18)
  assert.equal(log.packet[1],seed)
  assert.ok(log.packet[2]>0)
  assert.deepEqual(log.packet[3][0],[0,baseline?'kelda147':'kelda151',0,'auto'])
  await p.reload()
  await act('continueBattle')
  assert.ok(await paused())
  assert.equal(await p.innerText('#clock'),time)
  await brief()
  assert.equal(await verifyNotice('restored'),before)
  assert.equal(await save(),raw)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  console.log(log)
  await writeFile(out+'/report.json',JSON.stringify(log,null,2))
  await b.close()
}
