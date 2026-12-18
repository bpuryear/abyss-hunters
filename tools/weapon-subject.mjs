// #397. Inspect a neutral with Weapons closed, reselect the prepared target and launch.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {fixture} from './prepared-order.mjs'
import {captainKey} from '../captain-save.js'

const baseline=process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'/tmp/weapon-subject-'+(baseline?'before':'after')
const url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}

async function play(width,height,scale,drill=false){
  const name=[width,height,scale].join('-')+(drill?'-drill':''),run={name,checks:[]}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,followHits:true})},{name:captainKey,value:fixture('single')}]}
  ]}})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const shot=stage=>p.screenshot({path:out+'/'+name+'-'+stage+'.png'})
  const button=p.locator('#ownWeapons'),drawer=p.locator('#weaponDrawer')
  const fire=drawer.locator('[data-act=fire]')
  const helm=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').innerText,paused:!!document.querySelector('[data-act=pause].active'),
    orders:['heading','speed','depth'].map(id=>document.getElementById(id).value),
    chart:!!document.querySelector('#game.patrolShell:not(.exterior)'),mode:document.querySelector('#watch').dataset.mode
  }))
  async function check(stage,status){
    await p.clock.fastForward(100)
    await shot(stage)
    const state=await helm()
    assert.deepEqual(state,run.start)
    assert.ok(!await drawer.isVisible())
    assert.equal(await button.getAttribute('aria-expanded'),'false')
    assert.equal(await fire.isEnabled(),status==='Ready')
    const label=button.locator('small')
    const visible=await label.isVisible()
    const info=await label.evaluate(el=>{
      const button=el.parentElement,box=button.getBoundingClientRect()
      const words=[]
      for(const match of el.textContent.matchAll(/[A-Za-z]+/g)){
        const range=document.createRange()
        range.setStart(el.firstChild,match.index)
        range.setEnd(el.firstChild,match.index+match[0].length)
        const rect=range.getBoundingClientRect()
        const fits=rect.width>0&&rect.height>0&&rect.left>=Math.max(0,box.left)&&rect.top>=Math.max(0,box.top)&&
          rect.right<=Math.min(innerWidth,box.right)&&rect.bottom<=Math.min(innerHeight,box.bottom)
        const hit=[rect.left+1,rect.x+rect.width/2,rect.right-1].every(x=>
          button.contains(document.elementFromPoint(x,rect.y+rect.height/2)))
        words.push({word:match[0],rect:rect.toJSON(),fits,hit})
      }
      return {text:el.textContent,pseudo:getComputedStyle(button,'::before').content,box:box.toJSON(),words,
        painted:el.checkVisibility({opacityProperty:true,visibilityProperty:true}),overflow:el.scrollWidth>el.clientWidth+1}
    })
    run.checks.push({stage,state,visible,...info})
    assert.equal(info.text,status+' · Kelda')
    assert.equal(visible,!baseline)
    const named=p.getByRole('button',{name:new RegExp('Weapons.*'+status+'.*Kelda','i')}).and(button)
    assert.equal(await named.count(),baseline?0:1)
    assert.equal(info.painted,!baseline)
    assert.equal(info.pseudo,baseline?JSON.stringify(status):'none')
    assert.ok(info.words.every(w=>baseline?!w.rect.width:w.fits&&w.hit),JSON.stringify(info))
    assert.ok(!info.overflow)
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await p.locator('#continueCareer').press('Enter')
    await p.clock.fastForward(100)
    await p.evaluate(()=>document.fonts.ready)
    assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
    run.start=await helm()
    assert.ok(run.start.paused&&run.start.chart&&run.start.mode!=='event')
    await check('initial','Ready')
    if(!await p.isVisible('#patrolDesk'))await p.click('#contactToggle')
    for(const [id,stage,status] of [['P8','inspecting','Loaded'],['C05','reselected','Ready']]){
      const row=p.locator('#unitList [data-unit='+id+']')
      await row.click()
      assert.equal(await row.getAttribute('aria-pressed'),'true')
      await check(stage,status)
      if(drill){
        await p.click('#deskClose')
        await p.keyboard.press('Escape')
        await p.click('[data-act=leaveCareer]')
        await p.click('[data-act=home]:visible')
        for(const q of ['#newPatrol','[data-act=planner]','[data-mission=drill]','#advancedPlan'])await p.click(q)
        await p.fill('#encounterNumber','4')
        await p.click('#advancedPlan')
        await p.click('[data-act=launchPlan]')
        await p.waitForSelector('#game.patrolShell')
        await p.clock.fastForward(100)
        await shot('drill')
        run.drill=await button.evaluate(el=>({text:el.textContent.trim(),
          visible:el.querySelector('small').checkVisibility(),badge:getComputedStyle(el,'::before').content}))
        if(baseline)assert.match(run.drill.text,/Loaded · Kelda/)
        else assert.deepEqual(run.drill,{text:'Weapons',visible:false,badge:'none'})
        return
      }
    }
    await p.click('#deskClose')
    await button.click()
    assert.deepEqual(await helm(),run.start)
    assert.equal(await fire.innerText().then(s=>s.toLowerCase()),'launch · kelda')
    await fire.click()
    await p.clock.fastForward(100)
    await shot('launched')
    run.after=await helm()
    assert.deepEqual(run.after,run.start)
    assert.match(await drawer.innerText(),/Launched at Kelda/i)
    assert.equal(await button.locator('small').textContent(),'In flight')
    assert.ok(!await button.locator('small').isVisible())
    assert.doesNotMatch(await button.innerText(),/Kelda|Ready|Loaded/i)
    assert.equal(await button.evaluate(el=>getComputedStyle(el,'::before').content),'none')
    console.log(name,'passed')
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  await play(1440,900,120)
  await play(1920,1080,150)
  await play(1280,720,100,true)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
