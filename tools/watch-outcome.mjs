import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {saveWar} from '../captain-save.js'
import {clock} from '../operations.js'

const out=process.env.OUT||'results/watch-outcome'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
await mkdir(out,{recursive:true})

function fixture(fired,time){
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
  if(fired){
    issue('select','C05')
    issue('prepare','heavy')
    until(36)
    issue('fire')
  }
  until(time)
  const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
  assert.ok(saveWar({version:2,name:'Ames',seed:7},[],s,inputs,null,storage).ok)
  return storage.value
}

const baseline=process.argv.includes('--baseline')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const result={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),baseline,runs:[],errors:[]}
async function play(width,height,scale){
  const p=await browser.newPage({offline:true,viewport:{width,height}})
  p.on('pageerror',e=>result.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const press=key=>p.keyboard.press(key)
  const helm=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').innerText,
    paused:!!document.querySelector('[data-act=pause].active'),
    rate:document.querySelector('[data-rate].active')?.dataset.rate,
    orders:['heading','speed','depth'].map(id=>document.getElementById(id).value),
    exterior:document.querySelector('#game').classList.contains('exterior')
  }))
  const focused=locator=>locator.evaluate(el=>el===document.activeElement&&el.matches(':focus-visible'))
  await p.goto(url)
  for(const [code,fired,time] of [['A',true,192],['B',false,192],['C',true,72],['D',true,71]]){
    const raw=fixture(fired,time)
    await p.evaluate(({raw,scale})=>{
      localStorage.setItem('options',JSON.stringify({scale}))
      localStorage.setItem('abyss.captain.1',raw)
    },{raw,scale})
    await p.reload()
    await p.locator('#continueCareer').press('Enter')
    await p.waitForSelector('#game.patrolShell #map:visible')
    assert.equal(await p.innerText('#clock'),clock(time))
    await p.keyboard.press('v')
    await p.waitForSelector('#game.exterior #sea:visible')
    const before=await helm()
    assert.ok(before.paused&&before.exterior)
    const opener=p.locator('[data-act=watchHistory]:visible')
    await opener.focus()
    await press('k')
    await p.waitForSelector('#allLog:visible')
    assert.ok(await focused(p.locator('#logClock')))
    const panel=p.locator('#panel')
    assert.equal(await panel.locator('[data-act=close]').innerText(),(baseline?'Back to '+clock(time):'Close Watch')+' · Stay paused')
    const capture=label=>panel.screenshot({path:out+'/'+width+'-'+code+label+'.png',animations:'disabled'})
    await capture('')
    const rows=p.locator('#allLog [data-time]')
    const readEntries=()=>rows.evaluateAll(els=>els.map(e=>[+e.dataset.time,e.innerText,e.getAttribute('aria-label')]))
    const entries=await readEntries()
    const run={width,height,scale,code,time,fired,entries}
    result.runs.push(run)
    const match=phrase=>entries.filter(([,line])=>line.includes(phrase)).map(([t])=>t)
    if(!baseline)assert.deepEqual(match('Heavy torpedo launched · Kelda.'),fired?[36]:[])
    const sunk=fired&&time>=72
    assert.deepEqual(match('Sonar · Kelda reported'),[12])
    assert.deepEqual(match(baseline?'Kelda · report expired':'Kelda · Sonar report expired (issued 00:12)'),time===192?[192]:[])
    assert.deepEqual(match('Kelda · Lost'),baseline&&sunk?[72]:[])
    assert.deepEqual(match('Confirmed sunk'),!baseline&&sunk?[72]:[])
    assert.ok(entries.every(([t,line,label])=>t<=time&&label.includes(line)))
    const search=p.locator('#reportSearch')
    await press('/')
    assert.ok(await focused(search))
    await p.keyboard.type('Kelda')
    await capture('-filter')
    const visible=p.locator('#allLog [data-time]:visible')
    const stamps=await visible.evaluateAll(els=>els.map(e=>Number(e.dataset.time)))
    assert.deepEqual(stamps,entries.filter(([,line])=>line.includes('Kelda')).map(([t])=>t))
    await press('Enter')
    assert.equal(await search.inputValue(),'Kelda')
    assert.ok(await focused(visible.first()))
    for(const [index,stamp] of stamps.entries()){
      if(index){
        await press('Tab')
        assert.ok(await focused(visible.nth(index)))
        await press('Space')
      }
      assert.equal(await p.inputValue('#logClock'),String(stamp))
      assert.match(await visible.nth(index).getAttribute('class'),/reviewTime/)
    }
    assert.equal(stamps.at(-1),12)
    if(sunk){
      const hit=visible.filter({hasText:baseline?'Kelda · Lost':'Kelda · Confirmed sunk'})
      assert.ok(stamps.includes(72))
      assert.match(await hit.getAttribute('class'),/laterReport/)
    }
    await press('Escape')
    assert.ok(await focused(search))
    assert.equal(await search.inputValue(),'')
    assert.equal(await visible.count(),entries.length)
    assert.deepEqual(await readEntries(),entries)
    assert.equal(await p.innerText('#searchCount'),'Newest first')
    assert.equal(await p.inputValue('#logClock'),'12')
    await press('Escape')
    await panel.waitFor({state:'hidden'})
    await p.waitForSelector('#game.exterior #sea:visible')
    assert.ok(await focused(opener))
    run.returned=await helm()
    run.reviewed=stamps
    assert.deepEqual(run.returned,before)
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.captain.1')),raw)
    console.log(width,code)
  }
  await p.close()
}
try{
  await play(1440,900,120)
  await play(1920,1080,100)
  assert.deepEqual(result.errors,[])
}finally{
  await browser.close()
  await writeFile(out+'/results.json',JSON.stringify(result,null,2)+'\n')
}
