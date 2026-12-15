// Restore just before Puffin departs, then let the live clock cross departure.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startEncounter} from '../planner.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {decodeBattle,encodeBattle,record} from '../single-check.js'
import {clock} from '../operations.js'
import {convoyEvent} from '../convoy.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core212/sailing'
await mkdir(out,{recursive:true})
const viewport={width:1152,height:720}
const seed=7,mode='ocean207-2',departure=1935
const s=startEncounter(seed,false,0,true,mode,'manual')
s.battle.wake.automatic=true
const inputs=[[0,mode,0,'manual']]
order(s,'speed',0)
record(inputs,s,'speed',0)
const advance=until=>{
  while(s.time<until&&!s.result){step(s);respond(s)}
  assert.equal(s.time,until)
}
const puffin=state=>{
  const g=state.battle.convoy
  const {x,y,speed,job}=g.members.find(v=>v.id==='G3')
  return {x,y,speed,job,history:g.history.G3.slice()}
}
advance(departure-1)
const fixture=encodeBattle(s,inputs)
assert.equal(JSON.parse(fixture)[0],103)
const before=puffin(s)
assert.equal(before.job,'At anchor')
assert.equal(before.speed,0)
advance(departure)
const event=convoyEvent(s.battle.convoy,departure)
assert.match(event,/Puffin/)

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),fixture,before,departure,event,errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.getItem('abyss.single.1')||localStorage.setItem('abyss.single.1',raw),fixture)
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  const key=async k=>{await p.keyboard.press(k);await tick(120)}
  const snap=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:70})
  const paused=()=>p.isVisible('[data-act=pause].active')
  async function click(selector){
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
    await tick(120)
  }
  async function resume(){
    await click('[data-act=continueBattle]')
    await p.waitForSelector('#map:visible')
    assert.ok(await paused())
    assert.equal(await p.inputValue('#speed'),'0')
    assert.match(await p.innerText('#helmMode'),/Manual/)
    return p.innerText('#clock')
  }
  async function inspect(name){
    await key('i')
    await click('[data-inspect=G3]')
    assert.equal(await p.getAttribute('[data-inspect=G3]','aria-pressed'),'true')
    const text=await p.innerText('#convoySheet')
    assert.match(await p.innerText('#memberReport'),/Puffin/)
    await snap(name)
    await key('Escape')
    return text
  }
  log.start=await resume()
  assert.equal(log.start,clock(departure-1)+' / 120:00')
  log.anchored=await inspect('anchored')
  assert.match(log.anchored,/At anchor/)
  assert.ok(log.anchored.includes('North berth · Crew until '+clock(departure)))
  assert.ok(log.anchored.includes('Southbound '+clock(departure)+' · Original 28:00'))
  await key('k')
  assert.ok(!(await p.innerText('#panel[open]')).includes(event))
  await key('Escape')
  // Let the tug accelerate beyond the northward current before comparing positions.
  for(let i=0;i<45;i++){
    if(await paused())await key('Space')
    await tick(1000)
  }
  if(!await paused())await key('Space')
  log.after=await p.innerText('#clock')
  await snap('chart')
  log.moving=await inspect('moving')
  assert.doesNotMatch(log.moving,/North berth · Crew until/)
  assert.ok(log.moving.includes('Southbound since '+clock(departure)))
  assert.ok(log.moving.includes(clock(departure)))
  await key('k')
  log.watch=await p.innerText('#panel[open]')
  await snap('watch')
  assert.equal(log.watch.split(event).length,2)
  await key('Escape')
  for(const action of ['menu','saveBattle','replaceBattle'])await click('[data-act='+action+']')
  await p.locator('#panel[open] h2').filter({hasText:'Battle saved'}).waitFor({timeout:10000})
  log.saved=await p.evaluate(()=>localStorage.getItem('abyss.single.1'))
  const restored=decodeBattle(log.saved).state
  assert.ok(restored.time>departure&&!restored.result)
  assert.equal(log.after,clock(restored.time)+' / 120:00')
  advance(restored.time)
  assert.equal(log.saved,encodeBattle(s,inputs))
  log.puffin=puffin(restored)
  assert.deepEqual(log.puffin,puffin(s))
  assert.equal(log.puffin.job,'Southbound')
  assert.ok(log.puffin.speed>0)
  assert.ok(log.puffin.y<before.y)
  log.travelMetres=Math.hypot(log.puffin.x-before.x,log.puffin.y-before.y)
  assert.ok(log.travelMetres>0)
  assert.equal(log.puffin.history.at(-1).time,departure)
  assert.equal(restored.log.filter(line=>line.includes(event)).length,1)
  await p.reload()
  log.reloaded=await resume()
  assert.equal(log.reloaded,log.after)
  log.restored=await inspect('restored')
  assert.equal(log.restored,log.moving)
  await key('k')
  assert.equal(await p.innerText('#panel[open]'),log.watch)
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
