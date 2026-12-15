// Exercise the standalone patrol toolbar with the OS display scale held at 1.
import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const widths=[1152,1241,1280,1361,1440,1451,1600,1920]
const height=720
const out=process.env.OUT||'docs/evidence/core178/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const log={sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),height,widths,groups:[],errors:[],checked:0,failed:0}

function inspect(){
  const top=document.querySelector('#top'),game=document.querySelector('#game')
  const clock=document.querySelector('#clock'),bounds=top.getBoundingClientRect()
  const name=e=>e.dataset.act||e.dataset.rate||e.id||e.className
  const cells=[...top.querySelectorAll('button,#clock,#weather,.nameplate')].filter(e=>e.getClientRects().length)
  const clipped=[],covered=[],overlap=[]
  for(const [index,el] of cells.entries()){
    const r=el.getBoundingClientRect()
    if(r.left<Math.max(0,bounds.left)-.5||r.right>Math.min(innerWidth,bounds.right)+.5||
       r.top<Math.max(0,bounds.top)-.5||r.bottom>Math.min(innerHeight,bounds.bottom)+.5||
       el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)clipped.push(name(el))
    if(el.tagName==='BUTTON'&&[r.left+3,r.left+r.width/2,r.right-3].some(x=>
      !el.contains(document.elementFromPoint(x,r.top+r.height/2))))covered.push(name(el))
    for(const other of cells.slice(0,index)){
      const a=other.getBoundingClientRect()
      if(Math.min(a.right,r.right)-Math.max(a.left,r.left)>.5&&Math.min(a.bottom,r.bottom)-Math.max(a.top,r.top)>.5)
        overlap.push([name(other),name(el)])
    }
  }
  const range=document.createRange()
  range.selectNodeContents(clock)
  const lines=new Set([...range.getClientRects()].filter(r=>r.width).map(r=>Math.round(r.top))).size
  const missing=['chart','external','fold','brief','pause','nextEvent','clock'].filter(id=>!cells.some(e=>name(e)===id))
  if(!cells.some(e=>e.dataset.rate||e.dataset.act==='rate'))missing.push('rate')
  return {width:innerWidth,scale:Math.round(parseFloat(getComputedStyle(document.documentElement).fontSize)*100/16),
    exterior:game.classList.contains('exterior'),folded:game.classList.contains('folded'),
    clipped,covered,overlap,lines,missing}
}

try{
  for(const scale of [100,120]){
    const p=await browser.newPage({viewport:{width:1280,height}})
    p.on('pageerror',e=>log.errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
    await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.addInitScript(scale=>localStorage.setItem('options',JSON.stringify({assist:false,scale})),scale)
    await p.goto('http://localhost/play')
    await p.locator('[data-act=ocean]').click()
    await p.waitForSelector('#sea:visible',{timeout:90000})
    if(!await p.isVisible('[data-act=pause].active'))await p.keyboard.press('Space')
    await p.evaluate(()=>document.fonts.ready)
    for(const view of ['exterior','chart','folded']){
      if(view!=='exterior')await p.keyboard.press(view==='chart'?'v':'o')
      const group={scale,view,failures:[]}
      log.groups.push(group)
      for(const width of widths){
        await p.setViewportSize({width,height})
        await p.evaluate(()=>document.fonts.ready)
        const {exterior,folded,scale:actual,...sample}=await p.evaluate(inspect)
        assert.deepEqual([sample.width,actual,exterior,folded],[width,scale,view==='exterior',view==='folded'])
        log.checked++
        if(sample.lines!==1||sample.clipped.length||sample.covered.length||sample.overlap.length||sample.missing.length){
          group.failures.push(sample)
          log.failed++
        }
      }
      console.log(scale,view,group.failures.map(s=>s.width))
    }
    await p.close()
  }
  assert.deepEqual(log.errors,[])
  assert.equal(log.checked,48)
  log.passed=log.failed===0
  if(!process.env.BUILD)assert.equal(log.failed,0,'See '+out+'/rail.json')
}finally{
  await writeFile(out+'/rail.json',JSON.stringify(log,null,2)+'\n')
  await browser.close()
}
