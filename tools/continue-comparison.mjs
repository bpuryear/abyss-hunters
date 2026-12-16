// Run from repository root with node tools/continue-comparison.mjs. Adapted from tools/continue-exit.mjs.
// Internal stimulus study only. B modifies the paused title DOM once for capture.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const {busyJournal}=await import(pathToFileURL(resolve('busy202.js')))
const out=process.env.OUT||'results/continue-comparison'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const notes=await readFile('docs/COLD_WATERS_FIELD_NOTES.md','utf8')
const journals=notes.split('\n').filter(line=>line.startsWith('[99,7,0,[[0,"ocean204-2"'))
assert.equal(journals.length,4)
await mkdir(out,{recursive:true})
const busyPatrol='[103,1987,660,[[0,"ocean207-2",0,"manual"],[0,"depth",220],[87,"depth",38],[87,"speed",0],[660,"support",0],[660,"repair",null],[660,"survey","Visual"]],2938393607]'
const viewport={width:1280,height:720}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}

// Check rendered text, including overflow clips. Hidden DOM content and tooltips do not count.
function visibleText(el){
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
  const range=document.createRange(),text=[]
  for(let n=walker.nextNode();n;n=walker.nextNode()){
    const parent=n.parentElement.closest('p')||n.parentElement
    if(!parent.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue
    for(const match of n.data.matchAll(/\S+/gu)){
      range.setStart(n,match.index)
      range.setEnd(n,match.index+match[0].length)
      const r=range.getBoundingClientRect()
      if(!r.width||!r.height||r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)continue
      if(getComputedStyle(parent).pointerEvents==='none'||[r.left+2,r.right-2].every(x=>parent.contains(document.elementFromPoint(x,r.top+r.height/2))))text.push(match[0])
    }
  }
  return text.join(' ')
}

async function inspect(journal,i){
  const west=journal.includes('"selectExit"'),pending=journal.includes('"survey"')
  const exit=west?'West exit':'East exit'
  const context=await browser.newContext({viewport})
  try{
    const p=await context.newPage()
    p.on('pageerror',e=>report.errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
    await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),journal)
    await p.goto('http://localhost/play')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    // Stress actual font enlargement separately from the viewport-sized menu.
    if(i>=4)await p.locator('#home nav').evaluate(el=>{
      el.style.fontSize=parseFloat(getComputedStyle(el).fontSize)*1.2+'px'
    })
    const resume=p.locator('[data-act=continueBattle]')
    const bounds=await resume.boundingBox()
    await resume.hover()
    assert.deepEqual(await resume.boundingBox(),bounds)
    const row={i,journal,exit,pending,variants:{}}
    report.runs.push(row)
    for(const arm of ['A','B']){
      if(arm==='B')await p.locator('#menuConditions').evaluate(el=>{
        const [first,...rest]=el.textContent.split(' · ')
        const b=document.createElement('strong')
        b.style.cssText='font-weight:700;color:#fff'
        b.textContent=first
        el.replaceChildren(b,' · '+rest.join(' · '))
      })
      const preview=await p.locator('.menuBrief').evaluate(visibleText)
      const gap=await p.evaluate(()=>document.querySelector('.menuColumns').getBoundingClientRect().top-document.querySelector('#menuHint').getBoundingClientRect().bottom)
      const capture=await p.screenshot({path:out+'/'+i+arm+'.jpg',quality:92,animations:'disabled'})
      row.variants[arm]={preview,gap,sha256:createHash('sha256').update(capture).digest('hex')}
      assert.ok(preview.includes(exit+' selected'),preview)
      assert.equal(preview.includes('Report in 12s'),pending)
      assert.ok(gap>=0)
      assert.deepEqual(await resume.boundingBox(),bounds)
      assert.match(preview,/Space to resume/)
      if(i<4)assert.match(preview,/East closes in 13:30/)
      else if(i===4)assert.match(preview,/Workshop 45s · Repair 60s · Stay stopped/)
      else{
        assert.match(preview,/Repair 60s · Stay stopped/)
        assert.match(preview,/Assignment due 22:00/)
      }
    }
    assert.equal(row.variants.A.preview,row.variants.B.preview)
    assert.notEqual(row.variants.A.sha256,row.variants.B.sha256)
    await resume.click()
    await p.waitForSelector('#map:visible')
    await p.mouse.move(2,2)
    row.restored=await p.locator('.dist').evaluate(visibleText)
    row.pause=await p.locator('#hintText').evaluate(visibleText)
    assert.ok(row.restored.includes(exit),row.restored)
    assert.match(row.pause,/^Paused/i)
    console.log(i,row.variants.B.preview,row.restored)
  }finally{await context.close()}
}
try{
  for(const [i,j] of [...journals,busyJournal,busyPatrol].entries())await inspect(j,i)
  assert.deepEqual(report.errors,[])
  // Williams square crossed with complementary ABBA/BAAB orders. No repeated save per reader.
  report.key=[]
  const {copyFile}=await import('node:fs/promises')
  for(let k=0;k<8;k++){
    const folder=out+'/set'+(k+1)
    await mkdir(folder,{recursive:true})
    const key=[]
    for(const [t,n] of [0,1,3,2].entries()){
      const i=(n+(k>>1))%4,arm=(k%2?'BAAB':'ABBA')[t]
      await copyFile(out+'/'+i+arm+'.jpg',folder+'/'+(t+1)+'.jpg')
      key.push({i,arm})
    }
    report.key.push(key)
  }
  await writeFile(out+'/protocol.txt',`Assign one set per reader, equal allocation across eight sets. Show each numbered image once at native size in order for 8 seconds, then hide. Ask without feedback which exit was selected, what happens next and when, which exit closes and when, and whether the clock is running. Accept unknown. Record verbatim answers before showing the next image. Score selection and earliest timed event jointly, plus separate closure and pause accuracy. Quiet cases have East closure in 13:30, report cases have report in 12 s before that closure. Inspect first exposures separately as closure is constant. Exclude cases 4 and 5 (stress only). No human results implied.\n`)
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
