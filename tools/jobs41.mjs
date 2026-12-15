// Run from repository root with BUILD=dist/Abyss.html OUT=results/jobs41 node tools/jobs41.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/jobs41')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(60000)
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const click=a=>p.locator('[data-act='+a+']:visible').last().click()
  const snap=async name=>{await p.mouse.move(6,10);await p.waitForTimeout(500);await p.screenshot({path:resolve(out,name+'.png')})}
  await p.locator('[data-act=ocean]').evaluate(b=>{b.click();document.querySelector('[data-act=pause]').click()})
  await p.waitForSelector('#sea:visible')
  await click('convoy')
  await p.waitForSelector('#groupWatch:visible')
  await snap('start')
  await click('chart')
  // Capture the most recent full-size group caption and its watch and incident rows.
  await p.evaluate(()=>{
    const map=document.querySelector('#map'),ctx=map.getContext('2d')
    const stroke=ctx.strokeText.bind(ctx),reset=ctx.setTransform.bind(ctx)
    ctx.setTransform=(...args)=>{
      window.groupLabel=null
      window.labels={}
      return reset(...args)
    }
    ctx.strokeText=(text,x,y,...rest)=>{
      if(map.clientWidth>=740){
        if(/^CONVOY · 3$/i.test(text))window.groupLabel={text,x,y}
        if(/^Watching Fjord$/i.test(text)&&window.groupLabel)window.groupLabel.watch={x,y}
        if(/^Bergen · Engine trouble$/i.test(text)&&window.groupLabel)
          window.groupLabel.status={text,x,y,width:ctx.measureText(text).width}
      }
      return stroke(text,x,y,...rest)
    }
  })
  await p.locator('[data-rate="32"]:visible').click()
  await p.evaluate(()=>{
    const button=document.querySelector('[data-act=pause]')
    if(button.classList.contains('active'))button.click()
    const tick=new MutationObserver(()=>{
      if(document.querySelector('#clock').innerText.slice(0,5)>='03:20'){
        tick.disconnect()
        if(!button.classList.contains('active'))button.click()
      }
    })
    tick.observe(document.querySelector('#clock'),{childList:true,subtree:true})
  })
  await p.waitForSelector('[data-act=pause].active')
  const stamp=(await p.innerText('#clock')).slice(0,5)
  assert.match(stamp,/^03:(2[0-9]|[34][0-9]|5[01])$/)
  console.log(stamp)
  await snap('chart')
  const caption=await p.evaluate(()=>window.groupLabel)
  console.log('Group label',caption)
  assert.ok(caption?.status,'Missing group-level Bergen status on patrol chart')
  const row=caption.status
  assert.ok(caption.watch,'Missing watched ship between group and status')
  for(const [above,below] of [[caption,caption.watch],[caption.watch,row]])
    assert.ok(Math.abs(below.x-above.x)<2&&below.y-above.y>=14&&below.y-above.y<=24,'Misaligned convoy caption')
  const area=await p.locator('#map').boundingBox()
  assert.ok(row.x>=0&&row.x+row.width<=area.width&&row.y>=14&&row.y<=area.height,'Status clipped')
  const activeRate=()=>p.getAttribute('[data-rate].active','data-rate')
  const followBergen=async()=>{
    const report=p.locator('#convoySheet:visible')
    await report.waitFor()
    assert.ok(await p.isVisible('#map')&&await p.isHidden('#sea'),'Inspect must keep the chart open')
    assert.match(await report.locator('[data-act=followCivilian]').innerText(),/Bergen/i)
    await click('followCivilian')
    await p.waitForSelector('#sea:visible')
  }
  const inspectAlert=async status=>{
    await p.mouse.click(area.x+status.x+8,area.y+status.y-4)
    assert.ok(await p.isVisible('[data-act=pause].active'),'Alert must pause before Follow')
    assert.equal(await activeRate(),'1','Alert must reset compression before Follow')
    await followBergen()
    await p.waitForSelector('[data-member=G2][aria-pressed=true]:visible')
    assert.ok(await p.isVisible('[data-act=pause].active'),'Alert inspection must pause the clock')
    assert.equal(await activeRate(),'1','Alert inspection must reset compression to 1×')
  }
  assert.equal(await activeRate(),'32')
  await inspectAlert(row)
  await snap('jobs')
  assert.equal((await p.innerText('#clock')).slice(0,5),stamp,'Paused inspection advanced the clock')
  const jobs=await p.innerText('#groupWatch')
  console.log(jobs)
  assert.match(jobs,/Fjord\s+Holding back/i)
  assert.match(jobs,/Bergen\s+Engine trouble/i)
  assert.match(jobs,/Puffin\s+Pacing Bergen/i)
  await click('convoy')
  assert.equal(await p.getAttribute('[data-member=G2]','aria-pressed'),'true')
  await click('chart')
  const box=await p.locator('#map').boundingBox()
  await p.evaluate(()=>{
    const ctx=document.querySelector('#map').getContext('2d'),fill=ctx.fillText.bind(ctx)
    window.labels={}
    ctx.fillText=(t,x,y,...args)=>{
      if(/BERGEN|FJORD|PUFFIN/.test(t))window.labels[t.split(' ')[0]]={x:x+10,y:y-5}
      return fill(t,x,y,...args)
    }
  })
  await p.mouse.move(box.x+316,box.y+310)
  for(let i=0;i<5;i++){await p.mouse.wheel(0,-100);await p.waitForTimeout(220)}
  await snap('zoom')
  const loc=await p.evaluate(()=>window.labels)
  console.log(loc)
  assert.ok(loc.BERGEN&&loc.PUFFIN&&loc.FJORD,'Expected three zoomed labels')
  await p.mouse.click(box.x+loc.BERGEN.x,box.y+loc.BERGEN.y)
  await followBergen()
  await p.waitForSelector('[data-member=G2][aria-pressed=true]',{timeout:18000})
  await snap('bergen')
  assert.match(await p.innerText('#watch'),/Watching Bergen · \d+\.\d{2} km from Sable\s+Engine trouble/i)
  // Repeat from a moving clock. The first click above was already paused.
  await click('chart')
  await click('local')
  await click('pause')
  await p.waitForFunction(t=>document.querySelector('#clock').innerText.slice(0,5)!==t,stamp)
  assert.ok(await p.isHidden('[data-act=pause].active'))
  const moving=await p.evaluate(()=>window.groupLabel?.status)
  assert.ok(moving,'Expected a live Bergen alert')
  await inspectAlert(moving)
  const stopped=await p.innerText('#clock')
  await p.waitForTimeout(1200)
  assert.equal(await p.innerText('#clock'),stopped,'Live inspection failed to hold time')
  console.log('Bergen inspection paused at 1× from compressed pause and live play')
  assert.deepEqual(errors,[])
  console.log('PASS')
}finally{await browser.close()}
