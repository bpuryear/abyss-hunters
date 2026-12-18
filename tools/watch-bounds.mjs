// BUILD=previous.html OUT=/tmp/watch-before node tools/watch-bounds.mjs --baseline
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {saveWar} from '../captain-save.js'
const out=process.env.OUT||'results/watch-bounds'
await mkdir(out,{recursive:true})
const baseline=process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const result={baseline,sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
const state=startCareerPatrol('raider')
const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
const journal=[[0,'ocean207-2',0,'manual'],[0,'survey','Sonar'],[12,'select','C05'],[12,'prepare','heavy'],[36,'fire',null]]
for(const [time,key,value] of journal.slice(1)){
  while(state.time<time){step(state);respond(state)}
  if(key==='select')state.battle.selected=value
  else assert.ok(order(state,key,value))
}
while(state.time<192){step(state);respond(state)}
assert.ok(saveWar({version:2,name:'Reid',seed:7},[],state,journal,null,storage).ok)
const url='http://localhost/watch'
const browser=await chromium.launch({args:['--mute-audio','--enable-unsafe-swiftshader'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  for(const [width,height,scale] of [[1440,900,120],[1280,720,120]]){
    const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
      {name:'options',value:JSON.stringify({scale})},{name:'abyss.captain.1',value:storage.value}
    ]}]}})
    p.setDefaultTimeout(45000)
    p.on('pageerror',e=>result.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.goto(url)
    await p.locator('#continueCareer').press('Enter')
    await p.waitForSelector('#game.patrolShell #map:visible')
    for(const view of ['chart','exterior']){
      if(view==='exterior'){
        await p.keyboard.press('v')
        await p.waitForSelector('#game.exterior #sea:visible')
      }
      const watch=p.locator('[data-act=watchHistory]:visible')
      await watch.click()
      await p.waitForSelector('#allLog:visible')
      const measure=()=>p.evaluate(()=>{
        const q=s=>document.querySelector(s)
        const box=s=>q(s).getBoundingClientRect()
        const height=s=>({visible:q(s).clientHeight,total:q(s).scrollHeight})
        return {clockBottom:box('#top .timer').bottom,top:box('#panel').top,bottom:box('#panel').bottom,
          navTop:box('#top .stations').top,rows:q('#allLog').childElementCount,
          panel:height('#panel'),history:height('#watchHistory'),reports:height('#allLog'),
          searchGutter:box('#watchHistory').right-box('#reportSearch').right,
          focus:document.activeElement.id}
      })
      const run={width,height,scale,view,...await measure()}
      result.runs.push(run)
      assert.equal(run.focus,'logClock')
      assert.equal(run.rows,14)
      if(!baseline){
        assert.ok(run.top>run.clockBottom&&run.bottom<run.navTop,JSON.stringify(run))
        assert.ok(run.searchGutter>=4)
        for(const {visible,total} of [run.panel,run.history])assert.ok(total<=visible+1)
      }
      await p.screenshot({path:out+'/'+width+'-'+view+'.png'})
      const reports=p.locator('#allLog')
      const last=reports.locator('[data-time]').last()
      await reports.hover()
      await p.mouse.wheel(0,1000)
      await p.waitForFunction(()=>{
        const list=document.querySelector('#allLog')
        return list.scrollTop>0&&list.scrollTop+list.clientHeight>=list.scrollHeight-1
      })
      run.scrollTop=await reports.evaluate(list=>list.scrollTop)
      await last.click()
      assert.equal(await p.inputValue('#logClock'),'0')
      await p.keyboard.press('Shift+Tab')
      assert.ok(await reports.locator('[data-time]').nth(-2).evaluate(row=>{
        const {x,y,width,height}=row.getBoundingClientRect()
        return row.matches(':focus-visible')&&row.contains(document.elementFromPoint(x+width/2,y+height/2))
      }))
      const after=await measure()
      assert.deepEqual([after.top,after.bottom],[run.top,run.bottom])
      await p.locator('#panel>[data-act=close]').click()
      run.returned=await watch.evaluate(el=>el===document.activeElement)
      assert.ok(run.returned)
    }
    await p.close()
  }
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(result,null,2))
}
assert.deepEqual(result.errors,[])
