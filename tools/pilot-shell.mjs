// BUILD=/tmp/pilot-before.html OUT=/tmp/pilot-old node tools/pilot-shell.mjs --baseline
// OUT=/tmp/pilot-new node tools/pilot-shell.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/pilot-shell'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}

// A CSS box can exist while its text is clipped. Check the actual glyph
// ranges against clipping ancestors and hit-test every non-space character.
function inspect(){
  const q=sel=>document.querySelector(sel)
  function ink(el){
    const result={text:el.innerText,visible:el.checkVisibility({opacityProperty:true,visibilityProperty:true})}
    if(!result.visible)return result
    const tree=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),range=document.createRange()
    const hidden=[],rects=[]
    for(let node=tree.nextNode();node;node=tree.nextNode()){
      for(let i=0;i<node.length;i++){
        if(!node.data[i].trim())continue
        range.setStart(node,i)
        range.setEnd(node,i+1)
        const r=range.getBoundingClientRect()
        rects.push(r)
        let fits=r.width>0&&r.height>0&&r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight
        for(let parent=node.parentElement;parent&&fits;parent=parent.parentElement){
          const css=getComputedStyle(parent),b=parent.getBoundingClientRect()
          if(css.overflowX!=='visible'&&(r.left<b.left-1||r.right>b.right+1))fits=false
          if(css.overflowY!=='visible'&&(r.top<b.top-1||r.bottom>b.bottom+1))fits=false
        }
        const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
        if(!fits||!el.contains(hit))hidden.push(node.data[i])
      }
    }
    return {...result,visible:!!rects.length&&!hidden.length,hidden:hidden.join(''),
      bounds:rects.length?[Math.min(...rects.map(r=>r.left)),Math.min(...rects.map(r=>r.top)),
        Math.max(...rects.map(r=>r.right)),Math.max(...rects.map(r=>r.bottom))]:null}
  }
  const reportButtons=['openReading','dismissReading'].filter(id=>{
    const el=document.getElementById(id),r=el.getBoundingClientRect()
    return r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&
      !el.disabled&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  })
  return {reportButtons,reading:q('#chartReading').innerText,clock:ink(q('#clock')),task:ink(q('#patrolTaskNow')),next:ink(q('#nextChange')),hint:q('#hintText').innerText,
    paused:!!q('[data-act=pause].active'),
    shell:q('#game').classList.contains('patrolShell'),exterior:q('#game').classList.contains('exterior'),
    orders:['heading','speed','depth'].map(k=>q('#'+k).value)}
}
try{
  for(const [width,height,scale] of [[960,600,120],[1152,720,100],[1280,720,100]]){
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    for(const watch of ['A','B']){
      const name=width+'-'+watch,run={width,height,scale,watch}
      report.runs.push(run)
      const shot=stage=>p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:90})
      const press=k=>p.keyboard.press(k)
      const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
      await p.goto(url)
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      const before=await storage()
      if(baseline&&!await p.isVisible('#training'))await p.locator('#newPatrol').press('Enter')
      for(const sel of ['#training','[data-act=dispatchDrill]','[data-act=pilotDesk]',
        watch==='A'?'[data-act=pilotFirst]':'[data-act=pilotSecond]'])
        await p.locator(sel+':visible').press('Enter')
      if(!baseline)await p.locator('#pilotStart').press('Enter')
      await p.waitForSelector('#game #clock:visible')
      async function check(stage){
        const data=run[stage]=await p.evaluate(inspect)
        assert.ok(data.paused&&data.clock.text.startsWith('10:43'))
        assert.equal(data.exterior,stage==='exterior')
        assert.deepEqual(data.orders,run.chart.orders)
        if(!data.clock.visible||!data.task.visible||!data.task.text.includes('22:00'))
          report.losses.push(name+' '+stage+': clock or deadline missing or clipped')
        if(stage!=='exterior'&&(!/Fjord · 10:43.*Holds swapped.*East 210 s · West 12 s/s.test(data.reading)||data.reportButtons.length!==2))
          report.losses.push(name+' '+stage+': transfer report or control missing')
        if(!baseline&&(!data.next.visible||!(watch==='A'?/21:44/:/No hold by 22:00/).test(data.next.text)))
          report.losses.push(name+' '+stage+': forecast missing or clipped')
        await shot(stage)
      }
      await check('chart')
      assert.deepEqual(run.chart.orders,[watch==='A'?'17':'33','16','38'])
      console.log(name,run.chart.clock,run.chart.task)
      await press('q')
      const compare=p.locator('#panel[data-screen=compareExits] #passageReview')
      await compare.waitFor({state:'visible'})
      run.compare=await compare.innerText()
      assert.match(run.compare,/Paused 10:43 .* Limit 22:00/)
      assert.match(run.compare,watch==='A'?/Hold ends 21:44/:/Hold at least 96 s late/)
      assert.match(run.compare,/East/i)
      assert.match(run.compare,/West/i)
      await shot('compare')
      await press('Escape')
      await p.waitForSelector('#panel',{state:'hidden'})
      if(!baseline){
        await p.locator('#patrolTaskNow').click()
        const desk=p.locator('#patrolDesk[data-page=Orders]')
        await desk.waitFor({state:'visible'})
        const button=desk.locator('[data-act=changeLane]')
        assert.match(await button.innerText(),/Compare exits/i)
        await shot('orders')
        await button.click()
        await compare.waitFor({state:'visible'})
        assert.equal(await compare.innerText(),run.compare)
        await press('Escape')
        await p.waitForSelector('#panel',{state:'hidden'})
        if(await desk.isVisible())await press('Escape')
        await desk.waitFor({state:'hidden'})
        run.mouseCompared=true
      }
      await press('v')
      await p.waitForSelector('#game.exterior')
      await check('exterior')
      await press('v')
      await p.waitForSelector('#game:not(.exterior)')
      await check('return')
      assert.deepEqual(await storage(),before)
      run.storageUnchanged=true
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
