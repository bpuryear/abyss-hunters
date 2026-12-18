// Run after incoming-watch.mjs with Playwright FFmpeg installed.
import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/incoming-watch',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const before=(await readFile(out+'/evade-before.json','utf8')).trim()
const {replay:{state:s,inputs},career}=loadCaptain({getItem:()=>before})
while(s.time<147){step(s);respond(s)}
assert.equal(s.battle.incoming.phase,'confirmed')
let raw=before
assert.ok(saveWar(career,[],s,inputs,before,{getItem:()=>raw,setItem:(_,v)=>raw=v}).ok)
await writeFile(out+'/close.json',raw+'\n')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
try{
  for(const evade of [true,false]){
    const name=evade?'pass':'hit',viewport={width:1440,height:900}
    const p=await browser.newPage({offline:true,viewport,recordVideo:{dir:out,size:viewport},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale:120,muted:true,reduceMotion:true})}]}
    ]}})
    p.setDefaultTimeout(90000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.goto(url)
    await p.click('#continueCareer')
    await p.click('[data-act=viewIncoming]')
    await p.waitForSelector('#game.exterior #sea:visible')
    await p.keyboard.press('Home')
    assert.equal(await p.innerText('#clock'),'02:27')
    if(evade)await p.click('[data-act=evade]')
    await p.click('[data-act=pause]:visible')
    await p.waitForFunction(()=>document.getElementById('clock').innerText>='02:34')
    const call=await p.innerText('#crewCall')
    console.log(name,call)
    assert.match(call,evade?/Torpedo missed/:/Torpedo hit/)
    await p.waitForFunction(()=>document.getElementById('clock').innerText>='02:38')
    await p.click('[data-act=pause]:visible')
    await p.keyboard.press('k')
    const log=await p.innerText('#allLog')
    assert.match(log,/Possible torpedo/)
    assert.match(log,/Incoming torpedo confirmed/)
    assert.match(log,evade?/passed Sable/:/Incoming torpedo impact/)
    await p.screenshot({path:out+'/'+name+'-watch.jpg',quality:88})
    assert.deepEqual(errors,[])
    const video=p.video()
    await p.close()
    await video.saveAs(out+'/'+name+'.webm')
    await video.delete()
  }
}finally{await browser.close()}
