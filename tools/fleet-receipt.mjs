// BUILD=/tmp/before-fleet-receipt.html OUT=/tmp/fleet-before node tools/fleet-receipt.mjs --baseline
// OUT=/tmp/fleet-after node tools/fleet-receipt.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {captainKey,saveWar} from '../captain-save.js'
import {clock} from '../operations.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'/tmp/fleet-after',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=value=>createHash('sha256').update(value).digest('hex')
await mkdir(out,{recursive:true})
function fixture(mission,sent,time){
  const s=startCareerPatrol(mission),inputs=[[0,'ocean207-2',0,'manual']]
  const wait=t=>{while(s.time<t){assert.ok(!s.result);step(s);respond(s)}}
  function issue(key,value){
    if(key==='select')s.battle.selected=value
    else assert.notEqual(order(s,key,value),false,key)
    record(inputs,s,key,value)
  }
  issue('survey','Sonar')
  wait(17)
  issue('select','C05')
  if(sent)issue('submitSighting','C05')
  issue('speed',0)
  wait(40)
  issue('updateContact','C05')
  wait(time)
  const store={raw:null,getItem(){return this.raw},setItem(_,value){this.raw=value}}
  assert.ok(saveWar({version:2,name:'Ames',seed:7},[],s,inputs,null,store).ok)
  return store.raw
}

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:hash(body),runs:[],errors:[],passed:false}
async function play(mission,width,height,scale,time,sent){
  const raw=fixture(mission,sent,time)
  const name=[mission,time,sent?'sent':'kept'].join('-')
  const run={name,width,height,scale,journal:hash(raw)}
  report.runs.push(run)
  await writeFile(out+'/'+name+'.json',raw+'\n')
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const press=k=>p.keyboard.press(k)
  const shot=stage=>p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:88})
  const helm=()=>p.evaluate(()=>['clock','heading','speed','depth'].map(id=>{
    const e=document.getElementById(id)
    return e.value??e.innerText
  }))
  try{
    await p.goto(url)
    await p.click('#continueCareer')
    assert.equal(await p.innerText('#clock'),clock(time))
    run.helm=await helm()
    if(time===52){
      await p.click('#contactToggle')
      const send=p.locator('[data-act=submitSighting]:visible')
      run.button=await send.innerText()
      assert.equal(await send.isDisabled(),sent)
      await shot('contacts')
      if(!baseline&&sent)assert.match(run.button,/accepted Kelda sighting from 00:12/)
      await p.click('#deskClose')
    }
    await press('k')
    await p.waitForSelector('#allLog:visible')
    await press('/')
    await p.keyboard.type('Kelda')
    const rows=p.locator('#allLog [data-time]:visible')
    run.rows=await rows.evaluateAll(list=>list.map(e=>[+e.dataset.time,e.innerText]))
    await shot('watch')
    const found=sent&&(!baseline||time<16020)
    assert.deepEqual(run.rows.map(([at])=>at),[...(time>52?[232,192]:[]),52,...(found?[17]:[]),12])
    if(found){
      await press('/')
      await p.locator('#reportSearch').fill(baseline?'Fleet accepted':'Fleet accepted 00:12')
      assert.equal(await rows.count(),1)
      assert.match(await rows.first().getAttribute('aria-label'),/Review 00:17 Fleet/)
      await press('Enter')
      assert.equal(await p.inputValue('#logClock'),'17')
      await shot('receipt')
    }
    await press('Escape')
    await press('Escape')
    await p.waitForSelector('#panel',{state:'hidden'})
    assert.deepEqual(await helm(),run.helm)
    assert.ok(await p.isVisible('[data-act=pause].active'))
    assert.equal(await p.evaluate(key=>localStorage.getItem(key),captainKey),raw)
    console.log(name,run.rows.map(([at])=>at))
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const size of [['raider',1440,900,120],['sweep',1920,1080,150]]){
    for(const time of [52,16019,16020])await play(...size,time,true)
    await play(...size,16020,false)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
