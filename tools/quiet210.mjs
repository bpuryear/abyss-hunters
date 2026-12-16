// BUILD=../Abyss-0.209.0.html node tools/quiet210.mjs, then node tools/quiet210.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'
import {clock} from '../operations.js'

const fixtures={
  quiet:'[99,7,0,[[0,"ocean204-2",0,"manual"]],847703655]',
  repair:'[95,28,415,[[0,"ocean199-2",0,"manual"],[415,"support",0],[415,"repair",null],[415,"survey","Visual"]],3684468380]',
  expired:'[103,7,1320,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],31943149]'
}
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BUILD?.endsWith('Abyss-0.209.0.html')??false
const out=process.env.OUT||'docs/evidence/core210/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1280,height:720}
const report={baseline,viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),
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
  const run={name,fixture}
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
  async function capture(view){
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
    assert.deepEqual(await readings(),run.start)
    assert.ok(!await p.isVisible('#panel[open]'))
    run[view]=await p.evaluate(counts)
    await p.screenshot({path:out+'/'+name+'-'+view+'.jpg',quality:65})
    console.log(name,view,run[view].words)
    if(name==='repair'&&view!=='exterior'){
      const order=p.locator('#helm .instrument:has(#speed) .ordered')
      const controls=p.locator('#speedControls :is(button,input), #helm .thermal button')
      const label=(await order.innerText()).replace(/\s+/g,' ').trim()
      const disabled=await controls.evaluateAll(els=>els.map(el=>el.disabled))
      run[view].repair={label,disabled}
      assert.equal(label,baseline?'Locked':'Set 0 kn Repair 60s')
      assert.ok(run[view].sections.helm.text.includes(label))
      assert.deepEqual(disabled,[true,true,true,true])
      assert.equal(await p.inputValue('#speed'),'0')
      if(!baseline&&view==='chart'){
        const inspect=p.locator('[data-act=inspectHullDamage]')
        assert.match(await inspect.innerText(),/Drive damaged · speed limited/i)
        assert.equal(await p.isVisible('#cutaway'),false)
        assert.equal(await p.innerText('#hull'),'Contained')
        assert.equal(await p.isVisible('#hullState'),false)
        await p.keyboard.press('h')
        assert.ok(await p.isVisible('#helm.compact #hull'))
        assert.ok(await inspect.isVisible())
        await p.keyboard.press('h')
        await inspect.click()
        await p.waitForSelector('#damageSheet[data-ready=true]')
        await p.keyboard.press('Escape')
        await p.waitForSelector('#panel[open]',{state:'hidden'})
        assert.deepEqual(await readings(),run.start)
      }
    }
  }
  await capture('chart')
  await p.keyboard.press('o')
  await p.waitForSelector('#game.folded')
  await capture('folded')
  await p.keyboard.press('o')
  await p.waitForSelector('#game:not(.folded)')
  await p.keyboard.press('v')
  await p.waitForSelector('#sea:visible')
  await capture('exterior')
  await p.keyboard.press('v')
  await p.waitForSelector('#map:visible')
  run.end=await readings()
  assert.deepEqual(run.end,run.start)
  await p.context().close()
}
try{
  for(const [name,fixture] of Object.entries(fixtures))await check(name,fixture)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
