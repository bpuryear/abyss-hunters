// Run from repository root with BUILD=dist/Abyss.html OUT=results/framing41 node tools/framing41.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const root=resolve(process.env.OUT||'results/framing41')
await mkdir(root,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
for(const width of [1280,1920]){
  const out=resolve(root,String(width))
  await mkdir(out,{recursive:true})
  const p=await browser.newPage({viewport:{width,height:width*9/16}})
  p.setDefaultTimeout(60000)
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const click=a=>p.locator('[data-act='+a+']:visible').last().click()
  const capture=name=>p.screenshot({path:resolve(out,name+'.png')})
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await capture('menu')
  const clock=()=>p.innerText('#clock')
  const paused='[data-act=pause].active'
  const records=[]
  async function shot(name,stopped){
    await p.waitForSelector('#sea:visible')
    await p.mouse.move(3,3)
    await p.evaluate(async()=>{
      await document.fonts.ready
      for(let i=0;i<8;i++)await new Promise(requestAnimationFrame)
    })
    const row={name,paused:await p.isVisible(paused),time:await clock(),watch:await p.locator('#watch').innerText(),selected:await p.locator('[data-member].active').evaluateAll(els=>els.map(el=>el.dataset.member))}
    await capture(name)
    records.push(row)
    console.log(row)
    await writeFile(resolve(out,'states.json'),JSON.stringify(records,null,2))
    assert.equal(row.paused,stopped)
    if(stopped)assert.equal(row.time,start)
    return row
  }
  await p.locator('[data-act=ocean]:visible').evaluate(b=>{
    b.click()
    const pause=document.querySelector('[data-act=pause]')
    if(!pause.classList.contains('active'))pause.click()
  })
  await p.waitForSelector(paused)
  const start=await clock()
  assert.match(start,/^00:00/)
  await shot('launch',true)
  await click('convoy')
  await p.waitForSelector('[data-member=G1]:visible')
  await shot('convoy',true)
  const subjects=new Set()
  for(const id of ['G1','G2','G3']){
    const member=p.locator('[data-member='+id+']:visible').last()
    await member.click()
    const row=await shot(id,true)
    subjects.add(row.watch.split('\n')[0])
    if(row.selected.length)assert.ok(row.selected.includes(id))
  }
  await click('pause')
  const tick=prev=>p.waitForFunction(prev=>document.querySelector('#clock').innerText!==prev,prev)
  await tick(start)
  const live=await shot('running',false)
  await click('ownCam')
  await p.waitForSelector('[data-act=ownCam].active')
  await tick(live.time)
  const own=await shot('sable',false)
  assert.match(own.watch,/Sable/i)
  assert.equal(subjects.size,3,'Expected different watch headings on G1, G2, G3')
  await p.reload()
  await p.locator('[data-act=ocean]:visible').evaluate(b=>{
    b.click()
    const pause=document.querySelector('[data-act=pause]')
    if(!pause.classList.contains('active'))pause.click()
  })
  await p.waitForSelector(paused)
  await click('convoy')
  const studies=[]
  for(const id of ['G1','G2','G3','Sable']){
    if(id==='Sable')await click('ownCam')
    else await p.locator('[data-member='+id+']:visible').last().click()
    const label=await p.locator('#watch').innerText()
    await click('photo')
    for(const pose of ['beam','quarter']){
      await p.selectOption('#orbit',pose)
      await p.mouse.move(3,3)
      await p.evaluate(async()=>{for(let i=0;i<6;i++)await new Promise(requestAnimationFrame)})
      assert.equal(await clock(),start)
      const name=id+'-'+pose
      const study={name,label,subject:await p.innerText('#subject'),canvas:await p.locator('#sea').boundingBox(),width}
      studies.push(study)
      await capture(name)
      console.log(name,study.subject,width)
      await writeFile(resolve(out,'studies.json'),JSON.stringify(studies,null,2))
    }
    await click('leavePhoto')
    await p.waitForSelector(paused)
  }
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
  await p.close()
}
}finally{await browser.close()}
