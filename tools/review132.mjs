// Replay both endings of the same Sealed watch, with one second left to play.
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {encodeBattle,decodeBattle} from '../single-check.js'
const old=process.env.BASELINE==='1',dir='docs/evidence/core132/'+(old?'old':'new')
await mkdir(dir,{recursive:true})
const body=await readFile(old?'../Abyss-0.131.0.html':'dist/Abyss.html')
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  for(const change of [false,true]){
    const s=startEncounter(512345115,false,0,true,'ocean112','auto'),inputs=[[0,'ocean112',0,'auto']]
    const issue=(key,v=null)=>{inputs.push([s.time,key,v]);order(s,key,v)}
    const run=t=>{while(!s.result&&s.time<t){step(s);respond(s)}assert.equal(s.time,t)}
    const sail=()=>{if(!s.battle.guided)issue('guide');issue('speed',16)}
    issue('divert');sail();run(60);issue('speed',0);run(180);sail();run(643)
    assert.equal(s.battle.transfer.time,643)
    if(change){issue('divert');sail()}
    run(change?1276:1319)
    const raw=encodeBattle(s,inputs)
    assert.deepEqual(decodeBattle(raw).state,s)
    const p=await browser.newPage({viewport:{width:1280,height:720}})
    const errors=[]
    p.on('pageerror',err=>errors.push(err.message))
    await p.addInitScript(data=>localStorage.setItem('abyss.single.1',data),raw)
    await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.goto('http://localhost/play')
    await p.locator('[data-act=continueBattle]').click()
    await p.locator('[data-act=nextEvent]:visible').click()
    await p.waitForSelector('#reviewTime')
    await p.evaluate(()=>document.fonts.ready)
    const line=p.locator('#reviewLog button').filter({hasText:'Pilot moved'}).first()
    await line.scrollIntoViewIfNeeded()
    const event=await line.innerText(),mission=await p.innerText('#reviewMission')
    const name=change?'switch':'stay'
    console.log(name,event,mission)
    await p.screenshot({path:dir+'/'+name+'.jpg',quality:87})
    const overflow=await p.locator('#reviewMission>div,#panel').evaluateAll(list=>list.filter(el=>el.scrollWidth>el.clientWidth+1).length)
    await writeFile(dir+'/'+name+'.json',JSON.stringify({raw,event,mission,errors,overflow,sha256:createHash('sha256').update(body).digest('hex')},null,2)+'\n')
    assert.deepEqual(errors,[])
    assert.equal(overflow,0)
    if(!old){
      assert.match(event,/North 210 → 12 s · Outer 12 → 210 s/)
      assert.match(mission,change?/North passage · 210 → 12 s/:/Outer reach · 12 → 210 s/)
      if(change)assert.match(event,/Pilot moved.*You chose North passage/s)
    }
    await p.close()
  }
}finally{await browser.close()}
