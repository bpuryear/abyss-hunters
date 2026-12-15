// BASE=1 captures the archived watch log for comparison. Default tests dist.
import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const baseline=process.env.BASE==='1'
const out=resolve(process.env.OUT||(baseline?'/tmp/old106':'/tmp/new106'))
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.105.0.html':'dist/Abyss.html'))
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const report={sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),seed:1987,baseline,cases:[],errors:[]}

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
      chart:!by('game').hidden&&!by('game').classList.contains('exterior'),speed:by('speed').value,depth:by('depth').value,actual:by('depthVal').innerText,cursor:panel.open?by('logClock')?.value:undefined,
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
    await p.screenshot({quality:88,path:resolve(out,name+'.jpg')})
    if(s.clipped.length)console.warn('Check clipping',s.clipped)
    if(s.overflow)assert.ok(s.overflow[0]<=1,'Horizontal dialog overflow')
    return s
  }
  async function reach(target){
    for(let i=0;i<24;i++){
      const before=await state()
      if(before.clock===target)return
      assert.ok(before.paused&&!before.review&&before.clock<target,JSON.stringify(before))
      await p.keyboard.press('n')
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
  assert.equal(await p.inputValue('#encounterNumber'),String(report.seed))
  assert.equal(await p.getAttribute('[data-duty='+duty+']','aria-pressed'),'true')
  await click('[data-act=launchPlan]')
  const open=await state()
  assert.ok(open.paused&&open.chart&&!open.dialog)
  assert.equal(open.clock,'00:00')
  assert.equal(open.speed,'16')
  await p.locator('#depth').fill('70')
  await tick(50)
  assert.equal(await p.inputValue('#depth'),'70')
  await reach('01:00')
  const change=await state()
  assert.match(change.actual,/70/)
  await p.locator('#depth').fill('25')
  await p.locator('#speed').press('Home')
  await tick(50)
  assert.equal(await p.inputValue('#speed'),'0')
  await reach('03:00')
  for(const view of ['chart','external']){
    const canvas=view==='chart'?'#map':'#sea'
    if(view==='external'){
      await click('[data-act=external]')
      await p.waitForSelector('#sea:visible')
      for(let n=0;n<4;n++)await tick(250)
    }
    const before=await shot(view)
    assert.equal(before.clock,'03:00')
    assert.equal(before.chart,view==='chart')
    assert.ok(before.paused)
    await p.keyboard.press('k')
    await p.locator('#logClock').fill('75')
    await tick(1000)
    const held=await shot(view+'-log')
    assert.equal(held.cursor,'75')
    assert.equal(held.clock,before.clock)
    const metrics=await p.evaluate(selector=>{
      const el=q=>document.querySelector(q)
      const rect=q=>el(q).getBoundingClientRect().toJSON()
      const surface=rect(selector),panel=rect('#panel')
      const area=Math.max(0,Math.min(surface.right,panel.right)-Math.max(surface.left,panel.left))*
        Math.max(0,Math.min(surface.bottom,panel.bottom)-Math.max(surface.top,panel.top))
      const controls=['#panel h2','#logClock','#watchReading','#panel [data-act=close]'].map(q=>{
        const r=rect(q)
        return {q,width:r.width,height:r.height,font:getComputedStyle(el(q)).fontSize,
          inside:r.width>0&&r.height>0&&r.left>=panel.left&&r.right<=panel.right&&r.top>=panel.top&&r.bottom<=panel.bottom,
          overflow:el(q).scrollWidth-el(q).clientWidth}
      })
      const backdrop=getComputedStyle(el('#panel'),'::backdrop')
      return {selector,surface,panel,area,occluded:area/(surface.width*surface.height),
        filter:backdrop.backdropFilter,tint:backdrop.backgroundColor,controls}
    },canvas)
    sample.captures.at(-1).metrics=metrics
    console.log(view,metrics.occluded,metrics.filter,metrics.controls)
    assert.ok(metrics.controls.every(c=>c.inside&&c.overflow<=1))
    await click('#panel [data-act=close]')
    await tick(50)
    const after=await state()
    assert.ok(!after.dialog)
    for(const k of ['clock','paused','chart','speed','depth','actual'])assert.equal(after[k],before[k])
    sample[view+'After']=after
  }
  await p.close()
}
try{
  await run(Number(process.env.WIDTH||1280),'berth')
  assert.deepEqual(report.errors,[])
  console.log('PASS')
}finally{
  await writeFile(resolve(out,'review.json'),JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
