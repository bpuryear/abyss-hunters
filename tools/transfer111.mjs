// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/transfer111')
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
  const shot=async name=>p.screenshot({path:resolve(out,name+'.jpg'),quality:84})
  await click(act('planner'))
  assert.equal(await p.inputValue('#encounterNumber'),'1')
  await click(p.locator('[data-helm=auto]'))
  const note=summary.note=await p.innerText('#sailingNote')
  console.log(note)
  const long=note.match(/North 12 s · Outer (\d+) s/)?.[1]
  assert.ok(+long>12)
  await shot('plan')
  await click(act('launchPlan'))
  if(!await paused())await p.keyboard.press('Space')
  await p.waitForSelector('#sea:visible')
  await click(act('chart'))
  const orders=()=>p.evaluate(()=>['heading','speed','depth'].map(id=>document.getElementById(id).value))
  for(let i=0;i<18;i++){
    await p.keyboard.press('n')
    await tick()
    for(let j=0;j<80&&!await paused();j++)await p.clock.fastForward(1000)
    const time=(await p.innerText('#clock')).slice(0,5)
    const alert=await p.innerText('#hint')
    summary.steps.push({time,alert,orders:await orders()})
    console.log(time,alert)
    if(time==='03:29'){
      await click(act('changeLane'))
      assert.match(await p.innerText('#passageReview'),/After transfer/i)
      await shot('pending')
      await p.keyboard.press('Escape')
      await tick()
    }
    if(time>='10:11')break
  }
  await shot('event')
  assert.equal(summary.steps.at(-1).time,'10:11')
  assert.ok(await paused())
  const compare=p.locator('button:visible').filter({hasText:/Compare routes/i}).first()
  await click(compare)
  await shot('compare')
  const rows=summary.rows=await p.locator('#passageReview > section').allInnerTexts()
  const overflow=summary.overflow=await p.locator('#panel').evaluate(e=>[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight])
  console.log(rows,overflow)
  await p.keyboard.press('Escape')
  await tick()
  await shot('back')
  assert.ok(await p.isHidden('#panel')&&await paused())
  assert.deepEqual(await orders(),summary.steps.at(-1).orders)
  assert.equal((await p.innerText('#clock')).slice(0,5),'10:11')
  await click(compare)
  assert.deepEqual(await p.locator('#passageReview > section').allInnerTexts(),rows)
  assert.match(rows[0],new RegExp('Current course · Hold '+long+' s[\\s\\S]*North','i'))
  assert.match(rows[1],/Proposed course · Hold 12 s[\s\S]*Outer/i)
  assert.ok(summary.steps.at(-1).alert.includes('North '+long+' s · Outer 12 s'))
  assert.deepEqual(overflow,[0,0])
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'browser.json'),JSON.stringify(summary,null,2)+'\n')
}
