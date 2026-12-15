import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const out=resolve(process.env.OUT||'/tmp/outlook99')
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),cases:[],errors:[]}
try{
 for(const phase of ['before','after']){
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const raw=await readFile('docs/evidence/core99/'+phase+'99.txt','utf8')
  await p.addInitScript(data=>localStorage.setItem('abyss.single.1',data),raw)
  p.on('pageerror',e=>summary.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto('http://localhost/play')
  await p.locator('[data-act=continueBattle]').click()
  await p.evaluate(()=>document.fonts.ready)
  await p.locator('[data-act=changeLane]:visible').click()
  const panel=p.locator('#panel[open] #passageReview')
  await panel.waitFor()
  for(const [width,height] of [[1280,720],[1024,600]]){
    await p.setViewportSize({width,height})
    const data=await panel.evaluate(el=>{
      const box=el.closest('dialog')
      const row=el.querySelector('.arrivalDelta div')
      return {text:el.innerText,lines:row?Math.round(row.offsetHeight/parseFloat(getComputedStyle(row).lineHeight)):0,
        header:el.querySelector('header').innerText,overflow:[box.scrollWidth-box.clientWidth,box.scrollHeight-box.clientHeight],
        bottom:el.querySelector('footer').getBoundingClientRect().bottom}
    })
    console.log(phase,width,data.overflow,data.bottom)
    summary.cases.push({phase,width,...data})
    await p.screenshot({path:resolve(out,width+'-'+phase+'.png')})
    if(!process.env.BASELINE){
      assert.ok(data.overflow.every(n=>n<=1)&&data.bottom<=height)
      if(phase==='before'){
        assert.equal(data.lines,1)
        assert.match(data.text,/1 min 8 s earlier/)
        assert.match(data.text,/1 min 59 s later/)
      }else{
        assert.match(data.header,/Drive max 5 kn/)
        assert.match(data.text,/19:28/)
        assert.doesNotMatch(data.text,/earlier|later/)
      }
    }
  }
  await panel.locator('[data-act=close]').click()
  assert.ok(!await panel.isVisible())
  await p.close()
 }
 assert.deepEqual(summary.errors,[])
 console.log('PASS')
}finally{
 await browser.close()
 await writeFile(resolve(out,'review.json'),JSON.stringify(summary,null,2)+'\n')
}
