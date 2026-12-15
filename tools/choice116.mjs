// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/choice116')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-gpu']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=1280,height=720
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
    const {width,height}=p.viewportSize()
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
  const shot=async name=>p.screenshot({path:resolve(out,name+'.jpg'),quality:72})

  const focus=()=>p.evaluate(()=>document.activeElement.id||document.activeElement.dataset.act)
  const key=async k=>{await p.keyboard.press(k);await tick()}
  await key('ArrowRight')
  assert.equal(await focus(),'planner')
  await shot('title')
  await key('Enter')
  assert.equal(await focus(),'encounterNumber')
  await key('Tab')
  assert.equal(await focus(),'drawPlan')
  await key('Shift+Tab')
  assert.equal(await focus(),'encounterNumber')
  await key('Escape')
  assert.equal(await focus(),'planner')
  await key('Enter')
  const field=p.locator('#encounterNumber')
  const check=async(name)=>{
    await tick()
    const value=await p.locator('#panel').evaluate(e=>({
      overflow:[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight],
      width:innerWidth,height:innerHeight,
      selected:e.querySelector('[data-brief][aria-pressed=true]')?.dataset.brief,
      seed:e.querySelector('#encounterNumber').value,
      brief:e.querySelector('#sailingNote').innerText,
      clipped:[...e.querySelectorAll('button:enabled')].filter(b=>b.clientWidth&&b.scrollWidth>b.clientWidth+1).map(b=>b.innerText)
    }))
    summary.steps.push({name,...value})
    console.log(name,value.width,value.seed,value.selected,value.overflow,value.clipped)
    assert.deepEqual(value.overflow,[0,0])
    assert.deepEqual(value.clipped,[])
  }
  await shot('battle')
  await check('default')
  if(!process.env.BASELINE){
    for(const [width,height] of [[1280,720],[1920,1080],[1024,600]]){
      await p.setViewportSize({width,height})
      for(const mode of ['watch','battle']){
        await click(p.locator('[data-brief='+mode+']'))
        await check(mode)
        if(width===1280&&mode==='watch')await shot('watch')
        assert.equal(await field.inputValue(),mode==='watch'?'15':'1')
        for(let i=0;i<5;i++){
          const before=await field.inputValue()
          await click(p.locator('#drawPlan'))
          const after=await field.inputValue()
          assert.notEqual(before,after)
          assert.equal(Number(after)%3===0,mode==='watch')
        }
        await field.fill(mode==='watch'?'15':'1')
      }
    }
    await field.fill('4294967295')
    assert.equal(await p.getAttribute('[data-brief=watch]','aria-pressed'),'true')
    await key('Tab')
    await field.fill('4294967296')
    assert.ok(await act('launchPlan').isDisabled())
    await field.fill('')
    await field.pressSequentially('1987')
    await click(p.locator('[data-brief=watch]'))
    assert.equal(await field.inputValue(),'4294967295')
    await click(p.locator('[data-brief=battle]'))
    assert.equal(await field.inputValue(),'1987')
    await check('restored')
    summary.rerolls=30
  }
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'choices.json'),JSON.stringify(summary,null,2)+'\n')
}
