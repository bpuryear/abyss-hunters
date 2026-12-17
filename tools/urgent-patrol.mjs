// BUILD=dist/Abyss.html OUT=results/urgent-patrol node tools/urgent-patrol.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/urgent-patrol'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
const key='abyss.single.1',raw='[95,28,490,[[0,"ocean199-2",0,"manual"]],1576797068]'
try{
  for(const [width,height,scale] of [[1280,720,100],[1440,900,120],[1920,1080,120]]){
    const run={width,height,scale,steps:[]}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:raw},{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const start=new Date('2026-01-01'),press=k=>p.keyboard.press(k)
    await p.clock.install({time:start})
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.locator('[data-act=continueBattle]').press('Enter')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.pauseAt(new Date(+start+60000))
    async function sample(stage){
      const state=await p.evaluate(key=>{
        const q=s=>document.querySelector(s),hint=q('#hint'),text=q('#hintText'),r=hint.getBoundingClientRect()
        const free=['#helm','#top .stations','#top .timer','#patrolDesk'].every(sel=>{
          const b=q(sel).getBoundingClientRect()
          return r.right<=b.left||r.left>=b.right||r.bottom<=b.top||r.top>=b.bottom
        })
        return {hint:text.innerText,visible:hint.checkVisibility(),symbol:getComputedStyle(text,'::before').content,free,lines:Math.round(text.getBoundingClientRect().height/parseFloat(getComputedStyle(text).lineHeight)),
          fits:hint.scrollWidth<=hint.clientWidth+1,clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
          orders:['heading','speed','depth'].map(k=>q('#'+k).value),journal:localStorage.getItem(key),focus:document.activeElement.id,
          measure:q('[data-act=measure]').getAttribute('aria-pressed'),distance:q('#measureLength').textContent}
      },key)
      run.steps.push({stage,...state})
      if(!baseline)assert.equal(state.symbol.includes('⚠'),stage!=='pump')
      console.log(width,stage,state.clock,state.hint.replaceAll('\n',' / '),state.focus,state.lines)
      assert.deepEqual(state.orders,run.steps[0].orders)
      assert.equal(state.journal,raw)
      assert.equal(state.clock,['event','pump'].includes(stage)?'08:41':'08:10')
      assert.equal(state.paused,stage!=='seek')
      const warning=stage==='event'?'Water 17% rising':stage==='pump'?'Water 17% falling':'Water 12% rising'
      if(!state.visible||!state.hint.startsWith(warning)||!state.free||!state.fits||state.lines>2)report.losses.push([width,stage])
      if(width===1440&&['second','seek','event','coast'].includes(stage))await p.screenshot({path:out+'/'+stage+'.jpg',quality:90})
      return state
    }
    await sample('restored')
    await p.locator('#stationsToggle').press('Enter')
    await p.getByRole('button',{name:'Chart tools',exact:true}).press('Enter')
    await p.locator('[data-act=measure]:visible').press('Enter')
    await p.clock.fastForward(50)
    assert.match((await sample('first')).hint,/Mark A/)
    await press('Enter')
    await press('ArrowRight')
    await p.clock.fastForward(50)
    assert.match((await sample('second')).hint,/Mark B/)
    await press('Enter')
    await p.clock.fastForward(50)
    const done=await sample('distance')
    assert.ok(done.distance)
    await press('Escape')
    await p.clock.fastForward(50)
    assert.equal((await sample('cancel')).measure,'false')
    await press('n')
    assert.match((await sample('seek')).hint,/N to stop/)
    await press('n')
    await sample('stopped')
    await press('k')
    await p.waitForSelector('#watchHistory')
    run.history=await p.innerText('#allLog')
    await press('Escape')
    await p.waitForSelector('#panel',{state:'hidden'})
    await sample('returned')
    await p.locator('#stationsToggle').press('Enter')
    await p.getByRole('button',{name:'Chart tools',exact:true}).press('Enter')
    await p.locator('[data-act=coast]:visible').press('Enter')
    await press('Escape')
    await p.clock.fastForward(50)
    await p.waitForSelector('#map.overview')
    await sample('coast')
    await press('Home')
    await p.clock.fastForward(50)
    await press('n')
    for(let i=0;i<80&&!await p.locator('[data-act=pause].active').count();i++)await p.clock.fastForward(250)
    const event=await sample('event')
    assert.ok(event.clock!=='08:10'&&!event.hint.includes('N to stop'))
    assert.match(event.hint,/Bergen near West exit/)
    assert.equal(run.history.match(/Flooding/g)?.length,1)
    await press('b')
    const pump=await sample('pump')
    assert.ok(!pump.hint.includes('rising'))
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
