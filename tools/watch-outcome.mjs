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
    await p.keyboard.press('k')
    await p.waitForSelector('#allLog:visible')
    const panel=p.locator('#panel')
    const capture=label=>panel.screenshot({path:out+'/'+width+'-'+code+label+'.png',animations:'disabled'})
    await capture('')
    const rows=p.locator('#allLog [data-time]')
    const entries=await rows.evaluateAll(els=>els.map(e=>[+e.dataset.time,e.innerText,e.getAttribute('aria-label')]))
    const run={width,height,scale,code,time,fired,entries}
    result.runs.push(run)
    const match=phrase=>entries.filter(([,line])=>line.includes(phrase)).map(([t])=>t)
    const sunk=fired&&time>=72
    assert.deepEqual(match('Sonar · Kelda reported'),[12])
    assert.deepEqual(match(baseline?'Kelda · report expired':'Kelda · 00:12 Sonar report expired'),time===192?[192]:[])
    assert.deepEqual(match('Kelda · Lost'),baseline&&sunk?[72]:[])
    assert.deepEqual(match('Confirmed sunk'),!baseline&&sunk?[72]:[])
    assert.ok(entries.every(([t,line,label])=>t<=time&&label.includes(line)))
    await p.fill('#reportSearch','Kelda')
    await capture('-filter')
    if(sunk){
      const hit=rows.filter({hasText:baseline?'Kelda · Lost':'Kelda · Confirmed sunk'})
      await hit.press('Enter')
      assert.equal(await p.inputValue('#logClock'),'72')
      await rows.filter({hasText:'Sonar · Kelda reported'}).press('Enter')
      assert.equal(await p.inputValue('#logClock'),'12')
      assert.match(await hit.getAttribute('class'),/laterReport/)
    }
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
