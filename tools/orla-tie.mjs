// BUILD=/tmp/passage4.html OUT=/tmp/orla-old node tools/orla-tie.mjs --baseline
// OUT=/tmp/orla-new node tools/orla-tie.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {create,step,nextPatrol,order,rendezvous} from '../sim.js'
import {decodeDock,savePatrol,loadPatrol} from '../save.js'
import {clock} from '../operations.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/orla-tie'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
// Same Yard route as passage-debrief.mjs, stopped on the first credited second.
const dock=create(1746340732)
Object.assign(dock,{x:2500,y:-1000,time:1980,phase:'escape',hull:63.75,repairs:1,goal:{...rendezvous}})
step(dock)
assert.ok(decodeDock(JSON.stringify(dock)))
function firstCredit(wait){
  const s=nextPatrol(dock,'yard')
  order(s,'depth',20)
  order(s,'speed',0)
  while(!s.result&&s.time<wait)step(s)
  order(s,'heading',Math.atan2(s.goal.x-s.x,s.goal.y-s.y)*180/Math.PI)
  order(s,'speed',20)
  while(!s.result&&Math.hypot(s.x-s.goal.x,s.y-s.goal.y)>1100)step(s)
  order(s,'speed',10)
  while(!s.result&&!s.operation.seconds)step(s)
  assert.equal(s.operation.leg,0)
  assert.equal(s.operation.seconds,1)
  return s
}

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const wait of [246,247,248]){
    const s=firstCredit(wait),op=s.operation,by=op.gates[0].by
    const margin=by-s.time-(op.hold-op.seconds)
    assert.equal(margin,247-wait)
    const slots={'abyss.dock.1':JSON.stringify(dock)}
    const db={getItem:k=>slots[k]??null,setItem:(k,v)=>{slots[k]=v}}
    assert.ok(savePatrol(s,db))
    assert.deepEqual(loadPatrol(db).state.operation,op)
    const p=await browser.newPage({viewport:{width:1280,height:720},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:Object.entries(slots).map(([name,value])=>({name,value}))}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const before=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    for(const key in slots)assert.equal(before[key],slots[key])
    await p.locator('#home [data-act=resume]').press('Enter')
    await p.waitForSelector('#schedule:visible')
    await p.keyboard.press('Space')
    await p.waitForSelector('[data-act=pause].active')
    const run={wait,checkpoint:clock(s.time),arrival:clock(by),margin,...await p.evaluate(()=>{
      const el=document.querySelector('#schedule')
      return {clock:document.querySelector('#clock').innerText,text:el.innerText,late:el.classList.contains('late'),
        fits:el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight}
    })}
    report.runs.push(run)
    await p.screenshot({path:out+'/wait-'+wait+'.jpg',quality:90})
    assert.deepEqual(await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage))),before)
    run.storageUnchanged=true
    const [minutes,seconds]=run.clock.split(' / ')[0].split(':').map(Number)
    const elapsed=minutes*60+seconds
    assert.ok(elapsed>=s.time&&elapsed<by)
    const expected=margin<=0
    if(run.late!==expected||!run.text.endsWith(clock(by-elapsed))||
       (expected?!run.text.startsWith('Too late · Orla in '):!/Orla/.test(run.text)||run.text.includes('Too late')))
      report.losses.push(wait+' s wait: '+run.text+' (late='+run.late+')')
    console.log(run)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
