// BUILD=/tmp/space-old.html OUT=/tmp/station-message-old node tools/station-message.mjs --baseline
// BUILD=/tmp/space-one.html OUT=/tmp/station-message-one node tools/station-message.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/station-message'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const raw='[19,8,210,[[0,"kelda155",4,"auto"]],1368948613]'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,raw,scale:120,sha256:createHash('sha256').update(body).digest('hex'),
  browser:browser.version(),runs:[],errors:[],losses:[]}

function inspect(){
  const q=s=>document.querySelector(s),desk=q('#patrolDesk'),list=q('#deskBody'),f=document.activeElement
  const hint=q('#hintText'),range=document.createRange()
  range.selectNodeContents(hint)
  const lines=[...range.getClientRects()].filter(r=>r.width)
  const box=e=>e.getBoundingClientRect(),d=box(desk),b=box(list),r=box(f)
  const visible=(e,a=box(e))=>a.width>0&&a.height>0&&a.left>=0&&a.right<=innerWidth&&
    [a.left+1,a.x+a.width/2,a.right-1].every(x=>[a.top+1,a.y+a.height/2,a.bottom-1].every(y=>
      e.contains(document.elementFromPoint(x,y))))
  // The booking text ignores pointer hits. Compare the drawn line boxes directly.
  const overlaps=a=>a.left<d.right&&a.right>d.left&&a.top<d.bottom&&a.bottom>d.top
  return {focus:f.id||f.dataset.act||f.innerText,ring:f.matches(':focus-visible')&&visible(f),
    clearance:list.contains(f)?Math.round(Math.min(r.top-b.top,b.bottom-r.bottom)):null,
    hint:hint.innerText,lines:lines.length,covered:lines.filter(overlaps).length,
    gap:lines.length&&d.height?Math.round(lines[0].top-d.bottom):null,close:visible(q('#deskClose')),
    scroll:list.scrollTop,maxScroll:list.scrollHeight-list.clientHeight,bodyHeight:list.clientHeight,
    time:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
    orders:['heading','speed','depth'].map(id=>q('#'+id).value)}
}
try{
  const p=await browser.newPage({viewport:{width:1280,height:720},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'abyss.single.1',value:raw},{name:'options',value:'{"scale":120}'}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(/ResizeObserver/i.test(m.text()))report.errors.push(m.text())})
  await p.addInitScript(()=>{
    window.resizeWarnings=[]
    window.addEventListener('error',e=>{
      if(/ResizeObserver/i.test(e.message))window.resizeWarnings.push(e.message)
    })
  })
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
  const press=k=>p.keyboard.press(k)
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const before=await storage()
  await p.locator('#home [data-act=continueBattle]').press('Enter')
  await p.waitForSelector('#game [data-act=pause].active')
  const start=await p.evaluate(inspect)
  await press('w')
  await p.locator('#panel [data-act=bookWatch]').press('Enter')
  await p.waitForSelector('#panel',{state:'hidden'})
  report.booked=await p.evaluate(inspect)
  assert.match(report.booked.hint,/Arrival watch accepted.*Pilot reserved/)
  const menu=p.locator('#deskBody [data-act=menu]'),toggle=p.locator('#stationsToggle')
  async function size(width,height){
    await p.setViewportSize({width,height})
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
  }
  for(const [width,height] of [[1280,720],[960,480],[900,600]]){
    const name=width+'x'+height,run={width,height,steps:[]}
    report.runs.push(run)
    async function check(stage,shot=true){
      const data=await p.evaluate(inspect)
      run.steps.push({stage,...data})
      assert.deepEqual(data.orders,start.orders)
      assert.ok(data.time==='03:30'&&data.paused)
      const lost=x=>report.losses.push(name+' '+stage+' '+x)
      if(!data.ring)lost('focus obscured')
      if(data.hint!==report.booked.hint||!data.lines||data.covered)lost('receipt obscured')
      if(stage!=='closed'&&!data.close)lost('Close hidden')
      if(shot)await p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:90})
      return data
    }
    await toggle.press('Enter')
    await p.waitForSelector('#patrolDesk[data-page=Stations]')
    await size(width,height)
    assert.equal((await check('open')).focus,'deskClose')
    const rows=await p.locator('#deskBody button:visible:enabled').count()
    for(let i=1;i<=rows;i++){
      await press('Tab')
      const last=await menu.evaluate(e=>e===document.activeElement)
      await check(last?'last':'tab'+i,last)
      if(last)break
    }
    assert.ok(await menu.evaluate(e=>e===document.activeElement))
    if(width===1280){
      await size(960,480)
      assert.equal((await check('shrink')).focus,'menu')
      await size(width,height)
      assert.equal((await check('grow')).focus,'menu')
    }
    await press('Enter')
    await p.waitForSelector('#panel[open] [data-act=saveLoad]:visible')
    await press('Escape')
    await p.waitForSelector('#panel',{state:'hidden'})
    assert.equal((await check('return')).focus,'menu')
    for(let i=1;i<=rows;i++){
      await press('Shift+Tab')
      if((await check('back'+i,false)).focus==='deskClose')break
    }
    assert.equal(run.steps.at(-1).focus,'deskClose')
    await press('Escape')
    assert.equal((await check('closed')).focus,'stationsToggle')
    assert.deepEqual(await storage(),before)
    run.storageUnchanged=true
    console.log(name,run.steps.filter(s=>['open','last','return'].includes(s.stage)).map(s=>[s.stage,s.scroll,s.maxScroll,s.gap,s.covered]))
  }
  report.resizeWarnings=await p.evaluate(()=>window.resizeWarnings)
  assert.deepEqual(report.resizeWarnings,[])
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
