// A portable comparison of two fixed, recorded runs with the actual review UI.
import {readFile,writeFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {decodeBattle} from '../single-check.js'
import {step} from '../sim.js'
import {reviewFrame,outcomeLine,reviewMarkup} from '../review.js'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const runs=[]
for(const suffix of ['', 'win']){
  const {state,review}=decodeBattle(await readFile('docs/evidence/core85/checkpoint85'+suffix+'.txt','utf8'))
  while(!state.result){step(state);review.push(reviewFrame(state))}
  runs.push({
    frames:review,
    html:reviewMarkup(state,review,'Open ocean · North passage · Standard'),
    outcome:outcomeLine(state,review)
  })
}
const {outputFiles}=await build({stdin:{contents:`
  import {bindReview} from './review.js'
  const panel=document.querySelector('#panel')
  const runs=JSON.parse(document.querySelector('#records').textContent)
  function show(index){
    const run=runs[index]
    panel.innerHTML='<h2>'+(index?'Passage cleared':'Time expired')+'</h2>'+run.html+
      '<div class="reviewActions"><button>Stay on Outer reach</button><button>Return to North passage</button></div>'
    panel.querySelector('#reason').textContent=run.outcome
    panel.querySelectorAll('.reviewActions button').forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(index===i))
      button.onclick=()=>{show(i);panel.querySelector('[aria-pressed=true]').focus()}
    })
    bindReview(panel,run.frames)
  }
  show(0)
`,resolveDir:process.cwd()},bundle:true,minify:true,write:false})
const game=await readFile('dist/Abyss.html','utf8')
const css=game.match(/<style>(.*?)<\/style>/s)[1].replace(/url\([^)]*image\/png[^)]*\)/g,'none')
const licenses=game.match(/<pre hidden>.*?<\/pre>/s)[0]
const page=`<!doctype html><meta charset="utf-8"><title>Abyss · Two outcomes</title>
<style>${css}
#panel{position:relative;margin:auto}
body{display:grid;place-items:center;min-height:100vh}
#panel .reviewActions button[aria-pressed=true]{background:#263c39;color:#fff}
#panel .reviewActions button[aria-pressed=false]{background:transparent;color:#263c39;border:1px solid #7c8679}
</style>
<dialog id="panel" open class="paper"></dialog>
<script id="records" type="application/json">${JSON.stringify(runs).replaceAll('<','\\u003c')}</script>
<script>${outputFiles[0].text.replaceAll('</script','<\\/script')}</script>${licenses}`
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>{errors.push(r.request().url());return r.abort()})
  await p.setContent(page)
  await p.evaluate(()=>document.fonts.ready)
  await p.locator('#holdReplay').click()
  await p.getByText('Return to North passage',{exact:true}).click()
  assert.match(await p.innerText('#reason'),/Mission complete/)
  await p.locator('#holdReplay').click()
  await p.waitForFunction(()=>document.querySelector('#reviewTime').value==='976')
  assert.match(await p.innerText('#reviewReadout'),/8 s → 0 s/)
  await p.getByText('Stay on Outer reach',{exact:true}).click()
  assert.equal(await p.inputValue('#reviewTime'),'1320')
  assert.deepEqual(errors,[])
  await writeFile(process.argv[2]||'../Abyss-0.85.0-replays.html',page)
  console.log('PASS',page.length)
}finally{await browser.close()}
