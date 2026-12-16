// BUILD=/tmp/p900-old.html OUT=results/compact-before node tools/patrol-compact.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/patrol-compact',baseline=process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
function inspect(){
  const q=s=>document.querySelector(s),g=q('#game')
  const shell=g.classList.contains('patrolShell'),blocked=[],outside=[],overlap=[]
  const regions=['#patrolTaskNow','#top .timer','#helm','#top .stations','#hint','#patrolDesk']
  const visible=e=>e.checkVisibility()&&e.getBoundingClientRect().width>0
  const boxes=[]
  for(const sel of regions){
    const e=q(sel)
    if(!visible(e))continue
    const r=e.getBoundingClientRect()
    for(const [other,b] of boxes)if(r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)overlap.push([sel,other])
    boxes.push([sel,r])
  }
  for(const b of g.querySelectorAll('button:enabled')){
    if(!visible(b))continue
    const id=b.id||b.dataset.act||b.dataset.helmEdit||b.innerText,r=b.getBoundingClientRect()
    if(r.left<-.5||r.top<-.5||r.bottom>innerHeight+.5||r.right>innerWidth+.5)outside.push(id)
    if(!b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))blocked.push(id)
  }
  return {shell,blocked,outside,overlap,clock:q('#clock').innerText,paused:q('[data-act=pause]').classList.contains('active'),
    task:q('#patrolTaskNow').innerText,orders:['heading','speed','depth'].map(k=>q('#'+k).value),
    helm:[...g.querySelectorAll('[data-helm-edit]')].filter(visible).map(e=>e.dataset.helmEdit),
    stations:visible(q('#stationsToggle')),desk:q('#patrolDesk').dataset.page}
}
try{
  const sizes=process.argv.includes('--compact')?[[760,600,120],[768,720,120],[799,720,100]]:
    process.argv.includes('--small')?[[800,600,120],[899,720,100]]:[[900,600,120],[959,720,100]]
  for(const [width,height,scale] of sizes){
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    await p.goto(url)
    await p.click('#newPatrol')
    await p.click('[data-act=ocean]')
    await p.waitForSelector('#game.exterior #sea:visible')
    assert.ok(!await p.isVisible('[data-act=pause].active'))
    await press('Space')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const start=await p.evaluate(inspect)
    for(const view of ['exterior','chart']){
      if(view==='chart'){await press('v');await p.waitForSelector('#game:not(.exterior) #map:visible')}
      if(view==='chart'&&start.shell&&width<900){
        await p.locator('#patrolTaskNow').press('Enter')
        const desk=await p.locator('#patrolDesk').boundingBox()
        // At launch the East exit circle extends about 54px right of center.
        assert.ok(desk.x>=width/2+60,'Orders covers the starting exit marker')
        await p.screenshot({path:out+'/'+width+'-chart-orders.jpg',quality:88})
        await press('Escape')
      }
      for(const stage of ['play','stations','back']){
        if(stage!=='play'&&!start.stations)break
        if(stage==='stations')await p.locator('#stationsToggle').press('Enter')
        if(stage==='back')await press('Escape')
        const state=await p.evaluate(inspect),name=[width,view,stage].join('-')
        report.runs.push({name,width,height,scale,...state})
        assert.deepEqual(state.orders,start.orders)
        assert.equal(state.clock,start.clock)
        assert.ok(state.paused)
        if(!state.shell||!state.task||!state.stations||state.helm.length!==3||state.blocked.length||state.outside.length||state.overlap.length)report.losses.push(name)
        if(stage==='stations')assert.equal(state.desk,'Stations')
        if(stage==='back')assert.ok(await p.locator('#stationsToggle').evaluate(e=>e===document.activeElement))
        if(stage!=='back')await p.screenshot({path:out+'/'+name+'.jpg',quality:88})
      }
    }
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
