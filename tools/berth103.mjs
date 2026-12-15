// Replay identical planner choices through the first two dispatches.
// OUT, BUILD, WIDTH, DUTY and CHROME allow targeted reproduction.
import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const out=resolve(process.env.OUT||'/tmp/browser103')
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const report={sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),seed:process.env.LATE?159:1987,cases:[],errors:[]}

async function run(width,duty){
  const height=width===1280?720:1080
  const p=await browser.newPage({viewport:{width,height}})
  const sample={width,height,duty,events:[],captures:[]}
  report.cases.push(sample)
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+start+120000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector,choice=false){
    const el=p.locator(selector+':visible').last()
    const {x,y}=await el.evaluate(b=>{
      b.scrollIntoView({block:'nearest'})
      const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      if(b.disabled||!b.contains(document.elementFromPoint(x,y)))throw Error('Covered or disabled '+b.innerText)
      return {x,y}
    })
    await p.mouse.click(x,y)
    if(choice)assert.equal(await el.getAttribute('aria-pressed'),'true',selector)
  }
  const state=()=>p.evaluate(()=>{
    const by=id=>document.getElementById(id)
    const panel=by('panel')
    const clipped=[...document.querySelectorAll('#planDuty button,#dutyNote,#objective,#hintText')].filter(el=>
      el.getClientRects().length&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)
    ).map(el=>el.id||el.innerText)
    return {clipped,clock:by('clock').innerText.slice(0,5),paused:!!document.querySelector('[data-act=pause].active'),
      chart:!by('game').hidden&&!by('game').classList.contains('exterior'),speed:by('speed').value,
      objective:by('objective').innerText,report:by('report').innerText,hint:by('hintText').innerText,
      dialog:panel.open?panel.innerText:'',review:!!by('reviewTime'),reason:by('reason')?.innerText,
      overflow:panel.open?[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight]:null}
  })
  async function shot(name){
    await p.mouse.move(1,1)
    await tick(50)
    const s=await state()
    sample.captures.push({name,...s})
    console.log(width,duty,name,s.clock,s.overflow,s.reason||s.hint)
    if(name!=='chart')await p.screenshot({quality:78,path:resolve(out,[width,duty,name].join('-')+'.jpg')})
    if(s.clipped.length)console.warn('Check clipping',s.clipped)
    if(s.overflow)assert.ok(s.overflow[0]<=1,'Horizontal dialog overflow')
    return s
  }
  async function reach(target){
    for(let i=0;i<24;i++){
      const before=await state()
      if(before.clock===target)return
      assert.ok(before.paused&&!before.review&&before.clock<target,JSON.stringify(before))
      await click('[data-act=nextEvent]')
      let now=await state()
      for(let n=0;n<32&&!now.paused&&!now.review;n++){
        await tick(1000)
        now=await state()
      }
      sample.events.push([now.clock,now.reason||now.hint])
      assert.ok(now.clock>before.clock&&now.clock<=target,JSON.stringify(now))
    }
    assert.fail('Did not reach '+target)
  }
  await click('[data-act=planner]')
  await click('[data-size=crossing]',true)
  await click('[data-duty='+duty+']',true)
  await click('[data-helm=auto]',true)
  await click('[data-route=outer]',true)
  if(process.env.LATE)await p.locator('#encounterNumber').fill(String(report.seed))
  assert.equal(await p.inputValue('#encounterNumber'),String(report.seed))
  assert.equal(await p.getAttribute('[data-duty='+duty+']','aria-pressed'),'true')
  await shot('plan')
  await click('[data-act=launchPlan]')
  const open=await shot('chart')
  assert.ok(open.paused&&open.chart&&!open.dialog)
  assert.equal(open.clock,'00:00')
  assert.equal(open.speed,'16')
  await reach('01:00')
  const change=await shot('dispatch')
  assert.ok(change.paused&&!change.review)
  assert.match(change.objective,/Bergen/i)
  assert.match(change.objective,/900/)
  if(duty==='berth'){
    await p.locator('#speed').press('Home')
    await tick(50)
    assert.equal(await p.inputValue('#speed'),'0')
  }
  await reach('03:00')
  if(process.env.LATE){
    const late=await shot('delayed')
    assert.match(late.objective,/04:00/)
    await reach('04:00')
  }
  const end=await shot('return')
  assert.ok(end.paused&&!end.review)
  assert.match(end.objective,/Outer reach/i)
  await p.close()
}
try{
  for(const width of process.env.WIDTH?[Number(process.env.WIDTH)]:[1280,1920])
    for(const duty of process.env.LATE?['berth']:process.env.DUTY?[process.env.DUTY]:['berth','queue'])await run(width,duty)
  assert.deepEqual(report.errors,[])
  console.log('PASS')
}finally{
  await writeFile(resolve(out,'review.json'),JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
