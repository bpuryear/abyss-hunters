// BUILD=/tmp/dh2.html OUT=/tmp/pilot-history-old node tools/pilot-history.mjs --baseline
// OUT=/tmp/pilot-history-new node tools/pilot-history.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/pilot-history'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const viewport={width:Number(process.env.WIDTH||960),height:Number(process.env.HEIGHT||540)},scale=120
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viaOrders=process.argv.includes('--orders')
const report={baseline,viaOrders,viewport,scale,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}

function inspect(){
  const q=s=>document.querySelector(s),task=q('#patrolTaskNow'),clock=q('#clock')
  function readable(el){
    const range=document.createRange()
    range.selectNodeContents(el)
    const lines=[...range.getClientRects()].filter(r=>r.width>0)
    return lines.length>0&&lines.every(r=>r.top>=0&&r.bottom<=innerHeight&&
      [r.left+1,r.right-1].every(x=>el.contains(document.elementFromPoint(x,r.y+r.height/2))))
  }
  return {time:clock.innerText.slice(0,5),paused:!!q('[data-act=pause].active'),shell:q('#game').classList.contains('patrolShell'),
    task:task.checkVisibility()?task.innerText:'',taskVisible:readable(task),clockVisible:readable(clock),
    next:q('#nextChange').innerText,hint:q('#hintText').innerText,objective:q('#objective').innerText,
    mode:q('#helmMode').textContent,helm:['heading','speed','depth'].map(id=>q('#'+id).value),
    focus:document.activeElement.id||document.activeElement.dataset.act||document.activeElement.tagName,
    ring:document.activeElement.matches(':focus-visible'),
    focusVisible:readable(document.activeElement),
    dialog:q('#panel').open?q('#panel').innerText:'',
    modal:q('#panel').open,view:q('#game').classList.contains('exterior')?'sea':'chart'}
}
try{
  for(const [duty,raw] of [
    ['slot','[11,1987,59,[[0,"slot",0,"auto"]],3933293969]'],
    ['exchange','[12,70019,59,[[0,"exchange",0,"auto"]],3581666811]']
  ]){
    assert.equal(decodeBattle(raw).state.time,59)
    const run={duty,raw,events:[]}
    report.runs.push(run)
    const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[{origin:new URL(url).origin,
      localStorage:[{name:'abyss.single.1',value:raw},{name:'options',value:JSON.stringify({scale})}]}]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const start=new Date('2026-01-01'),tick=ms=>p.clock.fastForward(ms),press=key=>p.keyboard.press(key)
    const state=()=>p.evaluate(inspect),storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    await p.clock.install({time:start})
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.clock.pauseAt(new Date(+start+60000))
    const before=await storage()
    await p.locator('#home [data-act=continueBattle]').press('Enter')
    async function capture(stage,time,modal=false){
      await tick(100)
      const data=run[stage]=await state()
      console.log(duty,stage,data.time,data.task||data.objective,data.focus,data.helm,data.hint)
      await p.screenshot({path:out+'/'+duty+'-'+stage+'.jpg',quality:90})
      assert.equal(data.time,time)
      assert.ok(data.paused&&data.modal===modal)
      assert.equal(data.helm[2],run.restore.helm[2])
      assert.equal(data.helm[1],duty==='slot'&&['booked','exterior','chart'].includes(stage)?'0':'16')
      assert.deepEqual(await storage(),before)
      if(!modal&&(!data.shell||!data.taskVisible||!data.clockVisible))report.losses.push(duty+' '+stage+' task or clock missing or clipped')
      await tick(500)
      const held=await state()
      assert.equal(held.time,time)
      assert.deepEqual(held.helm,data.helm)
      return data
    }
    async function reach(target){
      for(let i=0;i<24;i++){
        const prior=await state()
        if(prior.time===target)return
        assert.ok(prior.paused&&!prior.modal&&prior.time<target)
        await press('n')
        let now=await state()
        for(let j=0;j<12&&!now.paused&&!now.modal;j++){
          await tick(1000)
          now=await state()
        }
        run.events.push({clock:now.time,hint:now.hint})
        assert.ok(now.paused&&now.time>prior.time&&now.time<=target,JSON.stringify(now))
      }
      assert.fail('No dispatch at '+target)
    }
    async function choose(stage,time,button){
      const offer=await capture(stage,time,true)
      assert.equal(offer.focus,baseline?'close':'panelTitle')
      if(!offer.focusVisible)report.losses.push(duty+' '+stage+' opening focus clipped')
      assert.ok(offer.ring)
      if(!baseline){
        assert.ok(await p.locator('#panel').evaluate(el=>el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1))
        await press('Enter')
        await tick(100)
        const neutral=await state()
        assert.equal(neutral.focus,offer.focus)
        assert.equal(neutral.dialog,offer.dialog)
        assert.deepEqual(neutral.helm,offer.helm)
      }
      if(time==='02:00')assert.match(offer.dialog,/16:45 → 14:45/)
      await press('Escape')
      await tick(50)
      const scene=await capture(stage+'Inspect',time)
      assert.deepEqual(scene.helm,offer.helm)
      if(viaOrders){
        await p.locator('#patrolTaskNow').press('Enter')
        await tick(100)
        await p.locator('#deskBody [data-act=changeLane]').press('Enter')
      }else await press('Space')
      await tick(1000)
      const reopened=await capture(stage+'Reopen',time,true)
      assert.equal(reopened.dialog,offer.dialog)
      assert.equal(reopened.focus,offer.focus)
      const target=p.locator('#slotOffer [data-act='+button+']:focus-visible')
      for(let i=0;i<8&&!await target.count();i++)await press('Tab')
      assert.ok(await target.count())
      const selected=await capture(stage+'Focus',time,true)
      assert.equal(selected.focus,button)
      assert.ok(await target.evaluate(el=>{
        const r=el.getBoundingClientRect()
        return [r.top+1,r.bottom-1].every(y=>el.contains(document.elementFromPoint(r.x+r.width/2,y)))
      }))
      await press('Enter')
      if(viaOrders){
        await tick(100)
        const locked=await state()
        run[stage+'Lock']=locked
        assert.equal(locked.focus,'deskClose')
        assert.ok(locked.focusVisible)
        await press('Escape')
      }
    }
    const restored=await capture('restore','00:59')
    const exchange=duty==='exchange'
    await reach('01:00')
    await choose('offer','01:00',exchange?'northSlot':'outerSlot')
    const booked=await capture('booked','01:00')
    if(exchange){
      await reach('02:00')
      await choose('review','02:00','outerSlot')
    }
    const time=exchange?'02:00':'01:00'
    const end=exchange?await capture('switched',time):booked
    await press('v')
    const sea=await capture('exterior',time)
    assert.equal(sea.view,'sea')
    await press('v')
    const chart=await capture('chart',time)
    assert.equal(chart.view,'chart')
    for(const frame of [sea,chart]){
      assert.deepEqual(frame.helm,end.helm)
      assert.equal(frame.task,end.task)
    }
    if(!baseline){
      assert.match(restored.task,/01:00/)
      assert.match(booked.task,exchange?/East/i:/Within 900 m at 03:00/i)
      if(exchange)assert.match(end.task,/West/i)
      else assert.match(end.next,/Bergen/i)
      await p.locator('#patrolTaskNow').press('Enter')
      await tick(100)
      run.orders=await p.locator('#deskBody').innerText()
      console.log(run.orders)
      await p.screenshot({path:out+'/'+duty+'-orders.jpg',quality:90})
      assert.doesNotMatch(run.orders,/West exit · West exit|East exit/i)
      assert.ok(await p.locator('#deskBody [data-act=changeLane]').isDisabled())
      assert.match(run.orders,/Booked · West exit · By 20:15 · Hold 12 s/i)
      await press('Escape')
      assert.deepEqual(await storage(),before)
      for(const result of [booked,end])assert.ok(result.ring&&result.focus!=='BODY')
    }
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
