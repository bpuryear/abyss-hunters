// BUILD=/tmp/choice-before.html OUT=/tmp/ct-old node tools/crew-timeout.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/crew-timeout'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[]}

async function check(open,target,tools=false){
  const viewport=open?{width:960,height:tools?480:600}:{width:1280,height:720},scale=open?120:100
  const offered=target==='patch'||target==='declinePatch'
  const expected=offered?(open?'deskClose':'stationsToggle'):target
  const run={tools,viewport,scale,open,target,expected}
  report.runs.push(run)
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  if(baseline&&!await p.isVisible('#training'))await p.click('#newPatrol')
  for(const selector of ['#training','[data-act=crewDrill]'])await p.click(selector)
  await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  await p.keyboard.press('Escape')
  await tick(100)
  assert.ok(await p.isVisible('#game.patrolShell #map'))
  assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
  async function state(){
    return p.evaluate(()=>{
      const q=s=>document.querySelector(s),focus=document.activeElement,r=focus.getBoundingClientRect()
      return {time:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
        desk:q('#patrolDesk:not([hidden])')?.dataset.page??null,
        focus:focus.dataset.act||focus.id||focus.tagName,
        hit:focus.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
        visible:focus.matches(':focus-visible'),outline:getComputedStyle(focus).outline,
        offer:q('#crewCall button').checkVisibility()?q('#crewTask').innerText:null,
        orders:['heading','speed','depth'].map(id=>+q('#'+id).value),
        saves:[Object.entries(localStorage).filter(([k])=>k!=='options'),Object.entries(sessionStorage)]}
    })
  }
  async function capture(name){
    const data=run[name]=await state()
    await p.screenshot({path:out+'/'+(tools?'tools':open?'open':'closed')+'-'+target+'-'+name+'.jpg',quality:77})
    return data
  }
  const start=run.start=await state()
  assert.equal(start.time,'03:03')
  assert.ok(start.paused)
  assert.match(start.offer,/Decide in 12s/)
  await p.keyboard.press('Space')
  if(open)await p.click('#stationsToggle')
  if(tools)await p.getByText('Chart tools',{exact:true}).click()
  // Traverse real Tab stops with simulation time held fixed, without activating the offer.
  for(let i=0;i<40&&!await p.isVisible('[data-act='+target+']:focus');i++)await p.keyboard.press('Tab')
  if(tools){
    run.scroll=await p.evaluate(()=>{
      const desk=document.getElementById('patrolDesk')
      desk.scrollTop=desk.scrollHeight
      return desk.scrollTop
    })
    assert.ok(run.scroll>50)
  }
  const focused=await state()
  assert.equal(focused.focus,target)
  assert.equal(focused.time,start.time)
  for(let i=0;i<11;i++)await tick(1000)
  const before=await capture('before')
  assert.equal(before.time,'03:14')
  assert.equal(before.focus,target)
  assert.match(before.offer,/Decide in 1s/)
  await tick(1000)
  await tick(50)
  const after=await capture('expired')
  console.log(open?'open':'closed',target,before.time,after.time,after.focus)
  assert.equal(after.time,'03:15')
  assert.equal(after.offer,null)
  await tick(1000)
  const next=run.next=await state()
  assert.equal(next.time,'03:16')
  for(const s of [focused,before,after,next]){
    assert.equal(s.desk,tools?'Tools':open?'Stations':null)
    assert.equal(s.paused,false)
    assert.deepEqual(s.orders,start.orders)
    assert.deepEqual(s.saves,start.saves)
  }
  if(!baseline||!offered){
    assert.equal(after.focus,expected)
    assert.equal(next.focus,expected)
    assert.ok(after.hit&&after.visible)
    assert.match(after.outline,/solid [2-9]px/)
  }
  await p.close()
}
try{
  for(const open of [false,true]){
    for(const target of ['declinePatch','patch',open?'supportDeck':'rate'])await check(open,target)
  }
  await check(true,'declinePatch',true)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
