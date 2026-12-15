// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/check79')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=1280,height=720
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
const tick=ms=>p.clock.fastForward(ms)
const key=k=>p.keyboard.press(k)
const click=async act=>{
const el=p.locator('[data-act="'+act+'"]:visible').last()
await el.evaluate(e=>e.scrollIntoView({block:'nearest'}))
const r=await el.boundingBox()
if(!r)throw Error('Hidden '+act)
await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
}
const shot=async name=>{
await p.mouse.move(1,1)
await tick(40)
const ui=await p.evaluate(()=>({clock:document.querySelector('#clock').innerText,visibleButtons:[...document.querySelectorAll('button')].filter(x=>x.getClientRects().length&&!x.closest('[hidden]')&&(!document.querySelector('dialog[open]')||x.closest('dialog'))).map(x=>x.innerText||x.title)}))
summary.steps.push({name,...ui})
console.log(name,ui.clock,ui.visibleButtons.length)
await p.screenshot({path:resolve(out,name+'.png')})
}
summary.seed=163;summary.viewport={width,height}
const choose=async q=>{
  const el=p.locator('#planner '+q)
  await el.evaluate(e=>e.scrollIntoView({block:'nearest'}))
  const r=await el.boundingBox()
  assert.ok(r,'Missing '+q)
  await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
  assert.equal(await el.getAttribute('aria-pressed'),'true')
}
await click('planner')
await choose('[data-size=crossing]')
await p.locator("#encounterNumber").fill("163")
await choose('[data-route=outer]')
await choose('[data-helm=auto]')
await shot('plan')
summary.plan=await p.innerText('#sailingNote')
await click('launchPlan')
await key('Space')
await p.waitForSelector('#sea:visible')
await click('chart')
const paused=()=>p.isVisible('[data-act=pause].active')
const time=async()=> (await p.innerText('#clock')).slice(0,5)
async function chart(name){
  await shot(name)
  assert.ok(await paused()&&await p.isVisible('#map')&&await p.isHidden('#sea'))
  const data=await p.evaluate(()=>({
    lane:document.querySelector('#alternateLane').innerText,
    helm:document.querySelector('#helm').innerText,
    clock:document.querySelector('#clock').innerText
  }))
  summary.steps.at(-1).chart=data
  summary.steps.at(-1).alert=await p.innerText("#hint")
  console.log(name,data.lane,summary.steps.at(-1).alert)
  assert.ok(await p.locator('#alternateLane').evaluate(el=>el.offsetHeight<=el.parentElement.clientHeight&&el.scrollWidth<=el.clientWidth),'Passage overflow')
  return data
}
async function reach(name,target){
  for(let i=0;i<40&&await time()<target;i++){
    const before=await time()
    await click('nextEvent')
    for(let n=0;n<120&&!await paused();n++)await tick(1000)
    assert.ok(await paused()&&await time()>before,'Next event stalled at '+before)
  }
  const frame=await chart(name)
  assert.equal(await time(),target)
  return frame
}
const warning=await reach('warning','06:06')
assert.match(warning.lane,/Bergen.*approach/i)
summary.layouts=[]
summary.issues=[]
for(const viewport of [{width:1280,height:720},{width:1152,height:720},{width:1024,height:640}]){
  await p.setViewportSize(viewport)
  await tick(150)
  await click('changeLane')
  await p.waitForSelector('#passageReview:visible')
  await tick(120)
  await shot('compare-'+viewport.width)
  const layout=await p.evaluate(()=>{
    const review=document.querySelector('#passageReview')
    const panel=document.querySelector('#panel')
    const crew=document.querySelector('#crewOutlook')
    function read(el){
      if(!el)return null
      const r=el.getBoundingClientRect()
      const x=r.left+r.width/2,y=r.top+r.height/2
      let left=0,top=0,right=innerWidth,bottom=innerHeight
      for(let q=el.parentElement;q;q=q.parentElement){
        const b=q.getBoundingClientRect(),css=getComputedStyle(q)
        if(css.overflowX!=='visible'){left=Math.max(left,b.left);right=Math.min(right,b.right)}
        if(css.overflowY!=='visible'){top=Math.max(top,b.top);bottom=Math.min(bottom,b.bottom)}
      }
      return {text:el.innerText,box:r.toJSON(),xOverflow:el.scrollWidth-el.clientWidth,yOverflow:el.scrollHeight-el.clientHeight,scrollTop:el.scrollTop,clipped:r.width===0||r.height===0||r.left<left-1||r.right>right+1||r.top<top-1||r.bottom>bottom+1,hit:el.contains(document.elementFromPoint(x,y))}
    }
    return {panel:read(panel),review:read(review),crew:read(crew),buttons:[...review.querySelectorAll('button')].map(read),overflow:[...review.querySelectorAll('*')].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>[e.tagName,e.className,e.scrollWidth-e.clientWidth])}
  })
  summary.layouts.push({viewport,...layout})
  const report=issue=>summary.issues.push({width:viewport.width,issue})
  if(!process.env.BASELINE&&!layout.crew)report('Missing #crewOutlook')
  for(const [name,e] of Object.entries({panel:layout.panel,review:layout.review,crew:layout.crew})){
    if(e&&(e.clipped||e.xOverflow>1||e.yOverflow>1))report(name+' clipped or overflowing')
  }
  if(layout.overflow.length)report('Horizontal content overflow')
  if(layout.buttons.length<2||layout.buttons.some(e=>e.clipped||!e.hit))report('Clipped or obscured controls')
  console.log(viewport.width,layout.crew?.text,layout.panel.box.height,layout.buttons.map(t=>[t.text,t.hit,t.clipped]),summary.issues)
  await key('Escape')
  await tick(50)
  assert.equal(await time(),'06:06')
  assert.ok(await paused())
}
assert.deepEqual(summary.errors,[])
if(!process.env.BASELINE)assert.deepEqual(summary.issues,[])
console.log('Completed',summary.sha256)
}finally{
await b.close()
await writeFile(resolve(out,'layout.json'),JSON.stringify(summary,null,2)+'\n')
}
