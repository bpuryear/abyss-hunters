import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const load=file=>import(pathToFileURL(resolve(file)).href)
const [{startEncounter},{step},{respond},{encodeBattle}]=await Promise.all(['planner.js','sim.js','combat-watch.js','single-check.js'].map(load))
const state=startEncounter(145,true,0,true,'crossing')
for(let n=0;n<967;n++){step(state);respond(state)}
const raw=encodeBattle(state,[[0,'crossing',1]])
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const p=await b.newPage()
  p.setDefaultTimeout(30000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto('http://localhost/play')
  await p.evaluate(value=>localStorage.setItem('abyss.single.1',value),raw)
  await p.reload()
  const click=act=>p.click('[data-act='+act+']:visible')
  const probe=(selector,key,code,flags)=>p.locator(selector).evaluate((el,opts)=>el.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,...opts})),{key,code,...flags})
  assert.ok(await probe('body','ArrowRight','ArrowRight',{altKey:true}))
  await click('periods')
  await click('inspectHull')
  const canvas='.vessel-study canvas'
  await p.waitForSelector(canvas)
  await p.waitForFunction(()=>document.querySelector('.vessel-study canvas')?.width!==300)
  assert.ok(await probe(canvas,'-','Minus',{ctrlKey:true}))
  assert.ok(await probe(canvas,'ArrowLeft','ArrowLeft',{altKey:true}))
  assert.ok(!await probe(canvas,'+','Equal',{shiftKey:true}))
  await p.reload()
  await click('continueBattle')
  for(const flag of ['metaKey','ctrlKey','altKey','isComposing']){
    for(const key of ['d','w','t','v','j','m','n'])assert.ok(await probe('body',key,'Key'+key.toUpperCase(),{[flag]:true}),flag+' '+key)
  }
  await p.evaluate(()=>{
    document.body.addEventListener('keydown',e=>e.preventDefault(),{once:true})
    document.body.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,key:'d',code:'KeyD'}))
  })
  const priority=p.locator('#priority')
  await priority.focus()
  await p.keyboard.press('d')
  assert.equal(await priority.inputValue(),'0')
  assert.ok(!await p.isVisible('#panel'))
  await priority.evaluate(el=>el.blur())
  await p.keyboard.press('Shift+d')
  assert.equal(await p.getAttribute('#damageSheet','data-deck'),'support')
  await p.keyboard.press('d')
  assert.equal(await p.getAttribute('#damageSheet','data-deck'),'main')
  assert.deepEqual(errors,[])
  console.log('PASS',b.version(),'menu, viewer, battle, native select and deck shortcuts')
}finally{await b.close()}
