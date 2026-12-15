// BASE=1 captures the archived watch log for comparison. Default tests dist.
import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const baseline=process.env.BASE==='1'
const out=resolve(process.env.OUT||(baseline?'/tmp/log105base':'/tmp/log105new'))
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.104.0.html':'dist/Abyss.html'))
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const report={sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),seed:1987,baseline,cases:[],errors:[]}

async function run(width,duty){
  const height=Number(process.env.HEIGHT||(width===1280?720:1080))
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
  await p.fill('#encounterNumber',String(report.seed))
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
  const chart=await shot('chart')
  assert.ok(chart.paused&&!chart.review)
  assert.match(chart.actual,/25/)
  await click('[data-act=log]')
  const log=await shot('log')
  assert.ok(log.dialog)
  if(!baseline){
    assert.equal(log.cursor,'180')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'logClock')
    assert.doesNotMatch(log.dialog,/Hunt Petrel/)
    assert.ok(await p.isVisible('#history div[data-stamp="03:00"]'))
    async function inspectGraph(time){
      const {x,y}=await p.locator('#depthRecord svg').evaluate((svg,t)=>{
        const from=Number(svg.dataset.left),to=Number(svg.dataset.right)
        const elapsed=Number(document.getElementById('logClock').max)
        const point=new DOMPoint(from+(to-from)*t/elapsed,svg.viewBox.baseVal.height/2)
          .matrixTransform(svg.getScreenCTM())
        return {x:point.x,y:point.y}
      },time)
      await p.mouse.click(x,y)
      assert.equal((await state()).cursor,String(time))
    }
    const panelWidth=async()=>(await p.locator('#panel').boundingBox()).width
    const side=await panelWidth()
    await inspectGraph(90)
    await inspectGraph(75)
    await click('[data-first]')
    assert.equal((await state()).cursor,'61')
    await click('[data-end]')
    assert.equal((await state()).cursor,'105')
    await inspectGraph(75)
    const panelCenter=async()=>p.locator('#panel').evaluate(el=>{
      const box=el.getBoundingClientRect()
      return box.x+box.width/2
    })
    const initialCenter=await panelCenter()
    await click('[data-log-edge]')
    assert.ok(((await panelCenter())-width/2)*(initialCenter-width/2)<0)
    assert.equal((await state()).cursor,'75')
    await click('[data-log-edge]')
    assert.equal(await panelCenter(),initialCenter)
    for(const layout of ['side','wide','returned']){
      if(layout!=='side')await click('[data-log-size]')
      const selected=layout==='returned'?await state():await shot(layout)
      assert.equal(selected.clock,'03:00')
      assert.equal(selected.cursor,'75')
      const reading=await p.innerText('#watchReading output')
      assert.match(reading,/actual\s*55\s*m/i)
      assert.match(reading,/ordered\s*25\s*m/i)
      assert.equal(await p.isDisabled('[data-log-edge]'),layout==='wide')
      if(layout==='wide'){
        assert.ok(await panelWidth()>side)
        await inspectGraph(90)
        await inspectGraph(75)
      }else assert.equal(await panelWidth(),side)
    }
    await click('#watchReading button')
    assert.equal((await state()).cursor,'180')
    await p.locator('#logClock').fill('60')
    const past=await shot('minute')
    assert.equal(past.cursor,'60')
    assert.match(past.dialog,/70\s*m/i)
    const entries=await p.locator('#allLog div[data-time]').evaluateAll(rows=>rows.map(r=>[Number(r.dataset.time),r.innerText]))
    sample.entries=entries
    for(const [time,text] of [[180,/transferred/],[134,/crossed the line/],[132,/engine trouble/],[60,/under way/]]){
      assert.ok(entries.some(([t,message])=>time===t&&text.test(message)),JSON.stringify(entries))
    }
    const target='132'
    const other='#allLog div[data-time="132"]'
    await click(other)
    await tick(5000)
    const selected=await state()
    assert.equal(selected.cursor,target)
    assert.equal(selected.clock,'03:00')
    sample.selected=selected
  }
  await click('#panel [data-act=close]')
  await tick(50)
  assert.deepEqual(await state(),chart)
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
