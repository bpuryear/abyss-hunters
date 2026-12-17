// BUILD=/tmp/return-old.html OUT=/tmp/operation-before node tools/operation-report.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {tourOver,displacement} from '../war-patrol.js'
import {order,step} from '../sim.js'
import {record} from '../single-check.js'
import {respond} from '../combat-watch.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/operation-report'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=value=>createHash('sha256').update(value).digest('hex')
const url='http://localhost/play'
const decode=raw=>loadCaptain({getItem:()=>raw})

// Leave one second of the final hold for Chromium to finish and save.
function checkpoint(quiet){
  const career={version:2,name:'Clarke',seed:7}
  let raw=null
  const storage={getItem:()=>raw,setItem:(_,value)=>raw=value}
  function sail(mission,prior){
    const s=startCareerPatrol(mission,!!prior,career.seed,false,false,false,false,
      prior?.reports[0].sunk||[],!!prior?.reports[0].heavySpent)
    const inputs=[[0,'ocean207-2',0,'manual']]
    function issue(key,value=null){
      record(inputs,s,key,value)
      if(key==='select')s.battle.selected=value
      else order(s,key,value)
    }
    function wait(seconds){
      while(seconds--&&!s.result){step(s);if(!s.result)respond(s)}
    }
    if(quiet){
      if(prior)issue('selectExit')
    }else{
      const id=prior?'C05':'C04'
      for(let i=0;i<4&&!s.battle.seen164[id];i++){
        issue('survey','Sonar')
        wait(12)
      }
      issue('select',id)
      for(const kind of prior?['single','single']:['heavy']){
        issue('prepare',kind)
        wait(kind==='heavy'?24:4)
        issue('fire')
        wait(36)
      }
    }
    issue('guide')
    while(!s.result&&s.time<2500&&s.battle.plan.seconds!==s.goal.hold-1)wait(1)
    assert.equal(s.battle.plan.seconds,s.goal.hold-1)
    if(!prior)wait(1)
    assert.ok(saveWar(career,prior?.journal||[],s,inputs,raw,storage).ok)
    return decode(raw)
  }
  const first=sail(quiet?'sweep':'wolf')
  assert.equal(first.reports.length,1)
  const second=sail(quiet?'sweep':'raider',first)
  assert.equal(second.replay.state.goal.name,quiet?'West exit':'East exit')
  return raw
}

const cases={victory:checkpoint(false),quiet:checkpoint(true)}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const result={browser:browser.version(),sha256:hash(body),baseline,runs:[],errors:[]}
async function run(width,height,scale,name,raw){
  const quiet=name==='quiet'
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:raw}]}
  ]}})
  p.on('pageerror',e=>result.errors.push(e.message))
  p.setDefaultTimeout(15000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const read=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+name+'-'+stage+'.jpg',quality:90})
  const panel=p.locator('#panel')
  const enter=selector=>p.locator(selector+':visible').press('Enter')
  const row={width,height,scale,name,checkpoint:hash(raw)}
  result.runs.push(row)
  await p.goto(url)
  await enter('#continueCareer')
  await enter('[data-act=pause]')
  await panel.locator('[data-act=home]').waitFor()
  const saved=await read()
  const slot=decode(saved)
  assert.equal(slot.replay,null)
  assert.equal(slot.reports.length,2)
  assert.ok(tourOver(slot.reports))
  assert.deepEqual(slot.reports.map(r=>r.exit),['East exit',quiet?'West exit':'East exit'])
  assert.deepEqual(slot.reports.flatMap(r=>r.sunk),quiet?[]:['C04','C05'])
  const tonnes=displacement(slot.reports.flatMap(r=>r.sunk))
  assert.equal(tonnes,quiet?0:11600)
  Object.assign(row,{saved:hash(saved),reports:slot.reports,tonnes,text:await panel.innerText()})
  const fields=quiet?['No confirmed sinking.','Returned via West exit','0 t confirmed']:
    ['Petrel','Kelda','11,600 t confirmed']
  for(const field of ['Operation report','Clarke','HMS Sable',...fields]){
    assert.ok(row.text.toLowerCase().includes(field.toLowerCase()),row.text)
  }
  assert.equal(await p.isVisible('#nextWar'),false)
  row.actions=await panel.locator('button:visible').evaluateAll(buttons=>buttons.map(b=>{
    const r=b.getBoundingClientRect()
    return {label:b.innerText,focused:b===document.activeElement,reachable:b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
  }))
  await shot('report')
  if(!baseline)assert.ok(row.actions.every(b=>b.reachable))
  await p.reload()
  await enter('#continueCareer')
  await panel.locator('[data-act=home]').waitFor()
  assert.equal(await panel.innerText(),row.text)
  assert.equal(await read(),saved)
  row.reloadIdentical=true
  await shot('reload')
  if(baseline){
    await enter('#panel [data-act=home]')
    await enter('#newCareer')
  }else await enter('#newCampaignWar')
  await p.fill('#captainName','Reid')
  assert.equal(await read(),saved)
  await shot('setup')
  await enter('#choosePatrol')
  await enter('#sailWar')
  await enter('#keepCareer')
  assert.equal(await read(),saved)
  await enter('#sailWar')
  await p.waitForSelector('#replaceCareer')
  assert.equal(await read(),saved)
  row.beforeCommit=hash(await read())
  await enter('#replaceCareer')
  await p.waitForSelector('#map:visible')
  const replacement=decode(await read())
  assert.equal(replacement.career.name,'Reid')
  assert.equal(replacement.reports.length,0)
  assert.equal(replacement.journal.length,1)
  row.replacedBy=replacement.career.name
  console.log(width,name,row.saved,row.actions)
  await p.close()
}
try{
  for(const [name,raw] of Object.entries(cases)){
    await run(1440,900,120,name,raw)
    await run(1920,1080,100,name,raw)
  }
  assert.deepEqual(result.errors,[])
  result.passed=true
}finally{
  await writeFile(out+'/results.json',JSON.stringify(result,null,2)+'\n')
  await browser.close()
}
