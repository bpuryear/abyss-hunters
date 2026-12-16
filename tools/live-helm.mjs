// BUILD=/tmp/pre-live-helm.html OUT=/tmp/live-before node tools/live-helm.mjs --baseline
// OUT=results/live-helm node tools/live-helm.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/live-helm'
const viewport={width:1280,height:720},url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'8 px grid, overlays temporarily hit-testable. Latin and numeric DOM tokens by visible center. Canvas content and CSS-generated text excluded. Exposed sea is a hit-test proxy, not pixel opacity.',
  stages:{},errors:[],losses:[]}

function sample(){
  const rule=document.createElement('style')
  rule.textContent='#game,#game *{pointer-events:auto!important}'
  document.head.append(rule)
  try{
    const root=document.querySelector('#game')
    const hits={},controls=[],words=[],numbers=[]
    const visible=el=>el.checkVisibility({opacityProperty:true,visibilityProperty:true})
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),range=document.createRange()
    for(let n=walker.nextNode();n;n=walker.nextNode()){
      const el=n.parentElement
      if(!visible(el))continue
      for(const match of n.data.matchAll(/\S+/g)){
        range.setStart(n,match.index)
        range.setEnd(n,match.index+match[0].length)
        const r=range.getBoundingClientRect()
        if(!r.width||!r.height)continue
        const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
        if(!hit||!(el.contains(hit)||hit.contains(el)||hit.matches('[data-helm-edit]')&&hit.parentElement.contains(el)))continue
        if(/[a-z]/i.test(match[0]))words.push(match[0])
        else if(/\d/.test(match[0]))numbers.push(match[0])
      }
    }
    for(const el of root.querySelectorAll('button,input,select,[role=button]')){
      const r=el.getBoundingClientRect()
      if(visible(el)&&r.width&&r.height&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth)
        controls.push(el.id||el.dataset.helmEdit||el.dataset.act||el.innerText)
    }
    let total=0
    for(let y=4;y<innerHeight;y+=8)for(let x=4;x<innerWidth;x+=8){
      const hit=document.elementFromPoint(x,y)
      const name=hit.id||hit.tagName
      hits[name]=(hits[name]||0)+1
      total++
    }
    return {total,hits,seaPercent:100*(hits.sea||0)/total,controls,words,numbers}
  }finally{rule.remove()}
}

function read(){
  const q=s=>document.querySelector(s)
  const shown=el=>!!el&&el.checkVisibility({visibilityProperty:true,opacityProperty:true})&&el.getClientRects().length>0
  const rect=el=>{
    const {left,top,right,bottom}=el.getBoundingClientRect()
    return {left,top,right,bottom}
  }
  const editor=[...document.querySelectorAll('#helm .control-line')].filter(shown)
  const boxes=editor.map(rect),collisions=[]
  const readings=['heading','speed','depth'].map(id=>{
    const actual=q('#'+id+'Val'),order=actual.closest('.instrument').querySelector('.ordered')
    for(const el of [actual,order].filter(shown)){
      const a=rect(el)
      if(boxes.some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))collisions.push(id)
    }
    return {id,actual:actual.innerText,box:rect(actual),pending:shown(order)?order.innerText:'',value:+q('#'+id).value}
  })
  const active=document.activeElement
  return {clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),rate:q('[data-rate].active').dataset.rate,
    readings,orders:readings.map(r=>r.value),editors:editor.map(el=>el.id),collisions,
    focus:active.dataset.helmEdit||active.getAttribute('aria-label')||active.id||active.dataset.act||active.tagName,ring:active.matches(':focus-visible'),
    direction:q('#lookDirection').textContent,visible:shown(q('#lookDirection')),
    hold:q('[data-act=holdView]').getAttribute('aria-pressed'),inset:shown(q('#map')),ribbon:shown(q('#viewRibbon b'))}
}

try{
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const press=k=>p.keyboard.press(k)
  const shot=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:90})
  const expect=(ok,message)=>{if(!ok)report.losses.push(message)}
  const sea=()=>p.waitForSelector('#game.exterior #sea:visible')
  async function state(name,capture=false){
    const now=report.stages[name]=await p.evaluate(read)
    if(capture)await shot(name)
    const open=report.stages.open
    assert.equal(now.clock,open.clock,name)
    assert.ok(now.paused&&now.rate==='1',name)
    assert.deepEqual(now.readings.map(r=>r.actual),open.readings.map(r=>r.actual),name)
    const shifted=now.readings.filter((r,i)=>Object.keys(r.box).some(k=>Math.abs(r.box[k]-open.readings[i].box[k])>1))
    expect(!shifted.length,name+' shifted '+shifted.map(r=>r.id).join(', '))
    expect(!now.collisions.length,name+' editor obscures '+now.collisions.join(', '))
    return now
  }
  await p.goto(url)
  if(await p.isVisible('#newPatrol'))await p.click('#newPatrol')
  await p.click('[data-act=ocean]')
  await sea()
  await p.mouse.move(1,1)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  report.live=await p.evaluate(read)
  assert.ok(!report.live.paused)
  await p.waitForFunction(t=>document.querySelector('#clock').innerText!==t,report.live.clock)
  await press('Space')
  await p.waitForSelector('[data-act=pause].active')
  const open=await state('open',true)
  assert.notEqual(open.clock,report.live.clock)
  expect(!open.inset&&!open.ribbon&&!open.visible,'Permanent camera display')
  const density=report.density=await p.evaluate(sample)
  assert.equal(density.total,14400)
  expect(density.controls.length<=10,'Exterior controls '+density.controls.length)
  expect(density.words.length<=25,'Exterior tokens '+density.words.length)
  expect(density.seaPercent>=90,'Sea coverage '+density.seaPercent)
  const orders=open.orders.slice()
  for(const [i,id] of ['heading','speed','depth'].entries()){
    const trigger=p.locator('[data-helm-edit='+id+']')
    await trigger.click()
    const range=p.locator('#'+id)
    assert.ok(await range.evaluate(el=>el===document.activeElement))
    await press('ArrowRight')
    orders[i]++
    const arrow=await state(id+'-arrow')
    assert.deepEqual(arrow.editors,[id+'Controls'])
    assert.deepEqual(arrow.orders,orders)
    assert.ok(arrow.readings[i].pending.includes(String(orders[i])))
    const r=await range.boundingBox()
    await p.mouse.click(r.x+r.width*.59,r.y+r.height/2)
    const pointer=await state(id+'-pointer',true)
    assert.notEqual(pointer.orders[i],orders[i])
    orders[i]=pointer.orders[i]
    assert.deepEqual(pointer.orders,orders)
    assert.ok(pointer.readings[i].pending.includes(String(orders[i])))
    await press('Escape')
    const closed=await state(id+'-closed')
    assert.deepEqual(closed.editors,[])
    assert.ok(await trigger.evaluate((el,baseline)=>{
      const reading=el.closest('.dial-head')
      return baseline?el===document.activeElement:
        reading===document.activeElement&&reading.role==='group'&&!!reading.ariaLabel
    },baseline))
    expect(closed.ring,id+' lacks return focus ring')
  }
  await p.click('#stationsToggle')
  await p.waitForSelector('#patrolDesk:visible')
  await state('stations',true)
  await press('Escape')
  await p.waitForSelector('#patrolDesk',{state:'hidden'})
  const pending=await state('pending',true)
  assert.deepEqual(pending.orders,orders)
  assert.ok(pending.readings.every(r=>r.pending))
  await p.mouse.move(540,300)
  await p.mouse.down()
  await p.mouse.move(770,340,{steps:3})
  await p.waitForTimeout(300)
  const drag=await state('orbit',true)
  await p.mouse.up()
  expect(drag.visible&&/\d+°/.test(drag.direction)&&drag.direction!==pending.direction,'Orbit direction missing or unchanged')
  await press('Shift+g')
  const held=await state('held',true)
  expect(held.hold==='true'&&held.visible&&/\d+°/.test(held.direction),'Held direction missing')
  await press('Shift+g')
  const released=await state('released')
  assert.equal(released.hold,'false')
  assert.deepEqual(released.orders,orders)
  if(!baseline){
    assert.equal(released.visible,false)
    assert.equal(released.direction,held.direction)
    await p.mouse.wheel(0,180)
    await press('g')
    const fixed=await state('fixed',true)
    assert.ok(fixed.visible)
    assert.equal(await p.getAttribute('#watch','data-camera'),'Fixed')
    await p.click('#stationsToggle')
    await p.getByRole('button',{name:'Camera',exact:true}).click()
    for(const action of ['inset','photo','holdView','pinCamera','resetView']){
      assert.ok(await p.locator('#deskBody [data-act='+action+']').isVisible(),action)
    }
    await p.click('#deskBody [data-act=resetView]')
    await p.waitForFunction(angle=>document.querySelector('#lookDirection').textContent===angle,open.direction)
    const reset=await state('reset',true)
    assert.equal(reset.visible,false)
    assert.equal(reset.focus,'stationsToggle')
    assert.equal(await p.getAttribute('[data-act=pinCamera]','aria-pressed'),'false')
    assert.deepEqual(reset.orders,orders)
    const camera=async()=>{
      await p.click('#stationsToggle')
      await p.getByRole('button',{name:'Camera',exact:true}).click()
    }
    await camera()
    await p.click('#deskBody [data-act=inset]')
    await p.click('#deskBody [data-act=wide]')
    await p.click('#deskClose')
    await press('Shift+g')
    await p.click('[data-helm-edit=speed]')
    const wide=await state('wide',true)
    assert.ok(wide.visible&&wide.inset)
    assert.deepEqual(wide.orders,orders)
    const map=await p.locator('#map').boundingBox()
    const cue=await p.locator('#watch').boundingBox()
    const scale=await p.locator('#speedControls').boundingBox()
    assert.ok(map.y>=cue.y+cue.height&&map.y+map.height<=scale.y,'Inset overlaps direction or editor')
    await press('Escape')
    await press('Shift+g')
    await camera()
    await p.click('#deskBody [data-act=wide]')
    await p.click('#deskBody [data-act=inset]')
    await p.click('#deskClose')
  }
  await press('k')
  await p.waitForSelector('#watchHistory:visible')
  await shot('watch')
  await press('Escape')
  await sea()
  await press('v')
  await p.waitForSelector('#game:not(.exterior) #map:visible')
  assert.deepEqual((await state('chart',true)).orders,orders)
  await press('v')
  await sea()
  assert.deepEqual((await state('back',true)).orders,orders)
  await press('Space')
  await p.waitForFunction(t=>!document.querySelector('[data-act=pause].active')&&document.querySelector('#clock').innerText!==t,open.clock)
  report.resumed=await p.evaluate(read)
  assert.deepEqual(report.resumed.orders,orders)
  await shot('resumed')
  assert.deepEqual(report.errors,[])
  console.log(density.words.length,density.controls.length,density.seaPercent,report.losses)
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
