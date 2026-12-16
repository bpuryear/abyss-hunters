// BEFORE=1 OUT=/tmp/distance-old node tools/profile-distance.mjs
// OUT=/tmp/distance-new node tools/profile-distance.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'
import {depthAhead} from '../depth-ahead.js'

const before=process.env.BEFORE==='1',out=process.env.OUT||'results/profile-distance'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={before,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
const fixtures={
  straight:'[103,1987,0,[[0,"ocean207-2",0,"manual"]],1194761262]',
  turn:'[103,1987,0,[[0,"ocean207-2",0,"manual"],[0,"heading",196]],1578665246]'
}
async function check(viewport,name,fixture){
  const points=depthAhead(decodeBattle(fixture).state)
  assert.equal(points.length,361)
  // Independent of the displayed field. Sum projected one-second ground displacements.
  const distances=[0]
  for(const [i,b] of points.slice(1).entries()){
    const a=points[i]
    distances.push(distances[i]+Math.hypot(b.x-a.x,b.y-a.y))
  }
  const chord=Math.hypot(points[360].x-points[0].x,points[360].y-points[0].y)
  if(name==='turn')assert.ok(distances[360]-chord>300)
  const run={viewport,name,fixture,chord,metres:distances[360],steps:[]}
  report.runs.push(run)
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>report.errors.push(e.message))
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),fixture)
  await p.goto(url)
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const controls=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').innerText,
    paused:!!document.querySelector('[data-act=pause].active'),
    orders:['heading','speed','depth'].map(id=>Number(document.getElementById(id).value))
  }))
  const initial=await controls()
  assert.deepEqual(initial,{clock:'00:00 / 120:00',paused:true,orders:[name==='turn'?196:36,9,38]})
  await p.keyboard.press('y')
  const graph=p.locator('#aheadGraph')
  await graph.waitFor({state:'visible'})
  assert.equal(await graph.getAttribute('role'),'slider')
  assert.equal(await graph.getAttribute('aria-valuemax'),'360')
  for(const [key,t] of [['Home',0],['ArrowRight',1],['End',360],['ArrowLeft',359]]){
    await graph.press(key)
    const state=await graph.evaluate(g=>{
      const panel=document.querySelector('#depthAhead'),value=document.querySelector('#aheadDistance')
      const r=panel.getBoundingClientRect()
      const fits=r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&r.top>=0&&
        [panel,...panel.querySelectorAll(':scope > div:last-child, :scope > div:last-child > *')].every(el=>{
          const box=el.getBoundingClientRect()
          return box.left>=r.left-1&&box.right<=r.right+1&&box.bottom<=r.bottom+1&&box.top>=r.top-1&&
            el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1
        })
      return {t:Number(g.getAttribute('aria-valuenow')),aria:g.getAttribute('aria-valuetext'),
        distance:value?.innerText,label:value?.parentElement.innerText,visible:value?.checkVisibility(),fits}
    })
    run.steps.push({key,...state})
    console.log(viewport.width,name,key,state)
    if(t===360)await p.screenshot({path:out+'/'+viewport.width+'-'+name+'.jpg',quality:85})
    assert.equal(state.t,t)
    assert.ok(state.fits)
    assert.match(state.aria,/under keel/)
    if(!before){
      const d=distances[t],expected=d<1000?Math.round(d)+' m':(d/1000).toFixed(2)+' km'
      assert.equal(state.distance,expected)
      assert.ok(state.label.includes('Along track')&&state.visible)
      assert.ok(state.aria.includes(expected),state.aria)
    }
    assert.deepEqual(await controls(),initial)
  }
  await p.keyboard.press('y')
  assert.ok(await graph.isHidden())
  assert.deepEqual(await controls(),initial)
  await p.context().close()
}
try{
  for(const viewport of [{width:1152,height:720},{width:1440,height:900}]){
    for(const [name,fixture] of Object.entries(fixtures))await check(viewport,name,fixture)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
