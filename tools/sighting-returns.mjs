// Run after tools/sighting.mjs in the same OUT directory. Start from the
// actual saved branches, never from a synthetic report or edited journal.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {record} from '../single-check.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/sighting',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const original=JSON.parse(await readFile(out+'/report.json'))
assert.equal(original.sha256,createHash('sha256').update(body).digest('hex'))
assert.ok(original.passed)
const read=async name=>{
  const raw=(await readFile(out+'/'+name+'.json','utf8')).trim()
  return loadCaptain({getItem:()=>raw})
}

async function finish(start,terminal){
  const {state:s,inputs}=start.replay
  function issue(key,value=null){
    if(key==='select')s.battle.selected=value
    else assert.notEqual(order(s,key,value),false)
    record(inputs,s,key,value)
  }
  function tick(){step(s);if(!s.result)respond(s)}
  if(terminal){
    issue('select','C05')
    issue('updateContact','C05')
    while(s.time<12)tick()
    issue('submitSighting','C05')
  }
  issue('guide')
  while(!s.result&&s.time<2000)tick()
  assert.equal(s.result,'win')
  let raw=start.raw
  const storage={getItem:()=>raw,setItem:(_,v)=>raw=v}
  assert.ok(saveWar(start.career,start.journal.slice(0,-1),s,inputs,start.raw,storage).ok)
  return loadCaptain(storage)
}

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--mute-audio']})
const report={sha256:original.sha256,runs:[],errors:[]}
try{
  for(const terminal of [false,true]){
    const name=terminal?'terminal':'notebook'
    const branch=await finish(await read(terminal?'sweep-pursuit':'sweep-initial'),terminal)
    const accepted=await read('sweep-port')
    const {sighting,...first}=accepted.reports[0]
    assert.ok(sighting)
    if(terminal)assert.ok(branch.reports[1].sighting)
    else assert.deepEqual(branch.reports,[first])
    await writeFile(out+'/'+name+'.json',branch.raw+'\n')
    const p=await browser.newPage({offline:true,viewport:{width:1440,height:900},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:captainKey,value:branch.raw},{name:'options',value:'{"scale":120}'}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.goto(url)
    await p.click('#continueCareer')
    await p.waitForSelector(terminal?'#newCampaignWar':'#nextWar')
    const text=await p.innerText('#panel')
    report.runs.push({name,text})
    assert.equal(text.match(/sighting accepted/g)?.length??0,terminal?2:0)
    assert.match(text,/0 t confirmed/)
    assert.ok(await p.locator('#panel').evaluate(el=>el.scrollHeight<=el.clientHeight+1))
    await p.screenshot({path:out+'/'+name+'.jpg',quality:88})
    if(terminal){
      assert.equal(await p.locator('#nextWar').count(),0)
      assert.doesNotMatch(text,/New orders await/)
    }else{
      await p.click('#nextWar')
      assert.deepEqual(await p.locator('[data-war]').allTextContents(),['Hunt Petrel','Intercept Kelda','Free patrol'])
      await p.click('[data-war=raider]')
      await p.screenshot({path:out+'/notebook-orders.jpg',quality:88})
      await p.click('#sailWar')
      const saved=await p.evaluate(key=>localStorage.getItem(key),captainKey)
      const next=loadCaptain({getItem:()=>saved}).replay.state
      assert.equal(next.battle.career.mission,'raider')
      assert.ok(!next.battle.seen164.C05)
    }
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/returns.json',JSON.stringify(report,null,2)+'\n')
}
