// BUILD=/tmp/prewatch.html OUT=/tmp/watch-base node tools/watch-pair.mjs --baseline
// npm run build && npm run offline && node tools/watch-pair.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

// The archived core201 comparison at 01:07, using only its recorded opening inputs.
const fixture='docs/evidence/core85/checkpoint85.txt'
const [,seed,,inputs]=JSON.parse(await readFile(fixture,'utf8'))
const raw=JSON.stringify([52,seed,67,inputs.filter(row=>row[0]===0),2558445550])
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||(baseline?'results/watch-base':'results/watch-pair')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const url='http://localhost/play'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,fixture,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[],runs:[]}
try{
  for(const [width,height] of [[1152,720],[1280,720],[1440,900]]){
    const viewport={width,height}
    const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'abyss.single.1',value:raw}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const run={viewport}
    report.runs.push(run)
    const rows=p.locator('#allLog [data-time]')
    const pair=rows.and(p.locator('[data-time="36"]'))
    const tern=pair.filter({hasText:'Tern inbound · West exit.'})
    const petrel=pair.filter({hasText:'Petrel · Damaged.'})
    const heading=/Reports\s*·\s*2 at 00:36/i
    async function open(){
      await p.click('[data-act=continueBattle]')
      await p.waitForSelector('[data-act=pause].active')
      await p.keyboard.press('k')
      await p.waitForSelector('#allLog:visible')
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      assert.equal(await pair.count(),2)
      assert.equal(await tern.count(),1)
      assert.equal(await petrel.count(),1)
      if(!baseline){
        for(const row of [tern,petrel]){
          const name='Review 00:36 '+await row.innerText()
          assert.equal(await row.and(p.getByRole('button',{name,exact:true})).count(),1,name)
        }
      }
      return rows.evaluateAll(list=>list.map(row=>[row.dataset.time,row.textContent]))
    }
    async function read(name,time,focused){
      const state=await p.evaluate(()=>{
        const q=sel=>document.querySelector(sel)
        return {heading:q('#watchHistory h3').innerText,height:q('#allLog').getBoundingClientRect().height,
          clock:q('#clock').innerText,time:Number(q('#logClock').value),focus:document.activeElement.textContent,
          highlights:[...document.querySelectorAll('#allLog .reviewTime')].map(row=>row.dataset.time),
          pressed:document.querySelectorAll('#allLog [aria-pressed=true]').length,
          toggles:document.querySelectorAll('#allLog [aria-pressed]').length,
          labels:[...document.querySelectorAll('#allLog [data-time="36"]')].map(row=>row.getAttribute('aria-label'))}
      })
      run[name]=state
      assert.equal(state.time,time)
      assert.match(state.clock,/^01:07/)
      assert.equal(state.pressed,baseline&&time===36?2:0)
      if(!baseline)assert.equal(state.toggles,0)
      if(!baseline)assert.deepEqual(state.highlights,time===36?["36","36"]:[])
      assert.equal(heading.test(state.heading),!baseline&&time===36)
      assert.ok(state.height>=142,JSON.stringify(state))
      if(run.start)assert.equal(state.height,run.start.height)
      if(focused)assert.ok(await focused.evaluate(row=>row===document.activeElement&&row.matches(':focus-visible')))
      await p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:86})
    }
    await p.goto(url)
    run.rows=await open()
    await read('start',67)
    await tern.press('Enter')
    await read('tern',36,tern)
    await petrel.press('Space')
    await read('petrel',36,petrel)
    if(!baseline){
      const search=p.locator('#reportSearch')
      await search.fill('00:36')
      assert.equal(await p.locator('#allLog [data-time]:visible').count(),2)
      assert.match(await p.innerText('#watchHistory h3'),heading)
      await search.fill('Tern 00:36')
      assert.equal(await p.locator('#allLog [data-time]:visible').count(),1)
      assert.equal(await p.innerText('#reportCount'),'')
      await search.press('Enter')
      assert.ok(await tern.evaluate(row=>row===document.activeElement))
    }
    await p.getByRole('button',{name:'Latest',exact:true}).press('Enter')
    await read('latest',67)
    await p.reload()
    assert.deepEqual(await open(),run.rows)
    await read('reload',67)
    console.log(viewport,run.petrel.heading,run.petrel.height,run.petrel.pressed)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
