import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {decodeBattle,encodeBattle} from '../single-check.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core201/returns'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1152,height:720}
const log={viewport,runs:[],sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[]}

const advance=(s,time)=>{
  while(s.time<time&&!s.result){step(s);respond(s)}
  assert.equal(s.time,time)
}
const holds=b=>[b.traffic.main.hold,b.traffic.alternate.hold]
async function check(seed,file,arrival){
  const mode='ocean199-2'
  const s=startEncounter(seed,false,0,true,mode,'manual')
  s.battle.wake.automatic=true
  advance(s,160)
  const raw=encodeBattle(s,[[0,mode,0,'manual']])
  const {state}=decodeBattle(raw)
  const b=state.battle
  const run={seed,file,raw,current:holds(b)}
  log.runs.push(run)
  assert.deepEqual(run.current,[210,12])
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),raw)
  await p.goto('http://localhost/play')
  await p.click('[data-act=continueBattle]',{timeout:8000})
  await p.waitForSelector('#map:visible')
  assert.ok(await p.isVisible('[data-act=pause].active'))
  await p.keyboard.press('i')
  await p.waitForSelector('#panel[open]',{timeout:5000})
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  run.sheet=await p.innerText('#panel')
  await p.screenshot({path:out+'/'+file+'.jpg',quality:67})
  if(seed===28)assert.match(run.sheet,/17:00 · With convoy/)
  else assert.match(run.sheet,/East 210 s · West 12 s/)
  assert.doesNotMatch(run.sheet,/company priority|schedule priority/i)
  await p.keyboard.press('Escape')
  assert.ok(await p.isVisible('[data-act=pause].active'))
  assert.match(await p.innerText('#clock'),/^02:40/)
  await p.close()
  advance(state,arrival-1)
  assert.equal(b.convoy.arrivedAt,undefined)
  assert.deepEqual(holds(b),run.current)
  advance(state,arrival)
  run.arrival=b.convoy.arrivedAt
  run.transfer=b.transfer?.time??null
  run.after=holds(b)
  run.log=state.log.filter(x=>x.includes('Fjord'))
  assert.equal(run.arrival,arrival)
  assert.equal(run.transfer,seed===7?arrival:null)
  assert.deepEqual(run.after,seed===7?[12,210]:run.current)
}
try{
  await check(7,'A',559)
  await check(5,'B',664)
  await check(28,'C',779)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
