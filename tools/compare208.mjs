// BUILD=../Abyss-0.207.0.html node tools/compare208.mjs, then node tools/compare208.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.207.0.html')??false
const out=process.env.OUT||'docs/evidence/core208/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
// Exact same opening journals as booking203, including ongoing visual watch.
const fixtures=[
  '[95,7,160,[[0,"ocean199-2",0,"manual"],[159,"survey","Visual"]],2159886578]',
  '[95,28,415,[[0,"ocean199-2",0,"manual"],[415,"support",0],[415,"repair",null],[415,"survey","Visual"]],3684468380]'
]
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={baseline,runs:[],sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}

async function check(raw,viewport){
  const {state}=decodeBattle(raw)
  const busy=state.repairing>0
  const name=(busy?'repair':'regular')+'-'+viewport.width
  const run={name,viewport,raw}
  log.runs.push(run)
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),raw)
  await p.goto('http://localhost/play')
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  const readings=()=>p.evaluate(()=>['heading','speed','depth'].map(id=>document.getElementById(id).value).concat(document.querySelector('#clock').innerText))
  run.before=await readings()
  await p.keyboard.press('q')
  await p.waitForSelector('#panel[open] #passageReview')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.screenshot({path:out+'/'+name+'.jpg',quality:70})
  run.layout=await p.evaluate(()=>{
    const panel=document.querySelector('#panel'),review=document.querySelector('#passageReview')
    const footer=review.querySelector('footer'),table=review.querySelector('table.waitComparison')
    const root=panel.getBoundingClientRect()
    const rect=el=>{
      const {x,y,width,height,right,bottom}=el.getBoundingClientRect()
      const fits=width>0&&height>0&&x>=Math.max(0,root.left)-1&&y>=Math.max(0,root.top)-1&&right<=Math.min(innerWidth,root.right)+1&&bottom<=Math.min(innerHeight,root.bottom)+1
      const clear=[[.1,.1],[.9,.1],[.5,.5],[.1,.9],[.9,.9]].every(([a,b])=>el.contains(document.elementFromPoint(x+a*width,y+b*height)))
      return {x,y,width,height,fits,clear}
    }
    const buttons=[...footer.querySelectorAll('button')].map(b=>({action:b.dataset.act,label:b.innerText,...rect(b)}))
    const overlap=(a,b)=>Math.min(a.x+a.width,b.x+b.width)>Math.max(a.x,b.x)&&Math.min(a.y+a.height,b.y+b.height)>Math.max(a.y,b.y)
    const buttonOverlap=buttons.some((a,i)=>buttons.slice(i+1).some(b=>overlap(a,b)))
    const footerTop=footer.getBoundingClientRect().top
    const readings=review.querySelector('.routeReadings')
    const obscured=[...review.querySelectorAll('p,header,section,table,small,.routeReadings')].filter(el=>!footer.contains(el)&&(!readings||el===readings||!readings.contains(el))&&el.getBoundingClientRect().bottom>footerTop+1).map(el=>el.innerText)
    return {heading:panel.querySelector('h2')===document.activeElement,text:panel.innerText,
      scroll:readings?readings.scrollHeight-readings.clientHeight:0,
      overflowX:panel.scrollWidth-panel.clientWidth,overflowY:panel.scrollHeight-panel.clientHeight,
      table:table&&{...rect(table),rows:[...table.querySelectorAll('tbody tr')].map(row=>row.innerText)},
      footer:rect(footer),buttons,buttonOverlap,obscured}
  })
  for(const key of ['Enter','Space']){
    if(key==='Space')await p.keyboard.press('q')
    assert.ok(await p.isVisible('#panel[open] h2:focus'))
    await p.keyboard.press(key)
    assert.equal(await p.innerText('#panel[open]'),run.layout.text)
    await p.keyboard.press('Escape')
    assert.ok(!await p.isVisible('#panel[open]'))
    assert.ok(await p.isVisible('[data-act=pause].active'))
    assert.deepEqual(await readings(),run.before)
  }
  run.neutral=true
  if(!baseline){
    const opener=p.locator('[data-act=changeLane]')
    await opener.focus()
    await p.keyboard.press('Enter')
    await p.keyboard.press('q')
    assert.ok(await p.isVisible('#panel[open] h2:focus'))
    assert.equal(await p.innerText('#panel[open]'),run.layout.text)
    for(let i=0;i<8&&!await p.isVisible('[data-act=bookExit]:focus');i++)await p.keyboard.press('Tab')
    assert.ok(await p.isVisible('[data-act=bookExit]:focus'))
    await p.keyboard.press('Enter')
    assert.ok(!await p.isVisible('#panel[open]'))
    assert.ok(await p.isVisible('[data-act=pause].active'))
    assert.deepEqual(await readings(),run.before)
    const receipt=p.locator('#watchLine .booked')
    assert.match(await receipt.innerText(),/Booked/i)
    run.focus=await p.evaluate(()=>document.activeElement.id||document.activeElement.dataset.act||document.activeElement.tagName)
    assert.ok(await (busy?receipt:opener).evaluate(el=>document.activeElement===el),run.focus)
    await p.screenshot({path:out+'/'+name+'-booked.jpg',quality:80})
  }
  await p.context().close()
}
try{
  for(const viewport of [{width:1152,height:720},{width:1440,height:900}])for(const raw of fixtures)await check(raw,viewport)
  for(const {name,layout:l} of log.runs){
    assert.ok(l.heading&&!l.buttonOverlap,name)
    assert.ok(l.buttons.every(b=>b.fits&&b.clear),name)
    assert.deepEqual(l.buttons.map(b=>b.action).sort(),name.startsWith('repair')?['bookExit','close']:['bookExit','close','confirmPassage'])
    if(baseline)continue
    assert.ok(l.table?.fits&&l.table.clear&&l.footer.fits&&l.footer.clear,name)
    assert.equal(l.table.rows.length,2)
    assert.match(l.table.rows[0],/East.*\b210\b.*\b90\b/is)
    assert.match(l.table.rows[1],/West.*\b12\b.*\b210\b/is)
    assert.deepEqual(l.obscured,[])
    assert.equal(l.overflowX,0)
    assert.equal(l.overflowY,0)
    assert.equal(l.scroll,0,name)
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
