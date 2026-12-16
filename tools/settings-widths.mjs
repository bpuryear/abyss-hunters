// Reflow and tab order with no save at common laptop widths.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.argv.includes('--baseline')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
try{
  const p=await browser.newPage()
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.fulfill({body,contentType:'text/html'}))
  await p.goto('http://localhost')
  await p.click('#home [data-act=settings]')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const bindings=['bind-pause','bind-view','bind-log','bind-rate']
  report.controls=await p.locator('#settings-controls :is(button,input,select):visible').evaluateAll(els=>els.map(el=>el.id))
  const hasKeys=!baseline||report.controls.includes('bind-pause')
  assert.deepEqual(report.controls,[...(hasKeys?[...bindings,'resetKeys']:[]),'assist','convoyStops'])
  report.help=await p.locator('#settings-help button:visible').evaluateAll(els=>els.map(el=>el.id))
  assert.deepEqual(report.help,baseline?[]:['replayTips'])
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
          const controls=[...page.querySelectorAll('button,input,select')].filter(el=>!el.closest('#keyConflict[hidden]'))
          const close=document.querySelector('#panel [data-act=close]')
          async function checkFocus(el){
            el.focus()
            await frame()
            const name=el.id||el.dataset.section||el.dataset.act
            if(document.activeElement!==el)clip.push(name+' focus')
            if(!visible(el)||el.closest('label')&&!visible(el.closest('label')))clip.push(name)
            if(el.closest('section')&&document.querySelector('[data-section][aria-current]').getAttribute('aria-controls')!==el.closest('section').id)
              clip.push(name+' current section')
          }
          for(const el of [...controls,close])await checkFocus(el)
          const conflict=document.querySelector('#keyConflict')
          if(conflict){
            const view=document.querySelector('#bind-view')
            view.focus()
            view.value=document.querySelector('#bind-log').value
            view.dispatchEvent(new Event('change',{bubbles:true}))
            await frame()
            const cancel=document.querySelector('#cancelKeys')
            if(document.activeElement!==view||!visible(conflict))clip.push('conflict focus or scroll')
            await checkFocus(cancel)
            await checkFocus(document.querySelector('#swapKeys'))
            if(conflict.scrollWidth>conflict.clientWidth)clip.push('conflict overflow')
            cancel.click()
            await frame()
            if(!conflict.hidden||document.activeElement!==view||!visible(view.closest('label')))clip.push('return to view')
          }
          for(const el of [page,page.parentElement,document.querySelector('#settingsScroll')]){
            if(el.scrollWidth>el.clientWidth)clip.push(el.id+' overflow')
          }
          if(!visible(close))clip.push('close')
          return {count:controls.length,conflict:!!conflict,clip}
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
