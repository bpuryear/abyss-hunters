// SEED=1987 SIDE=north OUT=/tmp/slot104 node tools/slot104.mjs
import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const seed=Number(process.env.SEED??1987),side=process.env.SIDE||'north'
assert.ok(Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff)
assert.ok(['north','outer'].includes(side))
const out=resolve(process.env.OUT||'/tmp/slot104-'+seed+'-'+side)
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const report={sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),seed,side,cases:[],errors:[]}

async function run(){
  const width=1280,height=720,duty='slot'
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
    const clipped=[...document.querySelectorAll('#planDuty button,#dutyNote,#slotOffer button,#objective,#hintText')].filter(el=>
      el.getClientRects().length&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)
    ).map(el=>el.id||el.innerText)
    return {clipped,deadline:by('clock').innerText.slice(-5),clock:by('clock').innerText.slice(0,5),paused:!!document.querySelector('[data-act=pause].active'),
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
    await p.screenshot({quality:78,path:resolve(out,[seed,side,name].join('-')+'.jpg')})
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
  await p.locator('#encounterNumber').fill(String(seed))
  for(const selector of ['[data-helm=auto]','[data-route=north]'])assert.equal(await p.getAttribute(selector,'aria-pressed'),'true')
  for(const selector of ['[data-helm=manual]','[data-route=outer]'])assert.ok(await p.locator(selector).isDisabled())
  assert.equal(await p.inputValue('#encounterNumber'),String(report.seed))
  assert.equal(await p.getAttribute('[data-duty='+duty+']','aria-pressed'),'true')
  await shot('plan')
  await click('[data-act=launchPlan]')
  await tick(50)
  const open=await state()
  assert.ok(open.paused&&open.chart&&!open.dialog)
  assert.equal(open.clock,'00:00')
  assert.equal(open.speed,'16')
  await reach('01:00')
  const offer=await shot('offer')
  assert.ok(offer.paused&&!offer.review)
  for(const route of ['north','outer'])assert.ok(await p.isVisible('#slotOffer [data-act='+route+'Slot]'))
  await click('#panel [data-act=close]')
  assert.ok(!(await state()).dialog)
  await click('[data-act=changeLane]')
  assert.equal((await state()).clock,'01:00')
  await click('#slotOffer [data-act='+side+'Slot]')
  const accepted=await shot('chart')
  assert.ok(accepted.paused&&accepted.chart&&!accepted.dialog&&!accepted.review)
  assert.equal(accepted.clock,'01:00')
  assert.equal(accepted.speed,side==='outer'?'0':'16')
  assert.equal(accepted.deadline,side==='outer'?'20:15':'16:45')
  assert.match([accepted.hint,accepted.report].join(' '),new RegExp(side+' booked','i'))
  assert.ok(!await p.isVisible('#slotOffer'))
  assert.ok(await p.locator('[data-act=changeLane]').isDisabled())
  if(side==='outer'){
    await reach('03:00')
    const watch=await shot('watch')
    assert.match(watch.objective,/Outer reach|04:00/)
  }
  await p.close()
}
try{
  await run()
  assert.deepEqual(report.errors,[])
  console.log('PASS')
}finally{
  await writeFile(resolve(out,'review.json'),JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
