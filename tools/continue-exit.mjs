// BEFORE=1 BUILD=../Abyss-Gato.html OUT=/tmp/continue-before node tools/continue-exit.mjs
// OUT=/tmp/continue-after node tools/continue-exit.mjs
import {busyJournal} from '../busy202.js'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const before=process.env.BEFORE==='1',out=process.env.OUT||'results/continue-'+(before?'before':'after')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const notes=await readFile('docs/COLD_WATERS_FIELD_NOTES.md','utf8')
const journals=notes.split('\n').filter(line=>line.startsWith('[99,7,0,[[0,"ocean204-2"'))
assert.equal(journals.length,4)
await mkdir(out,{recursive:true})
const viewport={width:1280,height:720}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={before,viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}

// Check rendered text, including overflow clips. Hidden DOM content and tooltips do not count.
function visibleText(el){
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
  const range=document.createRange(),text=[]
  for(let n=walker.nextNode();n;n=walker.nextNode()){
    const parent=n.parentElement
    if(!parent.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue
    for(const match of n.data.matchAll(/\S+/gu)){
      range.setStart(n,match.index)
      range.setEnd(n,match.index+match[0].length)
      const r=range.getBoundingClientRect()
      if(!r.width||!r.height||r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)continue
      if(getComputedStyle(parent).pointerEvents==='none'||[r.left+1,r.right-1].every(x=>parent.contains(document.elementFromPoint(x,r.top+r.height/2))))text.push(match[0])
    }
  }
  return text.join(' ')
}

async function inspect(journal,large=false){
  const west=journal.includes('"selectExit"'),busy=journal.includes('"survey"')
  const exit=west?'West exit':'East exit',name=journal===busyJournal?'three-jobs':(large?'large-':'')+(west?'west':'east')+(busy?'-report':'')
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
    if(large)await p.locator('#home nav').evaluate(el=>{
      el.style.fontSize=parseFloat(getComputedStyle(el).fontSize)*1.2+'px'
    })
    const resume=p.locator('[data-act=continueBattle]')
    const bounds=await resume.boundingBox()
    await resume.hover()
    assert.deepEqual(await resume.boundingBox(),bounds)
    const title=await p.locator('#home').innerText()
    const preview=await p.locator('.menuBrief').evaluate(visibleText)
    await p.screenshot({path:out+'/'+name+'-title.png'})
    if(journal===busyJournal){
      assert.match(preview,/Speed 0 kn.*East exit selected · Report in 12s · Workshop 45s · Repair 60s · Stay stopped/)
      assert.match(preview,/Space to resume/)
      assert.ok(await p.locator('#menuHint').evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('.menuColumns').getBoundingClientRect().top))
      report.stress=preview
      return
    }
    await resume.click()
    await p.waitForSelector('#map:visible')
    await p.mouse.move(2,2)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const restored=await p.locator('.dist').evaluate(visibleText)
    const pause=await p.locator('#hintText').evaluate(visibleText)
    await p.screenshot({path:out+'/'+name+'-restore.png'})
    const named=preview.includes(exit)
    report.runs.push({name,journal,title,preview,named,restored,pause})
    console.log(name,{preview,restored,pause})
    assert.equal(named,!(before&&busy))
    assert.equal(preview.includes(west?'East exit':'West exit'),false)
    assert.equal(preview.includes('Report in 12s'),busy)
    assert.match(preview,/East closes in 13:30/)
    assert.ok(restored.includes(exit+' · '+(west?'7.81':'6.39')+' km'))
    assert.match(pause,/^Paused\b/i)
  }finally{await context.close()}
}

try{
  for(const journal of journals)await inspect(journal)
  const busy=report.runs.filter(r=>r.name.endsWith('-report'))
  assert.equal(busy[0].title===busy[1].title,before)
  if(!before){
    for(const journal of [...journals,busyJournal])await inspect(journal,true)
  }
  assert.deepEqual(report.errors,[])
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
