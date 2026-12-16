// BUILD=/tmp/dispatch180.html OUT=/tmp/dispatch-return-old node tools/dispatch-return.mjs --baseline
// OUT=/tmp/dispatch-return-new node tools/dispatch-return.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/dispatch-return'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const extended=process.argv.includes('--extended')
const viewport=extended?{width:1152,height:720}:{width:960,height:540},scale=extended?100:120
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,scale,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}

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
    modal:q('#panel').open,view:q('#game').classList.contains('exterior')?'sea':'chart'}
}
try{
  // V6 waits for handover. V7 continues straight. Both have Auto helm and West selected.
  for(const [duty,raw] of extended?[
    ['berth','[9,159,59,[[0,"berth",1,"auto"],[0,"speed",0]],467564831]'],
    ['queue','[10,1987,59,[[0,"queue",1,"auto"]],2404498546]'],
    ['sealed-recall','[8,1,59,[[0,"sealed",1,"auto"]],2397125376]'],
    ['sealed-relief','[8,2,59,[[0,"sealed",1,"auto"],[0,"speed",0]],2595258696]']
  ]:[
    ['relief','[6,1987,59,[[0,"relief",1,"auto"],[0,"speed",0]],2824424760]'],
    ['recall','[7,1987,59,[[0,"recall",1,"auto"]],371482816]']
  ]){
    const wait=duty==='berth'||duty.endsWith('relief')
    assert.equal(decodeBattle(raw).state.time,59)
    const run={duty,raw,events:[]}
    report.runs.push(run)
    const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[{origin:new URL(url).origin,
      localStorage:[{name:'abyss.single.1',value:raw},{name:'options',value:JSON.stringify({scale})}]}]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const start=new Date('2026-01-01'),tick=ms=>p.clock.fastForward(ms),press=key=>p.keyboard.press(key)
    const state=()=>p.evaluate(inspect),storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    await p.addInitScript(()=>{
      const proto=CanvasRenderingContext2D.prototype,draw=proto.fillText
      window.chartOrders=new Set()
      proto.fillText=function(text,...args){
        if(/01:00|03:00/.test(text))window.chartOrders.add(text)
        return draw.call(this,text,...args)
      }
    })
    await p.clock.install({time:start})
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.clock.pauseAt(new Date(+start+60000))
    const before=await storage()
    await p.locator('#home [data-act=continueBattle]').press('Enter')
    async function capture(stage,time){
      await tick(100)
      const data=run[stage]=await state()
      console.log(duty,stage,data.time,data.task||data.objective,data.hint,data.helm,data.mode)
      await p.screenshot({path:out+'/'+duty+'-'+stage+'.jpg',quality:90})
      assert.equal(data.time,time)
      assert.ok(data.paused&&!data.modal)
      assert.deepEqual(data.helm.slice(1),run.restore.helm.slice(1))
      assert.equal(data.helm[1],wait?'0':'16')
      assert.deepEqual(await storage(),before)
      if(!data.shell||!data.taskVisible||!data.clockVisible)report.losses.push(duty+' '+stage+' task or clock missing or clipped')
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
    const restored=await capture('restore','00:59')
    run.pendingLabels=await p.evaluate(()=>[...window.chartOrders])
    if(!baseline){
      assert.ok(run.pendingLabels.includes('Orders at 01:00'),JSON.stringify(run.pendingLabels))
      assert.doesNotMatch(run.pendingLabels.join(' '),/(Inside|Outside) 03:00/)
    }
    await reach('01:00')
    const dispatch=await capture('dispatch','01:00')
    if(extended&&!baseline){
      if(duty==='queue')assert.match(dispatch.next,/Bergen held/i)
      if(duty==='berth')assert.match(dispatch.next,/Bergen .* m to line/i)
      await p.locator('#patrolTaskNow').press('Enter')
      await tick(100)
      run.orders=await p.locator('#orderDetails').innerText()
      console.log(run.orders)
      await p.screenshot({path:out+'/'+duty+'-orders.jpg',quality:90})
      assert.match(run.orders,/Selected · West exit/i)
      assert.match(run.orders,/Alternate · East exit/i)
      assert.match(run.orders,/m from start/)
      if(duty==='berth')assert.match(await p.locator('#deskBody').innerText(),/Watch at risk/)
      assert.match(run.orders,/900/)
      await press('Escape')
      await tick(100)
      assert.equal((await state()).time,'01:00')
    }
    await reach('03:00')
    const returned=duty==='berth'?'04:00':'03:00'
    if(duty==='berth'){
      const late=await capture('late','03:00')
      if(!baseline){
        assert.match(late.task,/04:00/)
        assert.match(late.next,/Bergen/)
      }
      await reach(returned)
    }
    const end=await capture('return',returned)
    await press('v')
    const sea=await capture('exterior',returned)
    assert.equal(sea.view,'sea')
    await press('v')
    const chart=await capture('chart',returned)
    assert.equal(chart.view,'chart')
    for(const frame of [sea,chart]){
      assert.deepEqual(frame.helm,end.helm)
      assert.equal(frame.task,end.task)
    }
    if(!baseline){
      assert.match(restored.task,/01:00/)
      assert.match(dispatch.task,wait?/within|inside/i:/beyond|outside/i)
      assert.match(dispatch.task,/900/)
      assert.match(end.task,/West exit/i)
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
