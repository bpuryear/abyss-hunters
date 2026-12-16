// BUILD=../Abyss-0.213.0.html node tools/repair214.mjs, then node tools/repair214.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'
import {clock} from '../operations.js'

const fixtures={
  settled:'[95,28,485,[[0,"ocean199-2",0,"manual"],[415,"support",0],[415,"repair",null],[415,"survey","Visual"]],312989647]',
  leak:'[95,28,415,[[0,"ocean199-2",0,"manual"]],2600315001]',
  sealed:'[95,28,475,[[0,"ocean199-2",0,"manual"],[415,"support",0],[415,"repair",null],[415,"survey","Visual"]],3614054342]',
  repair:'[95,28,445,[[0,"ocean199-2",0,"manual"],[415,"support",0],[415,"repair",null],[415,"survey","Visual"]],1073013763]',
}
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.213.0.html')??false
const out=process.env.OUT||'docs/evidence/core214/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),
  method:'Words are visible DOM text tokens with letters or digits, split at whitespace within each text node. Count tokens with a rendered center inside viewport and ancestor overflow clips. Excludes canvas, pseudo-elements, opacity zero and hidden elements. Does not measure contrast, occlusion or comprehension.',runs:[],errors:[]}
function counts(){
  const sections={},range=document.createRange()
  const tree=document.createTreeWalker(document.querySelector('#game'),NodeFilter.SHOW_TEXT)
  for(let n=tree.nextNode();n;n=tree.nextNode()){
    const el=n.parentElement
    if(!el.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue
    const part=el.closest('#game>*,aside')?.id||'sidebar'
    const clips=[]
    for(let a=el;a;a=a.parentElement){
      const css=getComputedStyle(a)
      if(css.overflowX!=='visible'||css.overflowY!=='visible')clips.push(a.getBoundingClientRect())
    }
    for(const {0:word,index} of n.data.matchAll(/\S+/gu)){
      if(!/[\p{L}\p{N}]/u.test(word))continue
      range.setStart(n,index)
      range.setEnd(n,index+word.length)
      const visible=[...range.getClientRects()].some(r=>{
        const x=r.x+r.width/2,y=r.y+r.height/2
        return r.width&&r.height&&x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&clips.every(c=>x>=c.x&&x<c.right&&y>=c.y&&y<c.bottom)
      })
      if(visible)(sections[part]??=[]).push(word)
    }
  }
  const words=Object.values(sections).flat().length
  return {words,sections:Object.fromEntries(Object.entries(sections).map(([part,list])=>[part,{words:list.length,text:list.join(' ')}]))}
}
async function check(name,fixture){
  const viewport={width:1280,height:720}
  const run={name,viewport,fixture}
  report.runs.push(run)
  const {state}=decodeBattle(fixture)
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),fixture)
  await p.goto('http://localhost/play')
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  await p.mouse.move(2,2)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const readings=()=>p.evaluate(()=>({
    helm:['heading','speed','depth'].map(id=>document.getElementById(id).value),
    clock:document.querySelector('#clock').innerText,
    paused:!!document.querySelector('[data-act=pause].active')
  }))
  run.start=await readings()
  assert.equal(run.start.clock.split(' / ')[0],clock(state.time))
  assert.ok(run.start.paused)
  await p.keyboard.press('v')
  await p.waitForSelector('#sea:visible')
  const controls=p.locator('#speedControls :is(button,input), #helm .thermal button')
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
  assert.deepEqual(await readings(),run.start)
  const view=run.exterior=await p.evaluate(counts)
  view.corner=await p.isVisible('#game.bridge')
  view.watch=await p.innerText('#watch strong')
  view.disabled=await controls.evaluateAll(els=>els.map(el=>el.disabled))
  await p.screenshot({path:out+'/'+name+'.jpg',quality:70})
  console.log(name,view.words,view.corner,view.disabled)
  assert.ok(!await p.isVisible('#panel[open]'))
  assert.ok(await p.isVisible('#sea'))
  const text=Object.values(view.sections).map(x=>x.text).join(' ')
  if(name==='repair'){
    assert.deepEqual(view.disabled,[true,true,true,true])
    assert.match(text,/Repair\s*30\s*s/i)
    assert.match(text,/Set 0 kn/)
  }else assert.ok(!view.disabled[1])
  if(name==='sealed'||name==='settled')assert.match(state.log[0],/Leaks sealed/)
  else assert.match(state.log.join(' '),/Flooding/)
  if(view.corner&&name!=='settled'){
    await p.keyboard.press('Shift+o')
    await p.waitForSelector('#game.exterior:not(.bridge)')
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
    assert.deepEqual(await readings(),run.start)
    run.full=await p.evaluate(counts)
    await p.screenshot({path:out+'/'+name+'-full.jpg',quality:70})
    if(name==='repair'&&!baseline){
      for(const id of ['hull','faults']){
        assert.ok(await p.isVisible('#'+id))
        run.full[id]=await p.innerText('#'+id)
        assert.match(run.full[id],/Contained/i)
      }
    }
  }
  await p.keyboard.press('v')
  await p.waitForSelector('#map:visible')
  run.end=await readings()
  assert.deepEqual(run.end,run.start)
  await p.context().close()
}
try{
  for(const name of ['leak','repair','sealed','settled'])await check(name,fixtures[name])
  if(!baseline){
    const expected={leak:'Drive leak · Water rising · speed limited',
      repair:'Drive leak contained · Sealing 30s · speed limited',sealed:'Drive sealed'}
    for(const {name,exterior} of report.runs){
      if(expected[name])assert.equal(exterior.watch,expected[name])
      if(name==='settled')assert.doesNotMatch(exterior.watch,/leak/i)
    }
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
