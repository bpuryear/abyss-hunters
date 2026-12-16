// BUILD=/tmp/ph4.html OUT=results/watch-before node tools/ocean-watch-history.mjs --baseline
import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {encodeBattle} from '../single-check.js'
import {startEncounter} from '../planner.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/watch-history'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const viewport={width:900,height:540},scale=120
const mode='ocean165-3',raw=encodeBattle(startEncounter(145,false,0,true,mode,'manual'),[[0,mode,0,'manual']])
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,scale,raw,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}
try{
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[{origin:new URL(url).origin,
    localStorage:[{name:'abyss.single.1',value:raw},{name:'options',value:JSON.stringify({scale})}]}]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01'),tick=ms=>p.clock.fastForward(ms),press=key=>p.keyboard.press(key)
  await p.clock.install({time:start})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+start+60000))
  await p.locator('#home [data-act=continueBattle]').press('Enter')
  async function capture(name){
    await tick(100)
    const state=report[name]=await p.evaluate(()=>{
      const q=s=>document.querySelector(s),a=document.activeElement
      return {time:q('#clock').innerText.slice(0,5),next:q('#nextChange').innerText,helm:q('#helmMode').textContent,
        paused:!!q('[data-act=pause].active'),task:q('#patrolTaskNow').innerText,focus:a.id||a.tagName,
        stations:q('#surveyStations').checkVisibility()?q('#surveyStations').innerText:'',notice:q('#hintText').innerText}
    })
    console.log(name,state)
    await p.screenshot({path:out+'/'+name+'.jpg',quality:88})
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),raw)
    return state
  }
  await capture('restore')
  if(!baseline){
    async function contacts(){
      await p.locator('#stationsToggle').press('Enter')
      await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
    }
    await contacts()
    const panel=await capture('contacts')
    assert.doesNotMatch(panel.stations,/Radar|Contact log/)
    assert.match(panel.stations,/Visual/)
    await p.getByRole('button',{name:'Visual',exact:true}).press('Enter')
    const held=await capture('pending')
    assert.equal(held.next,'Report in 12 s')
    assert.equal(held.time,'00:00')
    assert.equal(held.focus,'deskClose')
    await press('Escape')
    await press('n')
    await tick(1000)
    const arrived=await capture('arrived')
    assert.ok(arrived.paused)
    assert.equal(arrived.time,'00:12')
    assert.doesNotMatch(arrived.next,/Report in/)
    await contacts()
    const read=await capture('read')
    assert.match(read.stations,/Visual · Petrel reported/)
    await p.locator('#unitList [data-unit="C04"]').press('Enter')
    await press('Escape')
    await p.locator('#patrolTaskNow').press('Enter')
    await p.locator('#deskBody [data-act=guide]').press('Enter')
    const auto=await capture('auto')
    assert.match(auto.helm,/Auto/)
    assert.equal(auto.time,'00:12')
    for(let i=0;i<16;i++){
      await press('n')
      await tick(1000)
      for(let j=0;j<12&&!await p.locator('[data-act=pause].active').count();j++)await tick(1000)
      const stop=await capture('stop'+i)
      assert.ok(stop.paused&&stop.time<='03:12')
      if(stop.time==='03:12'){
        assert.match(stop.notice,/Petrel · report expired/i)
        break
      }
    }
    await contacts()
    const expired=await capture('expired')
    assert.equal(expired.time,'03:12')
    assert.equal(await p.locator('#unitList [data-unit="C04"]:visible').count(),0)
    assert.deepEqual(report.errors,[])
    report.passed=true
  }
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
