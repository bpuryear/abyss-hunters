// BUILD=/tmp/campaign-before.html OUT=/tmp/conflict-old node tools/campaign-conflict.mjs --baseline
// OUT=results/campaign-conflict node tools/campaign-conflict.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {newFront,advance} from '../front.js'
import {newTheatre,nextDay} from '../breakwater.js'
import {create,sortie,step} from '../sim.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/campaign-conflict'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Launch the first patrol. While paused, use a second tab to refit. Finish the patrol, then reload the board by keyboard.',
  runs:[],losses:[],errors:[]}

// The first patrol on each board ends at 04:03 without orders. Derive the
// rejected report independently and leave a Glass Tide save in the manual slot.
function fixture(line){
  const board=line?newFront(1987):newTheatre(1987),s=sortie(board,0)
  const slots={'abyss.line.1':JSON.stringify(newFront(1987)),'abyss.breakwater.1':JSON.stringify(newTheatre(1987)),
    'abyss.1':JSON.stringify(create())}
  while(!s.result&&s.time<243)step(s)
  assert.equal(s.result,'loss')
  assert.equal(s.time,243)
  const b=s.battle
  const rejected=line?advance(board,b.index,{win:false,hull:s.hull,ammo:b.ammo,repairs:s.repairs,systems:b.own}):nextDay(board,s)
  const refitted=line?advance(board,null,null,true):nextDay(board,null)
  assert.notEqual(rejected.report,refitted.report)
  return {slots,reason:s.reason,rejected:rejected.report,refitted}
}

async function check(line){
  const {slots,reason,rejected,refitted}=fixture(line)
  const screen=line?'northLine':'breakwater',key=line?'abyss.line.1':'abyss.breakwater.1'
  const action=line?'returnLine':'theatre'
  const run={screen,reason,rejected,expected:refitted.report}
  report.runs.push(run)
  const context=await browser.newContext({viewport:{width:1280,height:720},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:Object.entries(slots).map(([name,value])=>({name,value}))}
  ]}})
  context.on('page',page=>page.on('pageerror',e=>report.errors.push(e.message)))
  await context.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const p=await context.newPage(),other=await context.newPage()
  await Promise.all([p.goto(url),other.goto(url)])
  const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('abyss.'))))
  const press=(page,id)=>page.locator('[data-act='+id+']:visible').press('Enter')
  const panel=p.locator('#panel[open]')
  const expect=(ok,msg)=>{if(!ok)report.losses.push(screen+' '+msg)}
  async function capture(stage){
    const snap=run[stage]=await panel.evaluate(el=>{
      const f=document.activeElement,r=f.getBoundingClientRect()
      return {screen:el.dataset.screen,title:el.querySelector('h2').innerText,text:el.innerText,
        warning:el.querySelector('#resultWarning')?.innerText,confirmed:el.querySelector('#confirmed')?.innerText,
        focus:f.dataset.act||f.id,ring:f.matches(':focus-visible'),hit:f.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
    })
    await p.screenshot({path:out+'/'+screen+'-'+stage+'.jpg',quality:90})
    return snap
  }
  for(const page of [other,p]){
    await page.locator('#campaignMenu').press('Enter')
    await press(page,line?'campaign':'theatre')
  }
  await p.locator('[data-pick="0"]').press('Enter')
  await p.locator(line?'[data-sector="0"]':'[data-job="0"]').press('Enter')
  await p.waitForSelector('#game:visible')
  await p.keyboard.press('Space')
  await p.waitForSelector('[data-act=pause].active')
  assert.ok(!await panel.isVisible())
  run.paused=await p.innerText('#clock')
  assert.deepEqual(await storage(),slots)
  await press(other,line?'cover':'refitTheatre')
  const saved=await storage()
  assert.deepEqual(JSON.parse(saved[key]),refitted)
  assert.deepEqual(saved,{...slots,[key]:saved[key],...(line?{'abyss.line.1.backup':slots[key]}:{})})
  assert.equal(await p.innerText('#clock'),run.paused)
  await p.keyboard.press('Space')
  for(let i=0;i<5;i++)await p.keyboard.press('t')
  const reload=panel.locator('[data-act='+action+']')
  await reload.waitFor()
  const result=await capture('result')
  assert.ok(result.text.includes(reason))
  assert.match(result.text,/04:03/)
  assert.match(result.text,/changed in another tab|another tab changed/i)
  assert.match(result.text,/not saved/i)
  assert.equal(await reload.innerText(),'Reload board')
  assert.deepEqual(await storage(),saved)
  expect(result.screen==='campaignResult','missing campaign result screen')
  expect(result.focus==='panelTitle'&&result.ring&&result.hit,'missing visible heading focus')
  expect(/changed|another tab/i.test(result.warning||''),'no dedicated conflict warning')
  expect(!/\b1\s+(?:turn|day)\b/i.test(result.text),'rejected patrol charged campaign time')
  expect(!result.text.includes(rejected),'rejected campaign report still shown')
  expect(/^save conflict\s+campaign\s+unchanged by this patrol$/i.test(result.confirmed?.trim()||''),'incorrect campaign effects on conflict')
  for(let i=0;i<10&&!await reload.evaluate(el=>el===document.activeElement);i++)await p.keyboard.press('Tab')
  assert.ok(await reload.evaluate(el=>el.matches(':focus-visible')))
  await p.keyboard.press('Enter')
  const board=await capture('reloaded')
  assert.equal(board.screen,screen)
  assert.equal(await panel.locator('.lineReport').innerText(),refitted.report)
  assert.match(await panel.locator('.lineMeta').innerText(),line?/Turn 2\/12/i:/Day 2\s*\/\s*5/i)
  assert.ok(board.focus==='panelTitle'&&board.ring&&board.hit)
  assert.deepEqual(await storage(),saved)
  run.storagePreserved=true
  console.log(screen,run.paused,'→',result.title,'→',board.title,refitted.report)
  await context.close()
}
try{
  await check(true)
  await check(false)
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
