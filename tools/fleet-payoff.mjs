// #397 · Compare the first public offer with the actual next departure.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {record} from '../single-check.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/fleet-payoff',url='http://localhost/play'
const prior=process.argv.includes('--prior-board')
const baseline=process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=value=>createHash('sha256').update(value).digest('hex')
const read=async name=>(await readFile('docs/evidence/'+name+'.json','utf8')).trim()
const decode=raw=>loadCaptain({getItem:()=>raw})
await mkdir(out,{recursive:true})

// Submit while Heavy is underway. Only a surviving, available Kelda can be pursued.
function firstReturn(id){
  const s=startCareerPatrol('sweep'),inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.notEqual(order(s,key,value),false)
  }
  function wait(seconds){
    while(seconds-->0&&!s.result){step(s);if(!s.result)respond(s)}
  }
  for(let i=0;i<(id==='C04'?4:1);i++){issue('survey','Sonar');wait(12)}
  if(id){
    issue('select',id)
    issue('prepare','heavy')
    wait(24)
    issue('fire')
  }
  if(id!=='C05')issue('select','C05')
  issue('submitSighting','C05')
  assert.ok(s.battle.career.sighting)
  if(id){assert.ok(s.battle.pending);wait(100)}
  issue('guide')
  wait(2000)
  assert.equal(s.result,'win')
  const store={raw:null,getItem(){return this.raw},setItem(_,v){this.raw=v}}
  assert.ok(saveWar({version:2,seed:7,name:'Reid'},[],s,inputs,null,store).ok)
  assert.deepEqual(decode(store.raw).reports[0].sunk,id?[id]:[])
  return store.raw
}
const returns={petrel:firstReturn('C04'),kelda:firstReturn('C05'),current:firstReturn()}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--mute-audio']})
const report={baseline,sha256:hash(body),browser:browser.version(),runs:[],errors:[]}
async function play(width,height,scale,name,choice){
  const raw=returns[name]??await read('sighting/'+name)
  const eligible=name==='current'||name.endsWith('-port')||name==='petrel',terminal=name==='terminal'
  const label=[width,name,choice].join('-')
  const row={label,first:hash(raw)}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const packet=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const use=q=>width===1440?p.locator(q).press('Enter'):p.locator(q).click()
  const shot=stage=>p.screenshot({path:out+'/'+label+'-'+stage+'.jpg',quality:88})
  try{
    await p.goto(url)
    if(name==='current'&&choice==='wolf'){
      await use('#newCareer')
      await p.fill('#captainName','Reid')
      await use('#choosePatrol')
      row.firstBoard=await p.innerText('#panel')
      assert.equal(await p.innerText('#panelTitle'),'War orders')
      assert.match(await p.innerText('#sailWar'),/^Accept and sail$/i)
      assert.equal(await packet(),raw)
      await p.reload()
    }
    const entry=p.locator('#continueCareer')
    if(width===1440)await entry.focus()
    else await entry.hover()
    await p.waitForSelector('#continueCareer.preferred')
    row.hint=await p.innerText('#menuHint')
    await use('#continueCareer')
    await p.waitForSelector(terminal?'#newCampaignWar':'#nextWar')
    row.port=await p.innerText('#panel')
    await shot('port')
    console.log(label,row.hint)
    for(const text of [row.hint,row.port])assert.equal(text.includes('3-minute Fleet track starting at departure'),eligible&&!baseline,text)
    assert.equal(row.port.includes('sighting accepted'),name!=='notebook')
    assert.ok(row.port.includes((name==='petrel'?'3,200':name==='kelda'?'8,400':'0')+' t confirmed'))
    assert.equal(await packet(),raw)
    row.fit=await p.locator('#panel').evaluate(el=>el.scrollHeight<=el.clientHeight+1&&
      [...el.querySelectorAll('button')].every(b=>{
        const r=b.getBoundingClientRect()
        return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      }))
    assert.ok(row.fit,label)
    if(terminal){
      assert.equal(await p.locator('#nextWar').count(),0)
      return
    }
    await use('#nextWar')
    row.offers=await p.locator('[data-war]').evaluateAll(es=>es.map(e=>e.dataset.war))
    assert.equal(row.offers.includes('pursuit'),eligible)
    assert.equal(row.offers.includes('raider'),name==='notebook')
    assert.equal(await p.getAttribute('[data-war][aria-pressed=true]','data-war'),name==='petrel'?'pursuit':'wolf')
    const select=async()=>{
      await use('[data-war='+choice+']')
      assert.equal(await p.getAttribute('[aria-pressed=true][data-war]','data-war'),choice)
      assert.equal(await packet(),raw)
    }
    await select()
    row.board=await p.innerText('#panel')
    row.back=await p.locator('#warBack').boundingBox()
    await shot('board')
    if(!baseline){
      assert.equal(await p.innerText('#panelTitle'),prior?'Orders preview':'Patrol 2 of 2')
      assert.equal((await p.innerText('#sailWar')).toLowerCase(),prior?'accept and sail':'lock final assignment and sail')
      assert.equal(await p.innerText('#warBack'),'Back')
      assert.doesNotMatch(row.board,/Sailing skips to departure/)
      if(eligible)assert.match(row.board,/Sighted 18 Jun 06:00:12 UTC/i)
      row.boardFits=await p.locator('#panel').evaluate(el=>el.scrollHeight<=el.clientHeight&&el.scrollWidth<=el.clientWidth&&
        [...el.querySelectorAll('button')].every(b=>{
          const r=b.getBoundingClientRect()
          return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
            b.scrollHeight<=b.clientHeight+1&&b.scrollWidth<=b.clientWidth+1&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }))
      assert.ok(row.boardFits,label)
      await use('#warBack')
      assert.equal(await p.innerText('#panel'),row.port)
      assert.equal(await p.evaluate(()=>document.activeElement.id),'nextWar')
      assert.equal(await packet(),raw)
      await use('#nextWar')
      assert.equal(await p.getAttribute('[data-war][aria-pressed=true]','data-war'),row.offers[0])
      await select()
      assert.equal(await p.innerText('#panel'),row.board)
    }
    if(choice==='pursuit')assert.match(await p.innerText('#warBrief'),/expires three minutes/)
    assert.equal(await packet(),raw)
    await use('#sailWar')
    await p.waitForSelector('#clock:visible')
    const saved=await packet(),next=decode(saved)
    row.next=hash(saved)
    assert.deepEqual(next.reports,decode(raw).reports)
    const {battle:b,time}=next.replay.state
    assert.equal(time,0)
    assert.equal(b.career.mission,choice)
    row.track=b.reportUntil?.C05??null
    assert.equal(row.track,choice==='pursuit'?180:null)
    assert.equal(!!b.seen164.C05,choice==='pursuit')
    await p.reload()
    await use('#continueCareer')
    await p.waitForSelector('#clock:visible')
    assert.equal(await packet(),saved)
    assert.equal(await p.innerText('#clock'),'00:00')
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]]){
    if(process.argv.includes('--mixed')){
      // Free patrol alongside real assignments still commits the final choice.
      await play(...size,'current','sweep')
      continue
    }
    if(!baseline)for(const choice of ['wolf','pursuit','sweep'])await play(...size,'current',choice)
    for(const [name,choice] of [['sweep-port','pursuit'],['sweep-port','wolf'],['raider-port','pursuit'],['notebook','raider'],['kelda','sweep'],['petrel','pursuit'],['terminal','end']])
      await play(...size,name,choice)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
