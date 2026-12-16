// BUILD=../Abyss-0.210.0.html node tools/repair211.mjs, then node tools/repair211.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'
import {clock} from '../operations.js'

const fixtures={
  repair:'[95,28,415,[[0,"ocean199-2",0,"manual"],[415,"support",0],[415,"repair",null],[415,"survey","Visual"]],3684468380]',
}
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.210.0.html')??false
const out=process.env.OUT||'docs/evidence/core211/'+(baseline?'before':'play')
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
async function check(viewport,fixture){
  const run={viewport,fixture}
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
  for(const phase of ['initial','toggle','return']){
    if(phase!=='initial')await p.keyboard.press('Shift+o')
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
    assert.deepEqual(await readings(),run.start)
    const view=run[phase]=await p.evaluate(counts)
    view.corner=await p.isVisible('#game.bridge')
    view.toggleVisible=await p.isVisible('#moreDetails')
    view.disabled=await controls.evaluateAll(els=>els.map(el=>el.disabled))
    if(phase==='initial'||(!baseline&&phase==='toggle')){
      await p.screenshot({path:out+'/'+viewport.width+'-'+phase+'.jpg',quality:68})
    }
    console.log(viewport.width,phase,view.words,view.corner,view.toggleVisible)
    assert.ok(!await p.isVisible('#panel[open]'))
    assert.ok(await p.isVisible('#sea'))
    assert.deepEqual(view.disabled,[true,true,true,true])
    assert.equal(await p.inputValue('#speed'),'0')
    assert.equal(view.toggleVisible,!baseline)
    assert.equal(view.corner,!baseline&&phase!=='toggle')
    const text=Object.values(view.sections).map(x=>x.text).join(' ')
    if(view.corner){
      assert.equal(await p.innerText('#liveLeg p'),'Now · Hunt Petrel')
      assert.ok(await p.isHidden('#report'))
      assert.match(await p.innerText('#watch strong'),/Drive leak contained · Sealing 60s · speed limited/i)
      assert.match(await p.innerText('.selectedExit small'),/Return · East · Hold 210 s/i)
    }
    assert.match(text,/06:55/)
    assert.match(text,/Repair\s*60\s*s/i)
    assert.match(text,/45\s*s/i)
    assert.match(text,/12\s*s/i)
    assert.match(text,/Set 0 kn/)
  }
  run.end=await readings()
  assert.deepEqual(run.end,run.start)
  assert.deepEqual(run.return,run.initial)
  await p.context().close()
}
try{
  for(const viewport of [{width:1152,height:720},{width:1440,height:900}])await check(viewport,fixtures.repair)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
