// BUILD=/tmp/custom-old.html OUT=/tmp/custom-old node tools/custom-briefing.mjs --baseline
// OUT=results/custom-briefing node tools/custom-briefing.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/custom-briefing'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Offline Custom planner. Count rendered controls and fully exposed controls by hit testing four inset corners. Dimensions in CSS pixels.',
  runs:[],losses:[],errors:[]}

function measure(){
  const q=s=>document.querySelector(s),panel=q('#panel'),brief=q('#missionBrief')
  const bounds=el=>{
    const {left,right,top,bottom,width,height}=el.getBoundingClientRect()
    const visible=width>0&&height>0&&[left+3,right-3].every(x=>[top+3,bottom-3].every(y=>el.contains(document.elementFromPoint(x,y))))
    return {left,right,top,bottom,visible}
  }
  const controls=[...panel.querySelectorAll('button,input,select,summary')].filter(el=>el.checkVisibility({visibilityProperty:true})).map(el=>({
    label:el.innerText||el.id,id:el.id||el.dataset.act||el.dataset.mission,...bounds(el)
  }))
  return {controls,rendered:controls.length,exposed:controls.filter(c=>c.visible).length,
    panel:bounds(panel),overflow:[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight],
    brief:brief&&{text:brief.innerText,...bounds(brief),overflow:[brief.scrollWidth-brief.clientWidth,brief.scrollHeight-brief.clientHeight]},
    selected:[...panel.querySelectorAll('#assignments [aria-pressed=true]')].map(el=>el.dataset.mission),
    advanced:q('#encounterNumber')?.checkVisibility(),focus:document.activeElement.dataset.mission||document.activeElement.id}
}

try{
  for(const [width,height,scale,mission,deadline] of [
    [1280,720,100,'#longPatrol','120:00'],[960,600,100,'[data-mission=drill]','05:30'],[1152,720,120,'[data-duty=exchange]','22:00']
  ]){
    const run={width,height,scale,mission,deadline,stages:{}}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
    async function capture(stage){
      const s=run.stages[stage]=await p.evaluate(measure)
      await shot(stage)
      console.log(width,stage,s.rendered,s.exposed,s.overflow)
      return s
    }
    await p.goto(url)
    await p.click('#newPatrol')
    await p.click('[data-act=planner]')
    await p.waitForSelector('#panel [data-act=launchPlan]')
    await p.mouse.move(1,1)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
    const initial=await capture('default')
    if(!initial.brief)report.losses.push({width,issue:'No mission briefing'})
    if(baseline){await p.close();continue}
    const list=p.locator('#assignments'),items=list.locator('button[data-mission]')
    assert.equal(await list.count(),1)
    assert.equal(await items.count(),13)
    const order=run.order=await items.evaluateAll(buttons=>buttons.map(b=>({id:b.id,mission:b.dataset.mission,
      duty:b.dataset.duty,pressed:b.getAttribute('aria-pressed')})))
    assert.equal(order[0].mission,'battle')
    assert.equal(order[1].id,'longPatrol')
    assert.deepEqual(order.slice(2,4).map(b=>b.mission),['kelda','watch'])
    assert.equal(order.slice(4,12).filter(b=>b.duty).length,8)
    assert.equal(order[12].mission,'drill')
    assert.ok(order.every((b,i)=>b.pressed===String(i===0)))
    const check=(ok,stage,issue)=>{if(!ok)report.losses.push({width,stage,issue})}
    const checkBrief=(s,stage)=>{
      assert.ok(s.brief,stage)
      check(s.panel.visible&&s.overflow.every(n=>n<=1),stage,'panel bounds')
      check(s.exposed===s.rendered,stage,'unreachable control')
      check(s.brief.visible&&!s.brief.overflow.some(n=>n>1),stage,'brief bounds')
      for(const field of [/1987/,/Sable/i,/difficulty/i,/duration|\d+\s*(?:min|h\b)|\d+:\d\d/i])
        check(field.test(s.brief.text),stage,'brief missing '+field)
      const start=s.controls.find(c=>c.id==='launchPlan')
      check(start?.visible&&/^Start\b/i.test(start.label),stage,'Start control')
    }
    checkBrief(initial,'default')
    assert.equal(initial.advanced,false)
    await items.first().focus()
    run.cycle=[]
    async function step(key,i){
      await press(key)
      const row=await items.evaluateAll(buttons=>{
        const f=document.activeElement,r=f.getBoundingClientRect()
        return {focus:buttons.indexOf(f),ring:f.matches(':focus-visible'),
          selected:buttons.flatMap((b,i)=>b.getAttribute('aria-pressed')==='true'?[i]:[]),
          visible:f.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
      })
      run.cycle.push(row)
      assert.deepEqual(row,{focus:i,ring:true,selected:[i],visible:true})
    }
    for(let i=1;i<=13;i++)await step('ArrowDown',i%13)
    await step('ArrowUp',12)
    await step('ArrowDown',0)
    await p.click('#advancedPlan')
    await p.waitForSelector('#encounterNumber:visible')
    await capture('advanced')
    await p.click('#advancedPlan')
    assert.ok(!await p.isVisible('#encounterNumber'))
    await p.click('#areaMap')
    await p.waitForSelector('#areaSheet:visible')
    await shot('map')
    await p.click('#areaMap')
    assert.ok(!await p.isVisible('#areaSheet'))
    assert.deepEqual((await capture('returned')).selected,['battle'])
    await list.locator(mission).click()
    const picked=await capture('selected')
    assert.equal(await list.locator(mission).getAttribute('aria-pressed'),'true')
    assert.equal(picked.selected.length,1)
    checkBrief(picked,'selected')
    await p.click('[data-act=launchPlan]')
    await p.waitForSelector('#game #clock:visible')
    run.clock=await p.innerText('#clock')
    run.paused=await p.isVisible('[data-act=pause].active')
    assert.equal(run.paused,mission==='[data-duty=exchange]')
    await shot('launch')
    console.log(width,run.clock,run.paused)
    if(await p.isVisible('#patrolTaskNow')){
      if(!run.paused)await press('Space')
      await p.click('#patrolTaskNow')
      await p.waitForSelector('#orderDetails:visible')
      run.orderClock=await p.evaluate(()=>({
        elapsed:document.querySelector('#clock').innerText,
        task:document.querySelector('#patrolTaskNow').innerText,
        patrol:document.querySelector('#orderDetails').innerText.match(/Patrol (\d+:\d+) left/)?.[1]
      }))
      await shot('orders')
      if(mission==='#longPatrol')assert.match(run.orderClock.task,/due 22:00/i)
      const seconds=text=>text.split(':').reduce((n,v)=>60*n+Number(v),0)
      assert.equal(seconds(run.orderClock.patrol)+seconds(run.orderClock.elapsed),seconds(deadline))
    }else assert.ok(run.clock.endsWith('/ '+deadline),run.clock)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=report.losses.length===0
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
