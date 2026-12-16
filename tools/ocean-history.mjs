// BUILD=/tmp/ph4.html OUT=/tmp/ocean-history-old node tools/ocean-history.mjs --baseline
// BUILD=/tmp/oh1.html OUT=/tmp/ocean-history-one node tools/ocean-history.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/ocean-history'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const viewport={width:960,height:540},scale=120
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,scale,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}

function inspect(){
  const q=s=>document.querySelector(s),task=q('#patrolTaskNow'),clock=q('#clock'),mode=q('#helmMode'),f=document.activeElement
  function readable(el){
    const range=document.createRange()
    range.selectNodeContents(el)
    const lines=[...range.getClientRects()].filter(r=>r.width>0)
    return lines.length>0&&lines.every(r=>r.top>=0&&r.bottom<=innerHeight&&
      [r.left+1,r.right-1].every(x=>el.contains(document.elementFromPoint(x,r.y+r.height/2))))
  }
  return {time:clock.innerText.slice(0,5),paused:!!q('[data-act=pause].active'),shell:q('#game').classList.contains('patrolShell'),
    task:task.checkVisibility()?task.innerText:'',taskVisible:readable(task),clockVisible:readable(clock),
    orderLinesVisible:readable(q('#orderDetails'))&&q('#orderDetails').getBoundingClientRect().bottom<=q('#patrolDesk').getBoundingClientRect().bottom,overflow:q('#patrolDesk').scrollHeight-q('#patrolDesk').clientHeight,
    next:q('#nextChange').innerText,hint:q('#hintText').innerText,mode:mode.textContent,modeVisible:readable(mode),
    helm:['heading','speed','depth'].map(id=>q('#'+id).value),focus:f.id||f.dataset.act||f.tagName,ring:f.matches(':focus-visible'),
    review:q('#panel[open] #passageReview')?.innerText,desk:q('#patrolDesk').hidden?'':q('#deskBody').innerText,
    view:q('#game').classList.contains('exterior')?'sea':'chart'}
}
try{
  // Two historical journals, each with a saved brake order and the shorter hold on the opposite side.
  for(const [version,raw] of [
    [14,'[14,42,1,[[0,"ocean111",0,"auto"],[0,"waypoint",[200,350,"stop"]]],177426416]'],
    [22,'[22,7,1,[[0,"ocean160",0,"auto"],[0,"waypoint",[200,350,"stop"]]],3439210216]']
  ]){
    const {state}=decodeBattle(raw)
    assert.ok(state.battle.waypoint.stop&&!state.battle.duty)
    const east=state.goal.hold,west=state.battle.traffic.alternate.hold
    assert.notEqual(east,west)
    const run={version,raw,east,west}
    report.runs.push(run)
    const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[{origin:new URL(url).origin,
      localStorage:[{name:'abyss.single.1',value:raw},{name:'options',value:JSON.stringify({scale})}]}]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=key=>p.keyboard.press(key),storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const before=await storage()
    await p.locator('#home [data-act=continueBattle]').press('Enter')
    await p.waitForSelector('#game [data-act=pause].active')
    async function capture(stage){
      const data=run[stage]=await p.evaluate(inspect)
      console.log(version,stage,data.focus,data.mode,data.task,data.next)
      await p.screenshot({path:out+'/'+version+'-'+stage+'.jpg',quality:90})
      assert.equal(data.time,'00:01')
      assert.ok(data.paused)
      assert.match(data.mode,/W1 brake/i)
      assert.deepEqual(data.helm,run.restore.helm)
      assert.equal(data.task,run.restore.task)
      assert.deepEqual(await storage(),before)
      if(!data.review&&(!data.shell||!data.taskVisible||!data.clockVisible))
        report.losses.push(version+' '+stage+' task or clock missing or clipped')
      return data
    }
    const restored=await capture('restore')
    if(restored.shell){
      await p.locator('#patrolTaskNow').press('Enter')
      const orders=await capture('orders')
      console.log(orders.desk,orders.overflow,orders.orderLinesVisible)
      if(!orders.orderLinesVisible){
        report.losses.push(version+" alternate route clipped on opening")
        await press('End')
        await p.waitForTimeout(350)
        run.scrolled=await p.evaluate(()=>{
          const desk=document.querySelector('#patrolDesk')
          return {scroll:desk.scrollTop,remaining:desk.scrollHeight-desk.clientHeight-desk.scrollTop}
        })
        await p.screenshot({path:out+'/'+version+'-orders-end.jpg',quality:90})
        console.log(version,run.scrolled)
      }
      assert.match(orders.desk,/Brake at W1/i)
      assert.match(orders.next,/Brake at W1/i)
      assert.match(orders.desk,new RegExp('East exit.*Hold '+east+' s','i'))
      assert.match(orders.desk,new RegExp('West exit.*Hold '+west+' s','i'))
      await press('Escape')
      assert.ok(await p.locator('#patrolTaskNow:focus-visible').count())
    }
    await press('q')
    await p.waitForSelector('#panel[open] #passageReview')
    const review=await capture('review')
    console.log(review.review)
    assert.match(review.review,/clears W1/i)
    assert.match(review.review,new RegExp('CURRENT COURSE · HOLD '+east+' S\\s+East exit','i'))
    assert.match(review.review,new RegExp('PROPOSED COURSE · HOLD '+west+' S\\s+West exit','i'))
    await press('Escape')
    await p.waitForSelector('#panel',{state:'hidden'})
    const cancel=await capture('cancel')
    assert.equal(cancel.view,'chart')
    await press('v')
    await p.waitForSelector('#game.exterior')
    await capture('exterior')
    await press('v')
    await p.waitForSelector('#game:not(.exterior)')
    await capture('chart')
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
