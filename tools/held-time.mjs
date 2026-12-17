// BUILD=dist/Abyss.html OUT=results/held-time node tools/held-time.mjs [--baseline] [--assignment|--transitions|--resize]
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

// Same opening as watch-pair, stopped on Petrel's damage report.
const [,seed,,inputs]=JSON.parse(await readFile('docs/evidence/core85/checkpoint85.txt','utf8'))

function checksum(text){
  let n=2166136261
  for(let i=0;i<text.length;i++)n=Math.imul(n^text.charCodeAt(i),16777619)
  return n>>>0
}
function opening(time,manual=false){
  const journal=inputs.filter(row=>row[0]===0)
  if(time===72)journal.push([36,'fire',null])
  if(manual)journal.push([time,'divert',null],[time,'guide',null],[time,'select','C06'])
  const packet=[52,seed,time,journal]
  return JSON.stringify([...packet,checksum(JSON.stringify(packet))])
}
const raw=opening(36)
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/held-time'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const url='http://localhost/play'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,raw,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),errors:[],runs:[]}
const sizes=[[1440,900],[1280,720],[1366,768],[1920,1080]]
async function open(scale,reduceMotion=true,save=raw,viewport={width:1440,height:900}){
  const options={muted:true,reduceMotion,scale}
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'abyss.single.1',value:save},{name:'options',value:JSON.stringify(options)}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await p.locator('[data-act=continueBattle]').press('Enter')
  await p.waitForSelector('[data-act=pause].active')
  await p.keyboard.press('c')
  if(reduceMotion)await p.keyboard.press('Home')
  await p.clock.fastForward(200)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  return p
}

function layout(){
  const q=s=>document.querySelector(s)
  const bar=q('#top'),clock=q('#clock'),range=document.createRange()
  range.selectNodeContents(clock)
  const text=range.getBoundingClientRect(),box=clock.getBoundingClientRect()
  const oneLine=range.getClientRects().length===1&&text.left>=box.left-1&&text.right<=box.right+1&&
    text.right<=innerWidth&&text.top>=0&&text.bottom<=bar.getBoundingClientRect().bottom
  function button(el){
    const {left,right,top,bottom,width,height}=el.getBoundingClientRect()
    const x=left+width/2,y=top+height/2
    return {left,right,x,y,label:el.innerText,visible:width>0&&height>0,
      reachable:left>=0&&right<=innerWidth&&top>=0&&bottom<=innerHeight&&
        !el.disabled&&el.contains(document.elementFromPoint(x,y))&&el.scrollWidth<=el.clientWidth+1}
  }
  const active=q('[data-rate].active'),cycle=button(q('[data-act=rate]'))
  const selected=cycle.visible?cycle:button(active)
  return {width:bar.clientWidth,content:bar.scrollWidth,clock:clock.innerText,oneLine,font:getComputedStyle(clock).fontSize,
    focus:document.activeElement.dataset.act||document.activeElement.dataset.rate||document.activeElement.id||document.activeElement.tagName,
    event:q('[data-act=watchEvent]').innerText,paused:q('[data-act=pause]').classList.contains('active'),
    rate:+active.dataset.rate,selected,cycle:cycle.visible,last:button(q('[data-rate="32"]')).left,
    pause:button(q('[data-act=pause]')),next:button(q('[data-act=nextEvent]')),
    controls:[...document.querySelectorAll('[data-rate]')].map(button)}
}

async function check(scale,target){
  const p=await open(scale)
  const press=k=>p.keyboard.press(k)
  const run={scale,target,steps:[]}
  report.runs.push(run)
  const shot=async name=>{
    const file=scale+'-'+target+'-'+name+'.jpg'
    await p.screenshot({path:out+'/'+file,quality:90})
    return file
  }
  async function read(stage,rate){
    const s=await p.evaluate(layout)
    s.stage=stage
    run.steps.push(s)
    assert.equal(s.clock,'00:36 / 22:00')
    assert.equal(s.paused,true)
    assert.match(s.event,/Petrel · Damaged/)
    assert.equal(s.rate,rate)
    assert.equal(s.selected.label,rate+'×')
    if(!baseline){
      assert.equal(s.width,s.content)
      assert(s.oneLine&&s.selected.visible&&s.selected.left>=0&&s.selected.right<=s.width)
      // The Watch dialog makes the background inert until Escape.
      if(stage==='watch')return s
      assert(s.pause.reachable&&s.next.reachable&&s.selected.reachable,stage)
      if(!s.cycle)assert(s.controls.every(b=>b.reachable))
    }
    return s
  }
  const rates=[1,2,4,8,16,32]
  if(target===32){
    for(let i=1;i<rates.length;i++)await press('t')
    const initial=await read('initial',32)
    for(const [index,[width,height]] of [...sizes,sizes[0]].entries()){
      await p.setViewportSize({width,height})
      await p.clock.fastForward(500)
      const s=await read('resize',32)
      console.log(scale,width,s.content,s.last,s.focus,s.font,s.selected.reachable)
      if(!baseline)assert.equal(s.focus,index===0?initial.focus:s.cycle?'rate':'32')
      assert.equal(s.event,initial.event)
      s.screen=await shot(index===sizes.length?'returned':width)
      for(const rate of rates){
        await press('t')
        await read('keyboard',rate)
      }
      for(const rate of rates){
        const b=s.cycle?s.selected:s.controls[rates.indexOf(rate)]
        if(baseline&&!b.reachable){
          run.steps.push({stage:'unreachable',width,rate})
          await press('t')
          await read('fallback',rate)
          continue
        }
        await p.mouse.click(b.x,b.y)
        await read('pointer',rate)
      }
    }
    await press('t')
    await read('return',1)
  }
  for(const rate of rates.slice(1,rates.indexOf(target)+1)){
    await press('t')
    await read('select',rate)
  }
  await press('k')
  await p.waitForSelector('#watchHistory')
  await p.clock.fastForward(1000)
  const watch=await read('watch',target)
  watch.back=await p.locator('#panel [data-act=close]').innerText()
  assert.match(watch.back,/Stay paused/i)
  assert.equal(watch.focus,'logClock')
  watch.screen=await shot('watch')
  await press('Escape')
  await p.clock.fastForward(1000)
  const back=await read('back',target)
  back.screen=await shot('back')
  await press('Space')
  await p.clock.fastForward(target===32?250:1000)
  const resumed=run.resumed=await p.evaluate(layout)
  console.log(scale,target,resumed.clock,resumed.rate,resumed.paused)
  assert.equal(resumed.paused,false)
  assert.equal(resumed.rate,target)
  assert.equal(resumed.clock,'00:'+(36+(target===32?8:target))+' / 22:00')
  await p.close()
}
// Both paths intentionally leave 32×. A toolbar resize must follow the
// simulation's actual rate, including after a new shot takes over.
async function transition(seek){
  const p=await open(120,seek)
  const press=k=>p.keyboard.press(k)
  async function sample(stage,rate,paused,clock){
    const s=await p.evaluate(layout)
    report.runs.push({stage,...s})
    assert.equal(s.clock,clock+' / 22:00')
    assert.equal(s.paused,paused)
    assert.equal(s.rate,rate)
    assert.equal(s.selected.label,rate+'×')
    assert.ok(s.selected.reachable&&s.oneLine)
    assert.equal(s.next.label,stage==='seeking'?'Stop run':'Next event')
    await p.screenshot({path:out+'/'+stage+'.jpg',quality:90})
  }
  if(seek){
    await press('n')
    await sample('seeking',32,false,'00:36')
    for(let i=0;i<45&&!await p.isVisible('[data-act=pause].active');i++)await p.clock.fastForward(500)
    await sample('stopped',1,true,'02:12')
  }else{
    for(let i=0;i<5;i++)await press('t')
    await sample('impact',32,true,'00:36')
    await press('Space')
    await p.clock.fastForward(200)
    await sample('aftermath',1,false,'00:41')
  }
  await p.setViewportSize({width:1920,height:1080})
  await p.clock.fastForward(100)
  await sample(seek?'stopped-wide':'aftermath-wide',1,seek,seek?'02:12':'00:41')
  await p.close()
}

async function resizeFocus(){
  const p=await open(120)
  for(let i=0;i<5;i++)await p.keyboard.press('t')
  await p.locator('#top [data-act=rate]').focus()
  for(let i=0;i<20;i++){
    const wide=i%2===0
    await p.setViewportSize(wide?{width:1920,height:1080}:{width:1440,height:900})
    await p.clock.fastForward(500)
    const {width,focus,rate,clock,paused,event,selected}=await p.evaluate(layout)
    report.runs.push({width,focus,rate,clock,paused,event})
    assert.equal(focus,wide?'32':'rate')
    assert.equal(rate,32)
    assert.equal(clock,'00:36 / 22:00')
    assert.ok(paused&&selected.reachable)
    assert.match(event,/Petrel · Damaged/)
  }
  await p.close()
}

async function assignment(width,height,scale,time,manual=false){
  const save=opening(time,manual)
  const p=await open(scale,true,save,{width,height})
  const run={width,height,scale,time,manual,save,steps:[]}
  report.runs.push(run)
  const press=k=>p.keyboard.press(k)
  await press('t')
  await press('t')
  async function sample(stage){
    const {clock,paused,rate,oneLine,selected}=await p.evaluate(layout)
    const state=await p.evaluate(()=>{
      const q=s=>document.querySelector(s),el=q('#liveLeg p')
      const range=document.createRange()
      range.selectNodeContents(el)
      const lines=[...range.getClientRects()]
      const fits=lines.length>0&&lines.every(r=>{
        if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)return false
        for(let a=el;a;a=a.parentElement){
          const box=a.getBoundingClientRect(),style=getComputedStyle(a)
          if(style.overflowX!=='visible'&&(r.left<box.left-1||r.right>box.right+1))return false
          if(style.overflowY!=='visible'&&(r.top<box.top-1||r.bottom>box.bottom+1))return false
        }
        return true
      })
      return {objective:el.innerText.replaceAll('\u00a0',' '),fits,lines:lines.length,
        helm:q('#helmOrder span').textContent,lane:q('.selectedExit small').textContent,
        orders:['heading','speed','depth'].map(id=>q('#'+id).value),
        unit:q('#unitList [aria-pressed=true] strong').textContent,save:localStorage.getItem('abyss.single.1')}
    })
    run.steps.push({stage,clock,paused,rate,oneLine,...state})
    assert.equal(clock,(time===72?'01:12':'00:'+time)+' / 22:00')
    assert.ok(paused&&oneLine)
    assert.equal(rate,4)
    assert.equal(selected.label,'4×')
    assert.equal(state.save,save)
    if(stage==='watch')return
    assert.ok(await p.isVisible('#sea')&&await p.isVisible('#liveLeg p')&&state.fits)
    assert.equal(state.helm,manual?'Manual helm':'Auto · East exit')
    assert.match(state.lane,manual?/◆ West exit/:/◆ East exit/)
    assert.equal(state.unit,manual?'Tern':'◆ Petrel')
    if(time===72)assert.match(state.objective,/^Step 2 of 2 · Petrel complete · East exit · .*hold inside for 12 s$/)
    else if(time===35||baseline)assert.equal(state.objective,'Step 1 of 2 · Hunt Petrel. Then stay in the '+(manual?'West':'East')+' exit for 12 s.')
    else assert.equal(state.objective,'Step 1 of 2 · Petrel damaged. Sink Petrel to unlock the exit hold.')
    return state
  }
  const before=await sample('before')
  await press('k')
  await p.waitForSelector('#watchHistory')
  await p.clock.fastForward(1000)
  await sample('watch')
  await press('Escape')
  await p.clock.fastForward(1000)
  assert.ok(!await p.isVisible('#watchHistory'))
  assert.deepEqual(await sample('back'),before)
  run.screen=width+'-'+time+(manual?'-manual':'')+'-back.jpg'
  await p.screenshot({path:out+'/'+run.screen,quality:90})
  console.log(run.screen,before.helm,before.objective)
  await p.close()
}

try{
  if(process.argv.includes('--assignment')){
    for(const size of [[1440,900,120],[1920,1080,100]]){
      for(const time of [36,35,41,72])await assignment(...size,time)
      await assignment(...size,36,true)
    }
  }else if(process.argv.includes('--resize'))await resizeFocus()
  else if(process.argv.includes('--transitions')){
    await transition(true)
    await transition(false)
  }else for(const scale of [120,100])for(const target of [32,1,4])await check(scale,target)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/held-time.json',JSON.stringify(report,null,2))
}
