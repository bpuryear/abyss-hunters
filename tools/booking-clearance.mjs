// BUILD=/tmp/space-old.html OUT=results/clearance-before node tools/booking-clearance.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/booking-clearance'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const raw='[19,8,210,[[0,"kelda155",4,"auto"]],1368948613]'
const sizes=[[900,600],[959,600],[960,600],[1150,720],[1151,720],[1152,720],[1280,720],[1440,720],[1920,720],[960,480]]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
function inspect(){
  const q=s=>document.querySelector(s),rect=s=>q(s).getBoundingClientRect()
  const desk=rect('#patrolDesk'),hint=rect('#hint'),close=q('#deskClose'),r=close.getBoundingClientRect()
  const f=document.activeElement,a=f.getBoundingClientRect()
  const ring=f.matches(':focus-visible')&&[a.top+2,a.bottom-2].every(y=>f.contains(document.elementFromPoint(a.x+a.width/2,y)))
  return {ring,page:q('#patrolDesk').dataset.page,clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
    orders:['heading','speed','depth'].map(k=>q('#'+k).value),message:q('#hintText').innerText,
    height:hint.height,bottom:innerHeight-desk.bottom,gap:hint.height?hint.top-desk.bottom:null,
    topGap:desk.top-rect('#top .timer').bottom,
    focus:document.activeElement.dataset.act||document.activeElement.id,close:close.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
}
try{
  for(const scale of [100,120]){
    const p=await browser.newPage({viewport:{width:960,height:600},storageState:{cookies:[],origins:[{origin:new URL(url).origin,
      localStorage:[{name:'options',value:JSON.stringify({scale})},{name:'abyss.single.1',value:raw}]}]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.addInitScript(()=>{window.layoutErrors=[];window.addEventListener('error',e=>window.layoutErrors.push(e.message))})
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const press=k=>p.keyboard.press(k)
    const settle=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    await p.locator('[data-act=continueBattle]:visible').press('Enter')
    await p.waitForSelector('#game.patrolShell')
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    const before=await storage()
    await p.locator('#patrolTaskNow').press('Enter')
    await settle()
    const initial=await p.evaluate(inspect)
    await p.locator('#patrolDesk [data-act=brief]').press('Enter')
    await p.locator('#panel [data-act=bookWatch]').press('Enter')
    await p.waitForSelector('#panel',{state:'hidden'})
    for(const [page,control] of [['Orders','#patrolTaskNow'],['Stations','#stationsToggle'],['Time','[data-act=rate]']]){
      if(!await p.isVisible('#patrolDesk'))await p.locator(control).press('Enter')
      for(const [width,height] of sizes){
        await p.setViewportSize({width,height})
        await settle()
        const state=await p.evaluate(inspect)
        const id=[page,width,height,scale].join('-')
        report.runs.push({id,...state})
        assert.equal(state.page,page)
        assert.match(state.message,/Arrival watch accepted/)
        assert.equal(state.clock,'03:30')
        assert.ok(state.paused)
        assert.deepEqual(state.orders,initial.orders)
        if(state.focus!==(page==='Orders'?'brief':'deskClose')||!state.ring||!state.close||state.topGap<0||state.gap==null||state.gap<7.99)report.losses.push(id)
        if(width===960&&height===600&&scale===120)await p.screenshot({path:out+'/'+page+'.jpg',quality:88})
      }
      await press('Escape')
      assert.ok(!await p.isVisible('#patrolDesk'))
    }
    await p.setViewportSize({width:960,height:600})
    await p.locator('#patrolTaskNow').press('Enter')
    await settle()
    const pause=p.locator('[data-act=pause]:visible')
    await pause.press('Space')
    await settle()
    await pause.press('Space')
    assert.ok(await p.isVisible('#patrolDesk'))
    await settle()
    const cleared=await p.evaluate(inspect)
    report.runs.push({id:'cleared-'+scale,...cleared})
    assert.ok(!cleared.message.includes('Arrival watch accepted'))
    assert.equal(cleared.bottom,initial.bottom)
    assert.deepEqual(cleared.orders,initial.orders)
    assert.deepEqual(await storage(),before)
    report.errors.push(...await p.evaluate(()=>window.layoutErrors))
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
