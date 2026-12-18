// #397 #22. A tube finishes preparation on the same tick as a warning.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {captainKey,saveWar} from '../captain-save.js'
import {record} from '../single-check.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/threat-tones',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const sonar=process.argv.includes('--sonar')
const control=process.argv.includes('--control')
const hash=x=>createHash('sha256').update(x).digest('hex')
const report={sha256:hash(body),control,runs:[],errors:[],passed:false}
await mkdir(out,{recursive:true})
function checkpoint(ready,event){
  const s=startCareerPatrol('wolf',false,7),inputs=[[0,'ocean207-2',0,'manual']]
  const advance=t=>{while(s.time<t){step(s);respond(s)}}
  function issue(key,value=null){
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value))
    record(inputs,s,key,value)
  }
  for(let t=0;t<48;t+=12){issue('survey','Sonar');advance(t+12)}
  issue('select','C04')
  issue('prepare','single')
  advance(52)
  issue('fire')
  if(event==='possible')advance(87)
  else if(event==='ended'){
    advance(88)
    issue('prepare','single')
    advance(92)
    issue('fire')
    advance(127)
  }else{
    advance(126)
    if(ready)issue('prepare','single')
    advance(129)
    assert.equal(s.battle.incoming.phase,'possible')
  }
  let raw=null
  assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,null,{getItem:()=>raw,setItem:(_,v)=>{raw=v}}).ok)
  if(event){
    advance(s.time+1)
    assert.equal(s.battle.incoming.phase,event)
    assert.equal(s.battle.cue,'impact')
    return raw
  }
  advance(130)
  assert.equal(s.battle.incoming.phase,'confirmed')
  assert.equal(s.battle.cue,ready?'tubeReady':'incoming')
  return raw
}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--mute-audio']})
try{
  const cases=sonar?['possible','ended'].flatMap(event=>[[false,true,event],[false,false,event]]):[[true,true],[true,false],[false,true]]
  for(const large of sonar?[false,true]:[false])for(const [ready,captions,event] of cases){
    const raw=checkpoint(ready,event),name=(large?'1920-':'')+(event||(ready?'ready':'idle'))+(captions?'-on':'-off')
    const p=await browser.newPage({offline:true,viewport:large?{width:1920,height:1080}:{width:1440,height:900},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale:large?150:120,muted:true,captions})},{name:captainKey,value:raw}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    // Observe the real Web Audio scheduling calls without changing the mix.
    await p.addInitScript(()=>{
      window.notes=[]
      const set=AudioParam.prototype.setValueAtTime
      AudioParam.prototype.setValueAtTime=function(value,time){
        if([308,246,365,480,732,612,86,117,92].includes(value))window.notes.push(value)
        return set.call(this,value,time)
      }
    })
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await p.locator('#continueCareer').press('Enter')
    const caption=()=>p.textContent('#crewCaption')
    assert.equal(await caption(),'')
    if(event!=='possible')assert.match(await p.innerText('#crewCall'),/Possible torpedo/)
    await p.locator('[data-act=pause]:visible').press('Enter')
    await p.evaluate(()=>{window.notes=[]})
    await p.clock.fastForward(1000)
    const row={name,fixture:hash(raw),clock:await p.innerText('#clock'),notes:await p.evaluate(()=>window.notes),caption:await caption()}
    report.runs.push(row)
    await p.screenshot({path:out+'/'+name+'.jpg',quality:90})
    if(sonar){
      if(captions&&!control)assert.ok(await p.locator('#crewCaption').evaluate(el=>{
        const r=el.getBoundingClientRect()
        return r.height>0&&r.bottom<=innerHeight&&el.scrollWidth<=el.clientWidth+1&&
          ['helm','ownSystems','contactToggle','ownWeapons'].every(id=>{
            const b=document.getElementById(id).getBoundingClientRect()
            return r.right<=b.left||r.left>=b.right||r.bottom<=b.top||r.top>=b.bottom
          })
      }))
      const possible=event==='possible'
      assert.equal(row.clock,possible?'01:28':'02:08')
      assert.equal(row.caption,captions&&!control?'Crew · '+(possible?'Possible incoming torpedo':'Incoming warning ended'):'')
      assert.deepEqual(row.notes.filter(n=>[732,612,365,480].includes(n)),control?[]:possible?[732,732]:[612])
      assert.deepEqual(row.notes.filter(n=>[86,117,92].includes(n)),[86,117,92])
      assert.match(await p.innerText('#crewCall'),possible?/Possible torpedo/:/Warning ended/)
    }else{
      assert.equal(row.clock,'02:10')
      assert.equal(row.caption,captions&&!control?'Crew · Incoming torpedo confirmed':'')
      assert.deepEqual(row.notes.filter(n=>n===308||n===246),ready?[308,246]:[])
      assert.deepEqual(row.notes.filter(n=>n===365||n===480),control&&ready?[]:[365,365,480])
    }
    await p.locator('[data-act=pause]:visible').press('Enter')
    await p.clock.fastForward(3100)
    assert.equal(await caption(),'')
    assert.equal(await p.innerText('#clock'),row.clock)
    assert.equal(await p.isVisible('[data-act=evade]'),!sonar)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
