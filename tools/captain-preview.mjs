// BUILD=dist/Abyss.html OUT=results/captain-preview node tools/captain-preview.mjs [--baseline]
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/captain-preview',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {runs}=JSON.parse(await readFile(new URL('../docs/evidence/captain-credit/report.json',import.meta.url)))
const port=runs.find(r=>r.id==='A').raw,url='http://localhost/play'
const baseline=process.argv.includes('--baseline')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],passed:false}

// Check the rendered hint, including wrapped lines, before entering the patrol.
function hintBounds(el){
  const range=document.createRange()
  range.selectNodeContents(el)
  const rects=[...range.getClientRects()].filter(r=>r.width>0) // Newline creates a zero-width rect.
  return {hint:el.innerText,lines:rects.length,visible:el.checkVisibility({opacityProperty:true,visibilityProperty:true})&&
    rects.length>0&&rects.every(r=>r.width&&r.height&&r.top>=0&&r.left>=0&&r.right<=innerWidth&&
      r.bottom<=Math.min(innerHeight,document.querySelector('#home footer').getBoundingClientRect().top))}
}

async function pair(width,height,scale,mission){
  const first=mission==='free',id=width+'-'+mission
  const context=await browser.newContext({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},...(first?[]:[{name:captainKey,value:port}])]}
  ]}})
  const p=await context.newPage()
  p.on('pageerror',e=>report.errors.push(id+' '+e.message))
  p.setDefaultTimeout(15000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const press=k=>p.keyboard.press(k),enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:91})
  async function chart(){
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.fastForward(100)
    return p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText,
      paused:!!document.querySelector('[data-act=pause].active'),
      goal:document.querySelector('#rangeGoal').innerText,
      helm:['heading','speed','depth'].map(k=>+document.getElementById(k).value)
    }))
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    if(first){
      await enter('#newCareer')
      await p.fill('#captainName','Sam Reid')
      await enter('#choosePatrol')
    }else{
      await enter('#continueCareer')
      await enter('#reviewOrders')
    }
    await enter('[data-patrol='+mission+']')
    await enter('#sailPatrol')
    await chart()
    await press('Space')
    for(let i=0;i<5;i++)await p.clock.fastForward(1000)
    await press('Space')
    let west,westRaw
    for(const side of ['West','East']){
      if(side==='East'){
        await press('q')
        assert.equal(await p.innerText('[data-act=confirmPassage]'),'Select East exit')
        await enter('[data-act=confirmPassage]')
      }
      const before=await chart()
      await press('Escape')
      await enter('[data-act=saveCaptain]')
      await p.getByText('Patrol saved',{exact:true}).waitFor()
      const raw=await slot()
      const {career,replay}=loadCaptain({getItem:k=>k===captainKey?raw:null})
      assert.equal(career.mission,mission)
      assert.equal(replay.state.goal.name,side+' exit')
      assert.equal(replay.state.time,5)
      if(west){
        assert.deepEqual(career,west.career)
        assert.deepEqual(replay.inputs,[...west.inputs,[5,'selectExit',null]])
        assert.deepEqual(before.helm,west.restored.helm)
      }
      await p.reload()
      await p.clock.fastForward(100)
      assert.equal(await slot(),raw)
      const button=p.locator('#continueCareer')
      await button.focus()
      const preview=await p.locator('#menuHint:visible').evaluate(hintBounds)
      await shot(side+'-title')
      assert.equal(await slot(),raw)
      if(!baseline&&west){
        // Keep the title focused while another tab changes the selected route.
        const peer=await p.context().newPage()
        await peer.route('**/*',r=>r.fulfill({body:'<title>Other tab</title>',contentType:'text/html'}))
        await peer.goto(url)
        for(const [value,hint] of [[westRaw,west.hint],[raw,preview.hint]]){
          await peer.evaluate(([key,v])=>localStorage.setItem(key,v),[captainKey,value])
          await p.waitForFunction(text=>document.querySelector('#menuHint').innerText===text,hint,{polling:100,timeout:5000})
          assert.equal(await slot(),value)
          assert.equal(await p.evaluate(()=>document.activeElement.id),'continueCareer')
        }
        await peer.close()
        preview.liveUpdate=true
      }
      await button.press('Enter')
      const restored=await chart()
      await shot(side+'-chart')
      const run={width,height,scale,mission,side,career,inputs:replay.inputs,...preview,restored}
      report.runs.push(run)
      console.log(id,side,preview,restored)
      assert.equal(await slot(),raw)
      assert.deepEqual(restored,before)
      assert.equal(restored.clock,'00:05')
      assert.ok(restored.paused)
      assert.ok(restored.goal.includes(side+' exit'))
      assert.ok(preview.visible)
      assert.ok(preview.hint.includes('Commander Sam Reid · HMS Sable · Free patrol'))
      assert.ok(preview.hint.includes((first?'18':'19')+' June 1984 at 06:00:05 UTC'))
      assert.equal(preview.hint.split('Free patrol').length,2)
      assert.equal(preview.hint.includes('Chart paused'),!baseline)
      assert.equal(preview.hint.includes(side+' exit selected'),!baseline)
      assert.ok(!preview.hint.includes(side==='West'?'East exit':'West exit'))
      if(west)assert.equal(preview.hint===west.hint,baseline)
      else {west=run;westRaw=raw}
    }
  }catch(e){
    await shot('failure')
    throw e
  }finally{await context.close()}
}
try{
  for(const mission of ['free','explore']){
    await pair(1440,900,120,mission)
    await pair(1920,1080,100,mission)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
