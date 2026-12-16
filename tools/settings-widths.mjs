// Reflow and tab order with no save at common laptop widths.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
try{
  const p=await browser.newPage()
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.fulfill({body,contentType:'text/html'}))
  await p.goto('http://localhost')
  await p.click('#home [data-act=settings]')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  for(const width of [800,960,1150,1151,1152,1280,1440,1920]){
    for(const height of new Set([720,width===800?480:Math.round(width*10/16)])){
      await p.setViewportSize({width,height})
      for(const scale of [100,120]){
        await p.selectOption('#scale',String(scale))
        const run=await p.evaluate(async()=>{
          const page=document.querySelector('#settingsPage')
          const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
          const clip=[]
          const visible=el=>{
            const r=el.getBoundingClientRect()
            return [r.left+2,r.right-2].every(x=>[r.top+2,r.bottom-2].every(y=>el.contains(document.elementFromPoint(x,y))))
          }
          for(const el of page.querySelectorAll('button,input,select')){
            el.focus()
            await frame()
            const name=el.id||el.dataset.section
            if(!visible(el)||el.closest('label')&&!visible(el.closest('label')))clip.push(name)
            if(el.closest('section')&&document.querySelector('[data-section][aria-current]').getAttribute('aria-controls')!==el.closest('section').id)
              clip.push(name+' current section')
          }
          for(const el of [page,page.parentElement,document.querySelector('#settingsScroll')]){
            if(el.scrollWidth>el.clientWidth)clip.push(el.id+' overflow')
          }
          if(!visible(document.querySelector('#panel [data-act=close]')))clip.push('close')
          return {count:page.querySelectorAll('button,input,select').length,clip}
        })
        report.runs.push({width,height,scale,...run})
        if(run.clip.length)console.log(width,height,scale,run.clip)
      }
    }
  }
  assert.deepEqual(report.errors,[])
  assert.ok(report.runs.every(r=>!r.clip.length))
  console.log(report.runs.length,'layouts passed')
}finally{
  await browser.close()
  await writeFile(process.env.REPORT||'/tmp/settings-widths.json',JSON.stringify(report,null,2)+'\n')
}
