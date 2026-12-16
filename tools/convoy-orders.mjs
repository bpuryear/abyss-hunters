// BUILD=/tmp/convoy-before.html OUT=/tmp/convoy-old node tools/convoy-orders.mjs --baseline
// OUT=/tmp/convoy-new node tools/convoy-orders.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle,encodeBattle} from '../single-check.js'
import {order} from '../sim.js'
import {clock} from '../operations.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/convoy-orders'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const viewport={width:960,height:600},key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,scale:120,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  // Seed 8 and crew 2 from watch155.mjs. Only the command time differs.
  for(const [action,raw] of [
    ['bookWatch','[19,8,210,[[0,"kelda155",4,"auto"]],1368948613]'],
    ['arrivalWatch','[19,8,330,[[0,"kelda155",4,"auto"]],1826078194]']
  ]){
    const {state,inputs}=decodeBattle(raw),when=clock(state.time),book=action==='bookWatch'
    assert.equal(state.battle.support.left,30)
    assert.ok(order(state,action))
    const expected=encodeBattle(state,[...inputs,[state.time,action,null]])
    const run={action,when,raw,expected}
    report.runs.push(run)
    const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:raw},{name:'options',value:JSON.stringify({scale:120})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k),panel=p.locator('#panel')
    const shot=stage=>p.screenshot({path:out+'/'+action+'-'+stage+'.jpg',quality:90})
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    const act=id=>panel.locator('[data-act='+id+']:visible')
    const task=p.locator('#patrolTaskNow'),desk=p.locator('#patrolDesk[data-page=Orders]')
    async function load(){
      await p.goto(url)
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      await p.locator('#home [data-act=continueBattle]').press('Enter')
      await p.waitForSelector('#game [data-act=pause].active')
    }
    async function chart(stage){
      await panel.waitFor({state:'hidden'})
      if(await desk.isVisible())await press('Escape')
      const data=run[stage]=await p.evaluate(()=>{
        const q=sel=>document.querySelector(sel)
        const task=q('#patrolTaskNow'),timer=q('#top .timer')
        return {clockGap:timer.getBoundingClientRect().left-task.getBoundingClientRect().right,
          clipped:task.scrollWidth>task.clientWidth+1||task.scrollHeight>task.clientHeight+1,
          time:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
          orders:['heading','speed','depth'].map(k=>q('#'+k).value),
          task:q('#patrolTaskNow').checkVisibility()?q('#patrolTaskNow').innerText:'',
          next:q('#nextChange').innerText,hint:q('#hintText').innerText,focus:document.activeElement.id}
      })
      assert.ok(data.time.startsWith(when)&&data.paused)
      assert.deepEqual(data.orders,run.before.orders)
      await shot(stage)
      if(!baseline){
        assert.ok(data.clockGap>=8&&!data.clipped,stage+' obscured assignment')
        assert.equal(data.time,when)
        assert.match(data.task,/Quay closes 11:00 · Patrol ends 22:00/)
        if(stage==='before'){
          assert.match(data.task,/Prevent Kelda’s delivery/)
          assert.equal(data.next,(book?'Pilot':'Arrival watch')+' [W] · 0:30')
        }else{
          assert.match(data.task,/Record Kelda at East Quay/)
          assert.equal(data.task.includes('East booked · 12 s'),book)
          assert.equal(data.next,'East exit · ETA 10:45')
          assert.equal(data.task,run.accepted.task)
          if(stage==='accepted'){
            assert.equal(data.focus,'patrolTaskNow')
            assert.match(data.hint,/Arrival watch accepted/)
          }
        }
      }
      if(!data.task)report.losses.push(when+' '+stage+': no task entry')
      console.log(when,stage,data.task,data.next)
    }
    async function open(stage,pointer=false){
      if(pointer&&await task.isVisible()){
        await task.click()
        await desk.waitFor({state:'visible'})
        run.desk=await desk.innerText()
        assert.ok(run.desk.includes('Kelda orders [W]'))
        await shot('orders')
        await desk.locator('[data-act=brief]').click()
        run.usedTask=true
      }else await press('w')
      await panel.waitFor({state:'visible'})
      run[stage]=await panel.evaluate(el=>{
        const buttons=[...el.querySelectorAll('button')].filter(b=>b.checkVisibility())
        const clipped=buttons.filter(b=>{
          const r=b.getBoundingClientRect()
          return !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }).map(b=>b.dataset.act)
        return {text:el.innerText,focus:document.activeElement.dataset.act||document.activeElement.id,clipped,
          overflow:[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]}
      })
      await shot(stage)
      return run[stage].text
    }
    async function reachKeep(stage){
      assert.ok(!run[stage].clipped.some(id=>id==='keepOrders'||id===action))
      if(!baseline){
        assert.deepEqual(run[stage].clipped,[])
        assert.equal(run[stage].focus,'panelTitle')
        await press('Enter')
        assert.equal(await panel.innerText(),run[stage].text)
        assert.ok(await panel.isVisible())
        assert.deepEqual(await storage(),initial)
        await press('Tab')
      }
      assert.ok(await panel.locator('[data-act=keepOrders]:focus').count())
    }
    await load()
    const initial=await storage()
    assert.equal(initial[key],raw)
    await chart('before')
    const offer=await open('offer')
    assert.match(offer,/Accept watch/)
    await reachKeep('offer')
    await press('Enter')
    await panel.waitFor({state:'hidden'})
    assert.deepEqual(await storage(),initial)
    assert.equal(await open('decision',true),offer)
    assert.ok(await act(action).isEnabled())
    await reachKeep('decision')
    await press('Tab')
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),action)
    await press('Enter')
    await chart('accepted')
    assert.deepEqual(await storage(),initial)
    const receipt=await open('receipt')
    assert.ok(receipt.includes('Arrival watch accepted at '+when+'. 0 s of support left'))
    assert.equal(receipt.includes('Pilot reserved at East exit · East 12 s · West 210 s'),book)
    await press('Escape')
    await panel.waitFor({state:'hidden'})
    await press('Escape')
    for(const id of ['saveLoad','saveBattle','replaceBattle'])await act(id).press('Enter')
    await p.waitForSelector('#panel h2:text-is("Battle saved")')
    const saved=await storage()
    run.saved=saved[key]
    assert.equal(run.saved,expected)
    assert.equal(saved[key+'.backup'],raw)
    const restored=decodeBattle(run.saved).state.battle
    assert.equal(restored.cargo.watchAt,state.time)
    assert.equal(restored.support.left,0)
    assert.equal(restored.cargo.reservedLane==='main',book)
    await load()
    await chart('restored')
    assert.equal(await open('reopened'),receipt)
    assert.deepEqual(await storage(),saved)
    if(!baseline){
      assert.ok(run.usedTask)
      await press('Escape')
      await panel.waitFor({state:'hidden'})
      await press('v')
      await p.waitForSelector('#game.exterior')
      await chart('exterior')
      await press('v')
      await p.waitForSelector('#game:not(.exterior)')
      if(book){
        for(const width of [1280,959,900,899,800,799,768,760,759,960]){
          await p.setViewportSize({width,height:width===1280?720:600})
          await p.waitForSelector('#game'+(width<760?':not(.patrolShell)':'.patrolShell'))
          if(width>=760)await chart('resize'+width)
        }
      }
      assert.deepEqual(await storage(),saved)
    }
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
