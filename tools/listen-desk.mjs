// BUILD=/tmp/prelisten.html OUT=/tmp/listen-before node tools/listen-desk.mjs --baseline
// OUT=results/listen-desk node tools/listen-desk.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {captainKey,saveWar} from '../captain-save.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/listen-desk',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
await mkdir(out,{recursive:true})

// Continue from a real journal with enough Watch reports to exercise scrolling.
function fixture(){
  const s=startCareerPatrol('raider')
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value),key)
  }
  function until(time){
    while(s.time<time){
      assert.ok(!s.result)
      step(s)
      respond(s)
    }
  }
  issue('survey','Sonar')
  until(12)
  issue('select','C05')
  issue('prepare','single')
  until(16)
  issue('fire')
  until(86)
  const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
  assert.ok(saveWar({version:2,name:'Lynn',seed:7},[],s,inputs,null,storage).ok)
  return storage.value
}

async function check(browser,width,height,scale){
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:fixture()}]}
  ]}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  async function click(selector){
    const box=await p.locator(selector).boundingBox()
    assert.ok(box,selector)
    await p.mouse.click(box.x+box.width/2,box.y+box.height/2)
  }
  const press=k=>p.keyboard.press(k)
  const page=()=>p.locator('#patrolDesk').evaluate(d=>d.hidden?null:d.dataset.page)
  const focused=s=>p.locator(s).evaluate(el=>el===document.activeElement)
  const listen='[data-act=listen]',channels=['mix','hull','drive','water'].map(c=>'[data-listen='+c+']')
  async function selected(channel){
    const state=await p.locator('[data-listen]').evaluateAll(buttons=>buttons.map(button=>{
      const style=getComputedStyle(button)
      return {key:button.dataset.listen,pressed:button.getAttribute('aria-pressed')==='true',
        marked:style.textDecorationLine.includes('underline'),fill:style.backgroundColor}
    }))
    for(const item of state){
      assert.equal(item.pressed,item.key===channel)
      assert.equal(item.marked,item.pressed)
      if(!item.pressed)assert.notEqual(item.fill,state.find(b=>b.pressed).fill)
    }
    return channel
  }
  async function hits(selectors){
    return p.evaluate(list=>list.map(selector=>{
      const el=document.querySelector(selector)
      if(!el?.getClientRects().length)return 'hidden'
      const {x,y,width,height}=el.getBoundingClientRect()
      const hit=document.elementFromPoint(x+width/2,y+height/2)
      return el.contains(hit)?'ok':hit?.closest('[id]')?.id||'blocked'
    }),selectors)
  }
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await p.locator('#continueCareer').press('Enter')
  await p.waitForSelector('[data-act=pause].active')
  for(const view of ['chart','exterior']){
    const run={width,height,scale,view}
    report.runs.push(run)
    const shot=name=>p.screenshot({path:out+'/'+width+'-'+view+'-'+name+'.jpg',quality:73})
    if(await p.isVisible('#game.exterior')!==(view==='exterior'))await press('v')
    await p.clock.fastForward(100)
    await p.waitForSelector(view==='exterior'?'#game.exterior #sea':'#game:not(.exterior) #map')
    const systems=baseline?'Stations':'Systems',root=baseline?'#stationsToggle':'#ownSystems'
    for(const prior of [systems,baseline||view==='exterior'?'Camera':'Tools']){
      const opener=baseline||prior===systems?root:prior==='Camera'?'#cameraToggle':'#chartTools'
      if(baseline)await click(opener)
      else{
        await p.locator(opener).press('Space')
        assert.ok(await p.isVisible('[data-act=pause].active'))
      }
      if(baseline&&prior==='Camera')await click('#deskBody button:text-is("Camera")')
      assert.equal(await page(),prior)
      if(prior===systems)await click(listen)
      else await press('u')
      run[prior]={page:await page(),hits:await hits(channels),mix:await focused(channels[0])}
      console.log(width,view,prior,run[prior])
      await shot(prior)
      if(baseline){
        if(await page())await press('Escape')
        if(await p.isVisible('#listening'))await press('u')
        if(prior===systems||view==='exterior')assert.deepEqual(run[prior].hits,channels.map(()=>'deskBody'))
        continue
      }
      assert.equal(run[prior].page,'Listen')
      assert.ok(run[prior].mix)
      assert.ok(await p.isVisible('#patrolDesk #listening'))
      assert.equal(await p.innerText('#deskClose'),'Back')
      assert.deepEqual(await hits([...channels,'#deskClose']),Array(5).fill('ok'))
      run[prior].initial=await selected('mix')
      await click(channels[2])
      run[prior].chosen=await selected('drive')
      if(prior==='Camera')await shot('drive')
      assert.equal(await p.getAttribute(channels[2],'aria-pressed'),'true')
      if(prior===systems)await click('#deskClose')
      else await press('u')
      assert.equal(await page(),prior)
      assert.ok(await focused(prior===systems?listen:'#deskClose'))
      await press('u')
      assert.ok(await focused(channels[0]))
      assert.equal(await p.getAttribute(channels[0],'aria-pressed'),'true')
      await press('Escape')
      assert.equal(await page(),prior)
      await press('Escape')
      assert.equal(await page(),null)
      assert.ok(await focused(opener))
      run[prior].returns=true
    }
    if(baseline)continue
    await press('u')
    assert.equal(await page(),'Listen')
    assert.equal(await p.innerText('#deskClose'),'Close')
    await press('u')
    assert.equal(await page(),null)
    assert.ok(await focused(root))
    await press('u')
    await press('k')
    assert.ok(await p.isVisible('#allLog'))
    assert.equal(await page(),null)
    assert.ok(!await p.isVisible('#listening'))
    const log=await p.locator('#allLog').boundingBox()
    await p.mouse.move(log.x+log.width/2,log.y+log.height/2)
    await p.mouse.wheel(0,500)
    await p.waitForFunction(()=>document.querySelector('#allLog').scrollTop>0,null,{polling:100})
    run.watchScroll=await p.locator('#allLog').evaluate(el=>el.scrollTop)
    await press('Escape')
    await p.locator('#ownWeapons').press('Space')
    assert.ok(await p.isVisible('[data-act=pause].active'))
    await click('#contactToggle')
    assert.equal(await page(),'Contacts')
    assert.ok(await p.isVisible('#weaponDrawer'))
    await press('u')
    assert.equal(await page(),'Listen')
    assert.ok(await p.isVisible('#weaponDrawer'))
    await press('Escape')
    assert.equal(await page(),'Contacts')
    assert.ok(await p.isVisible('#weaponDrawer'))
    await press('Escape')
    assert.ok(await focused('#contactToggle'))
    await click('#ownWeapons')
    assert.ok(!await p.isVisible('#weaponDrawer'))
    assert.equal(await p.innerText('#clock'),'01:26')
    run.paired=true
    if(view==='exterior'){
      await p.locator('#cameraToggle').focus()
      await press('v')
      assert.ok(await focused('[data-act=external]'))
      await p.locator('#chartTools').focus()
      await press('v')
      assert.ok(await focused('[data-act=chart]'))
      run.viewFocus=true
    }
  }
  await p.close()
}
const browser=await chromium.launch({args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  report.browser=browser.version()
  await check(browser,1280,720,100)
  await check(browser,1440,900,120)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
