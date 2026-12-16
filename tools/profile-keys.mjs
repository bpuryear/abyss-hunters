// BUILD=dist/Abyss.html OUT=results/profile-keys node tools/profile-keys.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {observe} from './chart-ink.mjs'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/profile-keys'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
const fixture='[103,1987,18,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"depth",220]],1189939941]'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],losses:[]}
try{
  for(const [width,height,scale] of [[760,600,120],[960,540,120],[1280,720,100],[900,600,120],[1152,720,120],[1440,900,120]]){
    const run={width,height,scale,steps:{}}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[{origin:new URL(url).origin,
      localStorage:[{name:key,value:fixture},{name:'options',value:JSON.stringify({scale})}]}]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.addInitScript(observe)
    await p.goto(url)
    await p.click('[data-act=continueBattle]')
    await p.waitForSelector('#map:visible')
    await p.mouse.move(1,1)
    const press=k=>p.keyboard.press(k)
    const check=(ok,label)=>{if(!ok)report.losses.push(width+' '+label)}
    async function read(name,shot=false){
      await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      const s=run.steps[name]=await p.evaluate(()=>{
        const q=sel=>document.querySelector(sel),f=document.activeElement,g=q('#aheadGraph')
        const notice=q('#clearance').getBoundingClientRect()
        const map=q('#map')
        const panel=q('#depthAhead').getBoundingClientRect(),top=map.getBoundingClientRect().top
        const gap=(y,height)=>Math.max(panel.top-y,y-height-panel.bottom)
        const scaleGap=gap(top+window.scaleBottom*map.clientHeight/map.height,42)
        const boatGap=gap(top+window.chartInk.rings[0][1]*map.clientHeight/map.height+15,30)
        return {noticeGap:panel.top-notice.bottom,boatGap:g.checkVisibility()?boatGap:null,scaleGap:g.checkVisibility()?scaleGap:null,leftGap:notice.left-q('#patrolTaskNow').getBoundingClientRect().right,
          rightGap:q('#top .timer').getBoundingClientRect().left-notice.right,
          tracking:q('#aheadJump').getAttribute('aria-pressed'),focus:f.id||f.dataset.act||f.tagName,ring:f.matches(':focus-visible')&&parseFloat(getComputedStyle(f).outlineWidth)>0,
          ahead:g.checkVisibility()?Number(g.getAttribute('aria-valuenow')):null,
          frame:window.chartInk,paused:!!q('[data-act=pause].active'),clock:q('#clock').innerText,
          orders:['heading','speed','depth'].map(id=>+q('#'+id).value),modal:!!q('dialog[open]')}
      })
      if(shot)await p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:88})
      assert.deepEqual(s.orders,[36,0,220])
      assert.equal(s.clock,'00:18')
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),fixture)
      check(s.paused&&!s.modal,name+' changed pause or opened menu')
      return s
    }
    await p.focus('[data-act=rate]:visible')
    await press('Tab')
    await press('ArrowRight')
    const start=await read('pan')
    assert.equal(start.focus,'map')
    check(start.leftGap>=0&&start.rightGap>=0,'grounding notice overlapped')
    assert.equal(start.frame.rings.length,1)
    await press('y')
    const profile=await read('open',true)
    check(profile.noticeGap>=0,'profile covered grounding notice')
    check(profile.boatGap>0,'profile covered Sable')
    check(profile.scaleGap>0,'profile covered scale')
    check(profile.focus==='aheadGraph'&&profile.ring,'Y focus')
    await press('Home')
    const home=await read('home')
    check(home.ahead===0,'Home did not select Now')
    await press('ArrowRight')
    const right=await read('right',true)
    check(right.ahead===1,'Right did not select one second')
    check(JSON.stringify(right.frame)===JSON.stringify(start.frame),'chart moved')
    await press('y')
    const back=await read('back')
    check(back.ahead===null&&back.focus==='map'&&back.ring,'Y return')
    await p.click('#stationsToggle')
    await p.getByRole('button',{name:'Chart tools'}).click()
    await p.locator('#toggleAhead').press('Enter')
    const tools=await read('tools')
    check(tools.focus==='aheadGraph'&&tools.ring,'Tools focus')
    if(baseline)await p.focus('#closeAhead')
    else{
      await press('Shift+Tab')
      assert.ok(await p.locator('#closeAhead:focus').count())
      await press('Shift+Tab')
      assert.ok(await p.locator('#aheadJump:focus').count())
      await press('Space')
      const jump=await read('jump')
      assert.equal(jump.tracking,'true')
      assert.equal(jump.focus,'aheadGraph')
      await press('Shift+Tab')
    }
    await press('Space')
    const closed=await read('space',true)
    check(closed.focus==='stationsToggle'&&closed.ahead===null,'Space close')
    if(!baseline){
      await press('y')
      await press('Escape')
      const escaped=await read('escape')
      assert.equal(escaped.focus,'stationsToggle')
      assert.equal(escaped.ahead,null)
      assert.deepEqual(escaped.frame,start.frame)
      await p.click('#stationsToggle')
      await p.getByRole('button',{name:'Chart tools'}).click()
      await p.click('#toggleAhead')
      await p.click('#closeAhead')
      const pointer=await read('pointer')
      assert.equal(pointer.ahead,null)
      assert.deepEqual(pointer.frame,start.frame)
    }
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=!report.losses.length
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
