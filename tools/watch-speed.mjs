// BUILD=dist/Abyss.html OUT=results/watch-speed node tools/watch-speed.mjs
// --baseline records missing speed orders while retaining the replay and save checks.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/watch-speed',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const viewport={width:1440,height:900},scale=120,url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,scale,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],losses:[],passed:false}
try{
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01'),press=k=>p.keyboard.press(k),tick=ms=>p.clock.fastForward(ms)
  const enter=selector=>p.locator(selector+':visible').press('Enter')
  const save=()=>p.evaluate(k=>localStorage.getItem(k),key)
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await enter('#newPatrol')
  await enter('#home [data-act=ocean]')
  await p.waitForSelector('#game.exterior #sea:visible')
  await tick(100)
  await press('Space')
  await press('v')
  await p.waitForSelector('#game:not(.exterior) #map:visible')
  async function speed(target){
    await enter('#speedEdit')
    const initial=Number(await p.inputValue('#speed'))
    for(let i=0;i<Math.abs(target-initial);i++)await press(initial<target?'ArrowRight':'ArrowLeft')
    await press('Escape')
    assert.equal(Number(await p.inputValue('#speed')),target)
  }
  async function advance(seconds){
    await press('Space')
    for(let i=0;i<seconds;i++)await tick(1000)
    await press('Space')
  }
  async function sample(stage,now,time,order,expected){
    const row=await p.evaluate(()=>{
      const q=s=>document.querySelector(s),detail=q('.logDetails span'),box=detail.getBoundingClientRect()
      const latest=q('.logDetails button').getBoundingClientRect()
      const text=document.createRange()
      text.selectNodeContents(detail)
      const ink=[...text.getClientRects()]
      return {lines:new Set(ink.map(r=>r.top)).size,gap:latest.left-Math.max(...ink.map(r=>r.right)),clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),time:+q('#logClock').value,
        orders:['heading','speed','depth'].map(id=>+q('#'+id).value),focus:document.activeElement.id,
        detail:detail.innerText.replace(/\s+/g,' '),slider:q('#logClock').getAttribute('aria-valuetext'),
        depth:q('#watchReading output').innerText.replace(/\s+/g,' '),
        fits:box.width>0&&box.right<=latest.left&&box.bottom<=innerHeight&&detail.scrollWidth<=detail.clientWidth}
    })
    report.runs.push({stage,expected,...row})
    console.log(stage,row.clock,row.time,row.orders,row.detail,row.fits,row.lines,row.gap)
    await p.screenshot({path:out+'/'+stage+'.jpg',quality:88})
    assert.ok(row.paused)
    if(!row.fits||row.gap<0)report.losses.push(stage+' overflow')
    if(row.lines!==1)report.losses.push(stage+' wrapped')
    assert.equal(row.clock,'00:'+String(now).padStart(2,'0'))
    assert.equal(row.time,time)
    assert.equal(row.focus,'logClock')
    assert.deepEqual(row.orders,[36,order,38])
    assert.match(row.depth,/Actual 38 m.*Ordered 38 m/)
    assert.match(row.detail,/^\d+\.\d kn · .*036° · Water 0%$/)
    if(row.detail.split(' · ').slice(1,-2).join(' · ')!==expected)report.losses.push(stage)
    assert.equal(await save(),report.journal??null)
    return row.detail
  }
  await press('k')
  await sample('steady',0,0,9,'')
  await press('Escape')
  await speed(24)
  await advance(10)
  await press('k')
  const original=await sample('accelerating',10,10,24,'Order 24 kn')
  assert.equal(parseFloat(original),14)
  await press('Escape')
  await speed(16)
  await press('k')
  const pending=await sample('pending',10,10,16,'Pending 16 kn')
  assert.equal(parseFloat(pending),parseFloat(original))
  await press('ArrowLeft')
  const past=await sample('earlier',10,9,16,'Order 24 kn')
  await enter('#watchReading button')
  assert.equal(await sample('latest',10,10,16,'Pending 16 kn'),pending)
  await press('Escape')
  await advance(1)
  await press('k')
  const sampled=await sample('sample',11,11,16,'Order 16 kn')
  assert.equal(parseFloat(sampled),14.5)
  await press('ArrowLeft')
  assert.equal(await sample('previous',11,10,16,'Order 24 kn'),original)
  await press('Escape')
  await press('Escape')
  for(const action of ['saveLoad','saveBattle'])await enter('#panel [data-act='+action+']')
  await p.getByText('Battle saved',{exact:true}).waitFor()
  report.journal=await save()
  assert.ok(report.journal)
  await p.reload()
  await tick(100)
  if(await p.isVisible('#chooseSave'))await enter('#chooseSave')
  await enter('[data-act=continueBattle]')
  await p.waitForSelector('#game.patrolShell #map:visible')
  await press('k')
  assert.equal(await sample('reload',11,11,16,'Order 16 kn'),sampled)
  await press('ArrowLeft')
  await press('ArrowLeft')
  assert.equal(await sample('reload-earlier',11,9,16,'Order 24 kn'),past)
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=!report.losses.length
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
