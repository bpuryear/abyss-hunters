// BUILD=/tmp/close-before.html OUT=/tmp/pointer-old node tools/photo-pointer.mjs --baseline
// BUILD=/tmp/close-new.html OUT=/tmp/pointer-new node tools/photo-pointer.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/photo-pointer'
const url='http://localhost/play',key='abyss.single.1'
const raw='[95,1987,0,[[0,"ocean199-2",0,"manual"]],3303584804]'
const start={width:1280,height:900},small={width:960,height:600}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,start,small,scale:120,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Pointer travel in CSS px from Return through any wheel target to Close. One wheel action = 120 CSS px. Scripted path, not human search time.',
  errors:[],losses:[],path:[],wheelActions:0,travel:0}
try{
  const p=await browser.newPage({viewport:start,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:key,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const act=name=>p.locator('[data-act='+name+']:visible')
  const settle=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  const shot=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:90})
  const read=()=>p.evaluate(()=>{
    const q=sel=>document.querySelector(sel),desk=q('#patrolDesk')
    const measure=el=>{
      const {left,top,right,bottom,width,height}=el.getBoundingClientRect()
      const x=left+width/2,y=top+height/2
      return {left,top,right,bottom,x,y,hit:el.contains(document.elementFromPoint(x,y)),
        visible:!!width&&!!height&&[left+3,right-3].every(a=>[top+3,bottom-3].every(b=>el.contains(document.elementFromPoint(a,b))))}
    }
    return {heading:measure(q('#deskTitle')),close:measure(q('#deskClose')),desk:measure(desk),
      title:q('#deskTitle').innerText,scrollTop:desk.scrollTop,bodyScroll:q('#deskBody').scrollTop,
      held:q('[data-act=holdView]').getAttribute('aria-pressed'),bearing:q('#lookDirection').textContent,
      inset:q('#map').getClientRects().length>0,clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
      rate:q('[data-rate].active').dataset.rate,orders:['heading','speed','depth'].map(id=>q('#'+id).value)}
  })
  async function move({x,y},name){
    const last=report.path.at(-1)
    if(last)report.travel+=Math.hypot(x-last.x,y-last.y)
    report.path.push({name,x,y})
    await p.mouse.move(x,y)
  }
  await p.goto(url)
  await act('settings').click()
  await p.selectOption('#scale','120')
  await act('close').click()
  await act('continueBattle').click()
  await p.waitForSelector('[data-act=pause].active')
  await act('external').click()
  await p.waitForSelector('#game.patrolShell.exterior #sea:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),19.2)
  await p.click('#stationsToggle')
  await p.getByRole('button',{name:'Camera',exact:true}).click()
  await act('holdView').click()
  await p.waitForSelector('#lookDirection:visible')
  assert.match(await act('inset').innerText(),/Show chart/i)
  await act('inset').click()
  await p.waitForSelector('#map:visible')
  await settle()
  const before=report.before=await read()
  assert.ok(before.held==='true'&&before.inset&&before.paused)
  await shot('camera')
  await act('photo').click()
  await p.selectOption('#orbit','bow')
  assert.equal(await p.inputValue('#orbit'),'bow')
  await p.setViewportSize(small)
  await settle()
  await shot('bow')
  const r=await act('leavePhoto').boundingBox()
  const point={x:r.x+r.width/2,y:r.y+r.height/2}
  await move(point,'Return')
  await p.mouse.click(point.x,point.y)
  await p.waitForSelector('#game.patrolShell.exterior #patrolDesk:visible')
  await settle()
  const returned=report.returned=await read()
  await shot('returned')
  assert.match(returned.title,/Camera/i)
  if(!returned.heading.visible)report.losses.push('Camera heading clipped on return')
  if(!returned.close.visible||!returned.close.hit)report.losses.push('Close clipped on return')
  // Do not let locator scrolling repair the very failure we measure.
  let state=returned
  while(!state.close.hit&&report.wheelActions<8){
    if(!report.wheelActions)await move(state.desk,'Scroll inside Camera')
    await p.mouse.wheel(0,-120)
    report.wheelActions++
    await p.waitForTimeout(150)
    await settle()
    state=await read()
  }
  report.ready=state
  assert.ok(state.close.hit,'Close center unreachable after scrolling')
  await move(state.close,'Close')
  await shot('ready')
  await p.mouse.click(state.close.x,state.close.y)
  await p.waitForSelector('#patrolDesk',{state:'hidden'})
  await settle()
  report.closed=await read()
  await shot('closed')
  for(const snapshot of [returned,report.closed]){
    for(const k of ['held','bearing','inset','clock','paused','rate','orders'])assert.deepEqual(snapshot[k],before[k],k)
  }
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw)
  assert.deepEqual(report.errors,[])
  console.log(report.losses,report.wheelActions,report.travel)
  if(!baseline){
    assert.deepEqual(report.losses,[])
    assert.equal(report.wheelActions,0)
  }
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
