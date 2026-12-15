import {chromium} from 'playwright-core'
import assert from "node:assert/strict"
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const file=n=>fileURLToPath(new URL(n,import.meta.url))
const body=await readFile(file('../dist/Abyss.html'))
await mkdir(file("../docs/evidence/core57/"),{recursive:true})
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
await p.screenshot({path:file("../docs/evidence/core57/"+name+'.png')})
}
await click('ocean')
await key('Space')
await p.waitForSelector('#sea:visible')
await click('chart')
const time=async()=> (await p.innerText('#clock')).slice(0,5)
const paused=()=>p.isVisible('[data-act=pause].active')
async function next(){
  const before=await time()
  await click('nextEvent')
  for(let n=0;n<32&&!await paused();n++)await tick(1000)
  assert.ok(await paused(),'Next event did not pause')
  const after=await time()
  assert.ok(after>before,'Next event did not advance')
  return after
}
async function inspect(name,recovered=false){
  const before=await time()
  await key('i')
  const row=p.locator('#panel[open] #convoySheet [data-inspect=G2]')
  const rect=await row.boundingBox()
  assert.ok(rect,'Bergen absent')
  await p.mouse.click(rect.x+rect.width/2,rect.y+rect.height/2)
  await shot(name)
  assert.equal(await row.getAttribute('aria-pressed'),'true')
  for(const action of ['close','followCivilian']){
    const button=p.locator('#convoySheet [data-act='+action+']')
    assert.ok(await button.evaluate(el=>{
      const r=el.getBoundingClientRect()
      return r.bottom<=innerHeight&&r.top>=0&&el.contains(document.elementFromPoint(r.left+r.width/2,r.bottom-3))
    }),action+' clipped')
  }
  const history=await p.locator('#memberHistory').innerText()
  summary.steps.at(-1).history=history
  assert.match(history,/02:12/)
  assert.match(history,/Engine trouble/i)
  if(recovered){
    assert.match(history,/05:33/)
    assert.match(history,/Regrouping/i)
  }else assert.doesNotMatch(history,/05:33/)
  assert.equal(await time(),before)
  await key('Escape')
  assert.ok(await p.isHidden('#panel')&&await paused())
  return history
}
assert.equal(await next(),'02:12')
await shot('incident')
const first=await inspect('history')
await key('Escape')
await click('quit')
await click('leaveBattle')
await p.waitForSelector('#home [data-act=continueBattle]:visible')
await p.reload()
await click('continueBattle')
assert.ok(await paused()&&await p.isVisible('#map')&&await p.isHidden('#sea'))
assert.equal(await time(),'02:12')
assert.equal(await inspect('restored'),first,'Reload changed Bergen history')
summary.resumed=[]
for(let i=0;i<8&&(await time())<'05:33';i++)summary.resumed.push(await next())
assert.equal(await time(),'05:33')
const recovered=await inspect('recovery',true)
await click('menu')
await click('settings')
await p.selectOption('#scale','120')
await click('close')
await tick(50)
assert.ok(Math.abs(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize))-19.2)<.1)
assert.equal(await inspect('large',true),recovered)
await key('o')
assert.equal(await inspect('folded',true),recovered)
assert.deepEqual(summary.errors,[])
console.log('PASS',summary.sha256,summary.resumed)
}finally{
await b.close()
await writeFile(file('../docs/evidence/core57/history.json'),JSON.stringify(summary,null,2)+'\n')
}
