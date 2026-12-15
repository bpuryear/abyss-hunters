import {chromium} from 'playwright-core'
import assert from "node:assert/strict"
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const file=n=>fileURLToPath(new URL(n,import.meta.url))
const body=await readFile(file('../dist/Abyss.html'))
const out=resolve(process.env.OUT||'results/core58')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
const p=await b.newPage({viewport:{width:1280,height:720}})
p.setDefaultTimeout(30000)
p.on('pageerror',e=>summary.errors.push(e.message))
await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
const now=new Date('2026-01-01')
await p.clock.install({time:now})
await p.goto('http://localhost/play')
await p.evaluate(()=>document.fonts.ready.then(()=>true))
await p.clock.pauseAt(new Date(+now+60000))
const tick=ms=>p.clock.fastForward(ms)
const key=k=>p.keyboard.press(k)
const click=async act=>{
const el=p.locator('[data-act="'+act+'"]:visible').last()
await el.evaluate(e=>e.scrollIntoView({block:'nearest'}))
const r=await el.boundingBox()
if(!r)throw Error('Hidden '+act)
await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
}
const shot=async name=>{
await p.mouse.move(1,1)
await tick(40)
const ui=await p.evaluate(()=>({clock:document.querySelector('#clock').innerText,visibleButtons:[...document.querySelectorAll('button')].filter(x=>x.getClientRects().length&&!x.closest('[hidden]')&&(!document.querySelector('dialog[open]')||x.closest('dialog'))).map(x=>x.innerText||x.title)}))
summary.steps.push({name,...ui})
console.log(name,ui.clock,ui.visibleButtons.length)
await p.screenshot({path:resolve(out,name+'.png')})
}
summary.seed=process.env.SEED||'145'
await click('planner')
const variant=p.locator('#planner [data-size=crossing]')
await variant.evaluate(el=>el.scrollIntoView({block:'nearest'}))
const rect=await variant.boundingBox()
assert.ok(rect,'Missing crossing variant')
await p.mouse.click(rect.x+rect.width/2,rect.y+rect.height/2)
if(summary.seed==='145')await p.locator('[data-preset="145"]').click()
else await p.fill('#encounterNumber',summary.seed)
await p.locator('[data-route=outer]').click()
await shot('plan')
assert.equal(await variant.getAttribute('aria-pressed'),'true')
await click('launchPlan')
await key('Space')
await p.waitForSelector('#sea:visible')
await click('chart')
const paused=()=>p.isVisible('[data-act=pause].active')
const time=async()=> (await p.innerText('#clock')).slice(0,5)
async function chart(name){
  await shot(name)
  assert.ok(await paused()&&await p.isVisible('#map')&&await p.isHidden('#sea'))
  const data=await p.evaluate(()=>({
    lane:document.querySelector('#alternateLane').innerText,
    helm:document.querySelector('#helm').innerText,
    clock:document.querySelector('#clock').innerText
  }))
  summary.steps.at(-1).chart=data
  assert.match(data.lane,/Convoy|Circle clear|Clear now|Tern/i)
  return data
}
async function inspect(name){
  const before=await time()
  await key('i')
  const sheet=p.locator('#panel[open] #convoySheet')
  assert.ok(await sheet.isVisible())
  await shot(name)
  const members=await sheet.locator('[data-inspect]').allInnerTexts()
  summary.steps.at(-1).members=members
  assert.equal(members.length,3)
  assert.match(members.join(' '),/Bergen/i)
  await key('Escape')
  assert.ok(await paused()&&await p.isHidden('#panel'))
  assert.equal(await time(),before)
  return members
}
await chart('opening')
await inspect('members')
const start=await time()
await click('nextEvent')
for(let i=0;i<45&&!await paused();i++)await tick(1000)
assert.ok(await time()>start,'Next event stalled')
const saved=await chart('event')
const members=await inspect('incident')
await key('Escape')
await click('quit')
await click('leaveBattle')
await p.waitForSelector('#home [data-act=continueBattle]:visible')
await p.reload()
await click('continueBattle')
assert.deepEqual(await chart('restored'),saved,'Reload changed crossing chart')
assert.deepEqual(await inspect('restored-members'),members,'Reload changed roster')
if(summary.seed==='145'){
  for(const [name,expected] of [['closed','15:42'],['clear','16:07']]){
    for(let i=0;await time()<expected&&i<25;i++){
      await click('nextEvent')
      for(let n=0;n<100&&!await paused();n++)await tick(1000)
      console.log(name,await time())
    }
    const frame=await chart(name)
    assert.equal(await time(),expected)
    assert.match(frame.lane,name==='closed'?/Bergen in circle/i:/Clear now · Bergen moving away/i)
    assert.match(frame.lane,/Inside · Hold locked/i)
    if(name==='closed'){
      await click('waypoint')
      const r=await p.locator('#map').boundingBox()
      await p.mouse.click(r.x+.45*r.width,r.y+.53*r.height)
      await shot('preview')
      const note=await p.innerText('#detourPreview')
      assert.match(note,/Closed now · Convoy · Bergen/)
      assert.match(note,/Excludes convoy delays/)
      assert.match(note,/No entry by 22:00/)
      await key('Escape')
    }
  }
}
assert.deepEqual(summary.errors,[])
console.log('PASS',summary.sha256,summary.seed,saved.clock,saved.lane)
}finally{
await b.close()
await writeFile(resolve(out,'crossing.json'),JSON.stringify(summary,null,2)+'\n')
}
