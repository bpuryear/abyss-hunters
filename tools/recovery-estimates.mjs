// npm run build && npm run offline && OUT=/tmp/recovery-estimates node tools/recovery-estimates.mjs
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {captainKey,loadCaptain} from '../captain-save.js'

const baseline=process.argv.includes('--baseline')
const survey=process.argv.includes('--survey')
const priorFree=process.argv.includes('--prior-free')
const mission=survey?'survey':'recovery'
const course=survey?'022°':'323°'
const out=process.env.OUT||'results/'+mission+'-estimates'
const file=survey?'morrow-history/report.json':'recorder-recovery/reid.json'
const fixture=JSON.parse(await readFile('docs/evidence/'+file,'utf8'))
const decode=raw=>loadCaptain({getItem:key=>key===captainKey?raw:null})
const port=survey?fixture.port:fixture.slots[fixture.startSlot]
const first=decode(port).career
assert.equal(first.name,survey?'Sam Reid':'Reid')
assert.equal(first.portReport.responder,survey?'none':'Lark')
await mkdir(out,{recursive:true})
const url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const report={mission,baseline,sha256:createHash('sha256').update(body).digest('hex'),errors:[],runs:[],passed:false}
let browser

async function play(width,height,scale){
  const run={width,height,scale}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:port}]}
  ]}})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  p.on('pageerror',e=>report.errors.push(e.message))
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const enter=async selector=>{
    await p.locator(selector+':visible').press('Enter')
    assert.equal(await slot(),port,selector+' changed the save')
  }
  async function preview(stage,heading){
    const state=run[stage]=await p.locator('#panel[open]').evaluate(panel=>{
      const estimate=panel.querySelector('#returnEstimate')
      const problems=[],buttons=[]
      for(const el of [panel,...panel.querySelectorAll('*')]){
        if(!(el instanceof HTMLElement)||!el.offsetWidth)continue
        const box=el.getBoundingClientRect(),label=el.id||el.className||el.tagName
        if(box.left<0||box.right>innerWidth||box.top<0||box.bottom>innerHeight)problems.push('offscreen '+label)
        if(el.clientWidth&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1))problems.push('overflow '+label)
        if(el.tagName==='BUTTON'){
          for(const b of buttons)if(b.left<box.right&&b.right>box.left&&b.bottom>box.top&&b.top<box.bottom)
            problems.push('overlap '+b.text+' / '+el.innerText)
          buttons.push({...box.toJSON(),text:el.innerText})
        }
      }
      return {estimate:estimate.innerText,rows:[...estimate.querySelectorAll('tr')].map(r=>r.innerText),
        heading:panel.querySelector('#courseArrow text')?.textContent,
        height:panel.offsetHeight,buttons:buttons.length,problems}
    })
    assert.deepEqual(state.problems,[])
    if(!heading){
      const linden=stage==='linden'
      assert.match(state.estimate,linden?/Via Linden/:/Direct return/)
      if(survey&&!baseline&&!priorFree){
        assert.equal(state.rows.length,4)
        assert.equal(state.rows[1],linden?'Via Linden\t22–27 min\t29–33 min':'Direct return\t22–27 min\t25–30 min')
        assert.equal(state.rows[2],'Report only\t23–28 min\t30–34 min')
        assert.match(state.rows[3],/Report \+ pier.*35–39 min · May wait.*34–43 min · May wait/)
        assert.equal(await p.innerText('#returnEstimate thead .chosenExit'),linden?'East exit':'West exit')
        assert.deepEqual(await p.locator('#returnEstimate tbody .chosenExit').evaluateAll(cells=>cells.map(c=>c.cellIndex)),
          Array(3).fill(linden?1:2))
        assert.match(await p.getAttribute('.departureChart','aria-label'),/Optional report.*optional supplies/)
        assert.match(await p.innerText('#patrolContext'),/06:03 UTC.*Orders.*022°.*lets the ferry sail.*West closes 06:37.*06:39.*resets your hold.*West Pier.*06:20 UTC/)
        assert.equal(await p.innerText('#sailPatrol'),'Sail on free patrol')
        return
      }
      assert.equal(state.rows.length,0)
      return
    }
    assert.equal(state.heading,heading)
    assert.equal(state.rows.length,baseline?0:3)
    if(baseline)assert.match(state.estimate,survey?/Via survey.*23–28 min.*30–34 min/s:/Via recorder.*29–39 min · May wait.*27–31 min/s)
    else if(survey){
      assert.match(await p.getAttribute('.departureChart','aria-label'),/West Pier/)
      assert.match(await p.innerText('#patrolContext'),/06:20 UTC.*8 min/)
      assert.match(await p.innerText('#patrolBrief'),/Hold 12 s at the selected exit/)
      assert.match(state.rows[0],/East exit.*West exit/)
      assert.equal(state.rows[1],'Survey only\t23–28 min\t30–34 min')
      assert.match(state.rows[2],/\+ West Pier.*35–39 min · May wait.*34–43 min · May wait/)
    }else{
      assert.match(await p.getAttribute('.departureChart','aria-label'),/West Pier is optional, 600 m east/)
      assert.match(await p.innerText('#patrolContext'),/Allow 3 min at 9 kn.*06:20 UTC.*West Pier assist/)
      assert.match(await p.innerText('#patrolBrief'),/Hold 12 s at the selected exit. East hold now 210 s/)
      assert.match(state.rows[0],/East exit.*West exit/)
      assert.match(state.rows[1],/Recorder.*29–39 min · May wait.*27–31 min/)
      assert.match(state.rows[2],/West Pier.*35–39 min · May wait.*30–34 min/)
    }
    if(stage!=='initial')assert.equal(state.estimate,run.initial.estimate)
  }
  const shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('#continueCareer')
    await enter('#reviewOrders')
    await enter('[data-patrol='+mission+']')
    await preview('initial','036°')
    await enter('#approachCourse')
    await preview('approach',course)
    await shot('board')
    await enter('[data-patrol=explore]')
    await preview('free')
    if(survey){
      await shot('west')
      await enter('#areaLinden')
      await preview('linden')
      await shot('linden')
      await enter('#areaWest')
      await preview('westAgain')
      assert.deepEqual(run.westAgain,run.free)
    }
    await enter('[data-patrol='+mission+']')
    await preview('restored',course)
    await enter('#stayPort')
    await enter('#keepOrdersAtPort')
    await preview('cancelled',course)
    run.saveUnchanged=true
    await p.locator('#sailPatrol').press('Enter')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.fastForward(50)
    run.helm=await p.evaluate(()=>['heading','speed','depth'].map(k=>+document.getElementById(k).value))
    assert.deepEqual(run.helm,[survey?22:323,9,38])
  }catch(e){
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
    args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
  report.browser=browser.version()
  for(const size of [[1440,900,120],[1920,1080,100]]){
    await play(...size)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser?.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
