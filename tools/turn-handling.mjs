// BEFORE=1 BUILD=../Abyss-Shuttle.html OUT=/tmp/turn-before node tools/turn-handling.mjs
// OUT=/tmp/turn-after node tools/turn-handling.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {encodeBattle,record} from '../single-check.js'
import {clock} from '../operations.js'

const before=process.env.BEFORE==='1',out=process.env.OUT||'results/turn-handling'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const viewport={width:1440,height:900}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={before,viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
async function check(runup){
  const mode='ocean207-2',s=startEncounter(1987,false,0,true,mode,'manual')
  s.battle.wake.automatic=true
  const inputs=[[0,mode,0,'manual']]
  const issue=(key,value)=>{order(s,key,value);record(inputs,s,key,value)}
  issue('speed',16)
  const samples=[]
  report.runs.push({runup,samples})
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>report.errors.push(e.message))
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto(url)
  for(let t=-runup;t<=12;t++){
    if(t===0)issue('heading',126)
    if(t===10)issue('heading',36)
    if([3,10,11,12].includes(t)){
      const fixture=encodeBattle(s,inputs)
      await p.evaluate(raw=>localStorage.setItem('abyss.single.1',raw),fixture)
      await p.reload()
      await p.click('[data-act=continueBattle]')
      await p.waitForSelector('#map:visible')
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      const state=await p.evaluate(()=>{
        const q=selector=>document.querySelector(selector)
        // The helm rounds its numeric display, but the visible needle retains fractional turns.
        const transform=q('.gyro-actual').getAttribute('transform')
        return {clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
          orders:['heading','speed','depth'].map(id=>Number(q('#'+id).value)),
          heading:Number(transform.slice(7,-1)),display:q('#headingVal').innerText,speed:q('#speedVal').innerText}
      })
      const shot=(runup?'steady':'accelerating')+'-'+t+'.jpg'
      samples.push({t,fixture,shot,...state})
      console.log(runup,t,state)
      await p.screenshot({path:out+'/'+shot,quality:78})
      assert.equal(state.clock,clock(runup+t)+' / 120:00')
      assert.ok(state.paused)
      assert.deepEqual(state.orders,[t<10?126:36,16,38])
      assert.equal(parseInt(state.display,10),Math.round(state.heading))
      if(runup)assert.equal(state.speed,'16 kn')
    }
    if(t<12){step(s);respond(s)}
  }
  await p.context().close()
  const [early,reverse,one,two]=samples.map(s=>s.heading)
  assert.ok(36<early&&early<reverse&&reverse<126)
  if(before)assert.ok(reverse>one&&one>two)
  else if(runup)assert.ok(reverse<one&&one<two,'Expected continued right turn on both ticks after reversing at 16 kn')
}
try{
  // Start once immediately and once after reaching 16 kn from the initial 9 kn.
  await check(0)
  await check(14)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
