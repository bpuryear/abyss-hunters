// BUILD=/tmp/ocean179.html OUT=/tmp/archive-ocean-old node tools/archive-ocean.mjs --baseline
// OUT=/tmp/archive-ocean-new node tools/archive-ocean.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const raw='[2,0,359,[[0,"ocean",0],[352,"support",0],[359,"pump",null]],4097739365]'
const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/archive-ocean'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const [width,height,scale] of [[960,540,120],[1280,720,100]]){
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:"abyss.single.1",value:raw},{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const run={width,height,scale}
    report.runs.push(run)
    const shot=name=>p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:90})
    const press=k=>p.keyboard.press(k)
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    const desk=p.locator('#patrolDesk')
    async function capture(stage){
      const data=run[stage]=await p.evaluate(()=>{
        const q=s=>document.querySelector(s),f=document.activeElement
        const buttons=['#stationsToggle','#patrolTaskNow','#deskClose','[data-act=guide]','[data-act=waypoint]','[data-act=supportDeck]','#allLog [data-time]','#reportSearch','#crewRecord tbody tr']
        const controls={}
        for(const sel of buttons){
          const b=q(sel)
          if(!b?.checkVisibility())continue
          const r=b.getBoundingClientRect()
          controls[sel]={text:b.innerText,visible:r.x>=0&&r.right<=innerWidth&&r.y>=0&&r.bottom<=innerHeight&&
            [r.top+1,r.bottom-1].every(y=>b.contains(document.elementFromPoint(r.x+r.width/2,y))),enabled:!b.disabled}
        }
        return {shell:q('#game').classList.contains('patrolShell'),compact:q('#helm').classList.contains('compact'),
          time:q('#clock').innerText,paused:!!q('[data-act=pause].active'),sea:q('#game').classList.contains('exterior'),
          helm:['heading','speed','depth'].map(id=>q('#'+id).value),mode:q('#helmMode').textContent,
          crew:q('#crewRecord')?.innerText,support:q('#supportTitle').textContent,
          desk:q('#patrolDesk').hidden?'':q('#patrolDesk').dataset.page,orders:q('#orderDetails').innerText,
          focus:f.id||f.dataset.act||f.tagName,ring:f.matches(':focus-visible'),controls}
      })
      assert.ok(data.paused&&data.time.startsWith('05:59'))
      assert.deepEqual(data.helm,run.chart.helm)
      assert.deepEqual(await storage(),before)
      await shot(stage)
      return data
    }
    function checkControl(data,sel){
      const control=data.controls[sel]
      if(!control?.visible||!control.enabled)report.losses.push(width+' '+data.desk+' unavailable '+sel)
    }
    async function close(key,focus){
      await press(key)
      assert.ok(await desk.isHidden())
      assert.ok(await p.locator('#'+focus+':focus-visible').count())
    }
    async function stations(){
      await p.locator('#stationsToggle').press('Enter')
      assert.ok(await p.locator('#deskClose:focus-visible').count())
    }
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const before=await storage()
    assert.equal(before['abyss.single.1'],raw)
    await p.locator('#home [data-act=continueBattle]').press('Enter')
    await p.waitForSelector('#game [data-act=pause].active')
    const chart=await capture('chart')
    console.log(width,chart)
    assert.ok(!chart.sea)
    assert.match(chart.support,/Water hold/i)
    if(!chart.shell||!chart.compact)report.losses.push(width+' no compact shell')
    if(chart.shell){
      for(const sel of ['#stationsToggle','#patrolTaskNow'])checkControl(chart,sel)
      await p.locator('#patrolTaskNow').press('Enter')
      const orders=await capture('orders')
      assert.equal(orders.desk,'Orders')
      assert.match(orders.orders,/East exit.*West exit.*Workshop blocked/s)
      checkControl(orders,'[data-act=guide]')
      await close('Escape','patrolTaskNow')
      await stations()
      await desk.getByText('Chart tools',{exact:true}).press('Enter')
      const tools=await capture('tools')
      assert.equal(tools.desk,'Tools')
      checkControl(tools,'[data-act=waypoint]')
      await close('Escape','stationsToggle')
      await stations()
      const rows=await capture('stations')
      assert.equal(rows.desk,'Stations')
      checkControl(rows,'#deskClose')
      await close('Enter','stationsToggle')
      await stations()
      for(let i=0;i<14&&!await p.locator('#deskBody [data-act=supportDeck]:focus-visible').count();i++)await press('Tab')
      assert.ok(await p.locator('#deskBody [data-act=supportDeck]:focus-visible').count())
      checkControl(await capture('supportFocus'),'[data-act=supportDeck]')
      await press('Enter')
    }else await press('Shift+d')
    await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
    await capture('support')
    await press('Escape')
    await p.waitForSelector('#panel',{state:'hidden'})
    if(await desk.isVisible())await close('Escape','stationsToggle')
    await press('k')
    await p.waitForSelector('#crewRecord')
    const watch=await capture('watch')
    assert.match(watch.crew,/Workshop.*Held/i)
    checkControl(watch,'#crewRecord tbody tr')
    checkControl(watch,'#allLog [data-time]')
    await press('/')
    assert.ok(await p.locator('#reportSearch:focus-visible').count())
    checkControl(await capture('search'),'#reportSearch')
    await press('Tab')
    const reportRow=await capture('report')
    assert.ok(await p.locator('#allLog [data-time]:focus-visible').count())
    checkControl(reportRow,'#allLog [data-time]')
    await p.locator('#crewRecord [data-prev-crew]').press('Enter')
    const past=await capture('past')
    assert.match(past.crew,/Crew 05:55.*Workshop.*Held/s)
    checkControl(past,'#crewRecord tbody tr')
    await press('Escape')
    await press('v')
    await p.waitForSelector('#game.exterior')
    const sea=await capture('exterior')
    assert.ok(sea.sea)
    if(chart.shell){
      await stations()
      await capture('outsideStations')
      await close('Escape','stationsToggle')
    }
    await press('v')
    await p.waitForSelector('#game:not(.exterior)')
    const back=await capture('return')
    assert.equal(back.mode,chart.mode)
    assert.equal(back.sea,false)
    run.storageUnchanged=true
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
