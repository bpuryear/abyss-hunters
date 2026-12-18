// Run with the same OUT as escort-choice.mjs and Playwright FFmpeg installed.
// The original journal is replayed by the compatibility path of the current build.
import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {clock} from '../operations.js'

const out=process.env.OUT||'results/escort-choice',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const current=(await readFile(out+'/withdraw-before.json','utf8')).trim()
const initial=(await readFile('docs/evidence/sighting/raider-initial.json','utf8')).trim()
const {replay,career}=loadCaptain({getItem:()=>initial})
const {state:s,inputs}=replay
const next=loadCaptain({getItem:()=>current}).replay
for(const [at,key,value] of next.inputs.slice(inputs.length)){
  until(at)
  assert.ok(order(s,key,value))
  record(inputs,s,key,value)
}
function until(t){while(s.time<t&&!s.result){step(s);respond(s)}}
until(103)
assert.deepEqual(next.inputs,inputs)
assert.equal(s.battle.response,undefined)
assert.equal(next.state.battle.response.due,106)
let previous=initial
assert.ok(saveWar(career,[],s,inputs,initial,{getItem:()=>previous,setItem:(_,raw)=>previous=raw}).ok)
await writeFile(out+'/previous.json',previous+'\n')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
try{
  for(const [name,raw] of [['previous',previous],['withdraw',current]]){
    const viewport={width:1440,height:900}
    const p=await browser.newPage({offline:true,viewport,recordVideo:{dir:out,size:viewport},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale:120,muted:true})}]}
    ]}})
    p.setDefaultTimeout(90000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.goto(url)
    await p.click('#continueCareer')
    await p.keyboard.press('v')
    await p.waitForSelector('#game.exterior #sea:visible')
    await p.waitForTimeout(1200)
    assert.equal(await p.innerText('#clock'),clock(103))
    if(name==='withdraw')await p.click('[data-act=breakOff]')
    else assert.ok(!await p.isVisible('[data-act=breakOff]'))
    await p.click('[data-act=pause]:visible')
    await p.waitForFunction(()=>document.getElementById('clock').innerText>='01:47')
    const result=await p.innerText('#crewCall')
    assert.match(result,name==='withdraw'?/Near miss/:/Sable · Drive/)
    await p.waitForFunction(()=>document.getElementById('clock').innerText>='01:53')
    await p.click('[data-act=pause]:visible')
    assert.deepEqual(errors,[])
    const video=p.video()
    await p.close()
    await video.saveAs(out+'/'+name+'.webm')
    await video.delete()
    console.log(name,result)
  }
}finally{await browser.close()}
