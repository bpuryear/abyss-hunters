// From the repository root, run npm run offline then node tools/captains4.mjs.
// The four runs differ only in the departure priority and berth closure.
// Keep the controlled draws active on replay. They are not journal inputs.
import {registerHooks} from 'node:module'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'

const out=process.env.OUT||'results/captains4'
mkdirSync(out,{recursive:true})
const load=path=>import(pathToFileURL(resolve(path)))
const planner=pathToFileURL(resolve('planner.js')).href
const hook=registerHooks({load(url,context,next){
  const source=next(url,context)
  if(url!==planner)return source
  const original=String(source.source)
  const priority="Math.imul(seed,0x27d4eb2d)<0?'company':'schedule'"
  const closure='berthHold:portClosure(seed)'
  assert.ok(original.includes(priority)&&original.includes(closure),'Check planner departure draws')
  return {...source,source:original
    .replace(priority,'globalThis.captainsTrial?.priority??('+priority+')')
    .replace(closure,'berthHold:globalThis.captainsTrial?.closed??portClosure(seed)')}
}})
const {startEncounter}=await load('planner.js')
const {order,step}=await load('sim.js')
const {respond}=await load('combat-watch.js')
const {encodeBattle,decodeBattle}=await load('single-check.js')
const {moveConvoy}=await load('convoy.js')
const {scheduledTraffic}=await load('bluewater.js')
hook.deregister()

const waits=s=>[s.battle.traffic.main.hold,s.battle.traffic.alternate.hold]
const frame=g=>[g.splitAt,g.waitAt,g.arrivedAt,...g.members.map(v=>[v.x,v.y,v.heading,v.speed,v.job])]
const cases=[['A','company',true],['B','schedule',true],['C','schedule',false],['D','company',false]]
const stats=[],captures=[]
function trial(mode,ref,[label,priority,closed]){
  globalThis.captainsTrial=label==='A'?undefined:{priority,closed}
  const moving=startEncounter(5,false,0,true,mode,'manual')
  moving.battle.wake.automatic=true
  const equivalent=structuredClone(ref)
  Object.assign(equivalent.battle.convoy,{priority,berthHold:closed})
  assert.deepEqual(moving,equivalent)
  const idle=structuredClone(moving)
  const absent=structuredClone(moving.battle.convoy)
  const traffic=structuredClone(moving.battle.traffic)
  order(idle,'speed',0)
  const inputs=[[0,mode,0,'manual']],stationary=[...inputs,[0,'speed',0]]
  let copies=[]
  const frames=[]
  for(let t=1;t<=800;t++){
    moveConvoy(absent,t,scheduledTraffic(traffic,t))
    for(const s of [moving,idle,...copies]){
      step(s)
      respond(s)
      assert.equal(s.time,t)
      assert.ok(!s.result)
      assert.deepEqual(frame(s.battle.convoy),frame(absent))
      assert.deepEqual(waits(s),waits(moving))
    }
    if(t===90)copies=[idle,moving].map((s,k)=>{
      const raw=encodeBattle(s,k?inputs:stationary)
      const restored=decodeBattle(raw)
      assert.deepEqual(restored.state,s)
      assert.equal(encodeBattle(restored.state,restored.inputs),raw)
      return restored.state
    })
    if(t===60||t===180)assert.equal(absent.members[1].job==='Port hold',closed)
    if(t===181)assert.ok(absent.members[1].job!=='Port hold'&&absent.members[1].speed>0)
    frames.push(frame(absent))
    if(mode==='ocean207-2'&&[170,700].includes(t))
      captures.push({label,priority,closed,t,raw:encodeBattle(idle,stationary)})
  }
  assert.deepEqual(copies,[idle,moving])
  assert.deepEqual(idle.battle.convoy,moving.battle.convoy)
  const range=s=>Math.round(Math.hypot(s.x-ref.x,s.y-ref.y))
  assert.ok(range(moving)>range(idle)+1000)
  assert.equal(absent.arrivedAt,label==='A'?664:574)
  assert.deepEqual(waits(moving),label==='B'?[12,210]:[210,12])
  stats.push({mode,label,priority,closed,split:absent.splitAt,wait:absent.waitAt,arrival:absent.arrivedAt,
    initial:waits(ref),final:waits(moving),idleM:range(idle),movingM:range(moving)})
  return frames
}

for(const region of [1,2]){
  const mode='ocean207-'+region
  delete globalThis.captainsTrial
  const ref=startEncounter(5,false,0,true,mode,'manual')
  ref.battle.wake.automatic=true
  assert.equal(ref.battle.convoy.service,0)
  const [a,b,c,d]=cases.map(row=>trial(mode,ref,row))
  assert.deepEqual(a.slice(0,119),b.slice(0,119))
  assert.notDeepEqual(a[119],b[119])
  assert.deepEqual(c,d)
  assert.deepEqual(a.slice(0,59),c.slice(0,59))
}
delete globalThis.captainsTrial

// Keep UI code untouched. Guard both in-memory substitutions against build changes.
const body=readFileSync('dist/Abyss.html','utf8')
function controlledPage({label,priority,closed}){
  if(label==='A')return body
  const draw=/\.convoy\.priority=Math.imul\(\w+,668265261\)<0\?"company":"schedule"/g
  const berth=/berthHold:\w+\(\w+\)/g
  for(const pattern of [draw,berth])assert.equal(body.match(pattern)?.length,1,'Check offline departure draws')
  return body.replace(draw,'.convoy.priority='+JSON.stringify(priority)).replace(berth,'berthHold:'+closed)
}
const key=['Matched departures, seed 5. Same regional route in both maps. Controlled priority and closure only at initialization. Reload at 90 s under same experimental conditions. Compared every second through 800 s with absent scheduled-traffic simulation, idle (zero speed order, drift) and moving. Same conditions required on replay because journal stores seed, not interventions. A is native stock seed 5. B–D are experimental. UI samples from Norwegian Sea idle runs.','SHA256 stock HTML '+createHash('sha256').update(body).digest('hex'),...stats.map(row=>JSON.stringify(row))]
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const output=['Compare A with B, then C with D. Each pair starts under the same conditions. What happened to Bergen? What, if anything, did Fjord choose to do? Which waits apply now and what could change them? Would you reconsider your plan, and why? Note anything you cannot tell.\n']
async function show({label,priority,closed,t,raw}){
  const p=await browser.newPage({viewport:{width:1440,height:900}})
  try{
    p.setDefaultTimeout(30000)
    const url='http://localhost/play'
    const html=controlledPage({label,priority,closed})
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body:html,contentType:'text/html'}):r.abort())
    await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),raw)
    await p.goto(url)
    await p.click('[data-act=continueBattle]')
    await p.waitForSelector('#map:visible')
    await p.keyboard.press('i')
    await p.click('[data-inspect=G1]')
    const stamp=await p.innerText('#convoySheet .stamp')
    const rows=await p.locator('#convoySheet [data-inspect]').allInnerTexts()
    const report=await p.innerText('#memberReport')
    if(t===700&&closed)assert.ok(report.includes(label==='A'?'stayed with Bergen':'Exit waits swapped'),report)
    if(!closed)assert.ok(report.includes('With convoy'),report)
    return [label+' · '+stamp,rows.map(r=>r.replaceAll('\n',' · ')).join('   /   '),report,''].join('\n')
  }finally{await p.close()}
}
try{
  for(let i=0;i<captures.length;i+=2)output.push(...await Promise.all(captures.slice(i,i+2).map(show)))
  writeFileSync(out+'/reports.txt',output.join('\n'))
  writeFileSync(out+'/key.txt',key.join('\n')+'\n')
}finally{await browser.close()}
