// BUILD=dist/Abyss.html OUT=results/watch-replaced node tools/watch-replaced.mjs [--baseline]
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const raw='[95,28,532,[[0,"ocean199-2",0,"manual"]],63935589]'
const url='http://localhost/play',key='abyss.single.1'
const out=process.env.OUT||'results/watch-replaced',body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,raw,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],losses:[],passed:false}

async function play(width,height,scale){
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:key,value:raw},{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.setDefaultTimeout(40000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const press=k=>p.keyboard.press(k)
  const enter=s=>p.locator(s+':visible').press('Enter')
  const tick=ms=>p.clock.fastForward(ms)
  async function helm(){
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw)
    return p.evaluate(()=>({
      clock:document.querySelector('#clock').innerText,paused:!!document.querySelector('[data-act=pause].active'),
      orders:['heading','speed','depth'].map(k=>+document.getElementById(k).value)
    }))
  }
  async function changeDepth(depth){
    await enter('#depthEdit')
    const start=+await p.inputValue('#depth')
    for(let i=0;i<Math.abs(depth-start);i++)await press(depth>start?'ArrowRight':'ArrowLeft')
    await press('Escape')
    assert.equal(+await p.inputValue('#depth'),depth)
    await press('Space')
    await tick(1000)
    await press('Space')
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    for(const depth of [40,50]){
      const id=width+'-'+depth,run={width,height,scale,depth}
      report.runs.push(run)
      const check=(ok,msg)=>{if(!ok)report.losses.push(id+' '+msg)}
      async function capture(stage){
        // Flush frame callbacks and force layout after the native button activation.
        await p.clock.runFor(40)
        const snap=run[stage]=await p.evaluate(()=>{
          const q=s=>document.querySelector(s),a=document.activeElement,b=a.getBoundingClientRect()
          const style=getComputedStyle(a),end=q('[data-end]')
          const identify=e=>e.id||['first','end','prev-crew','next-crew','log-size','log-edge','act']
            .find(k=>e.hasAttribute('data-'+k))||e.tagName
          const focus=identify(a)
          const first=q('[data-first]')
          const controls=[...q('#panel').querySelectorAll('button,input,summary,[tabindex]')]
          const next=controls.find(e=>(first.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)&&
            e.tabIndex>=0&&e.offsetWidth&&e.offsetHeight&&!e.matches(':disabled')&&getComputedStyle(e).visibility==='visible')

          const visible=!!b.width&&!!b.height&&b.top>=0&&b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth&&
            a.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
          return {focus,next:identify(next),onNext:a===next,tag:a.tagName,visible,outline:style.outline,focusVisible:a.matches(':focus-visible'),
            ring:visible&&a.matches(':focus-visible')&&style.outlineStyle!=='none'&&parseFloat(style.outlineWidth)>0,
            slider:+q('#logClock').value,reading:q('#watchReading output').innerText,marks:q('.logMarks').innerText,
            jumps:[...document.querySelectorAll('.logMarks button:not(:disabled)')].filter(e=>e.offsetWidth).map(e=>e.innerText),
            endHidden:end.hidden,endDisabled:end.disabled}
        })
        await p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
        assert.deepEqual(await helm(),run.held)
        return snap
      }
      if(depth===50){await p.reload();await tick(100)}
      if(await p.isVisible('#chooseSave'))await enter('#chooseSave')
      await enter('[data-act=continueBattle]')
      await p.waitForSelector('#game.patrolShell #map:visible')
      await tick(50)
      const initial=await helm()
      assert.equal(initial.clock,'08:52')
      await changeDepth(59)
      assert.equal((await helm()).clock,'08:53')
      await changeDepth(depth)
      run.held=await helm()
      assert.deepEqual(run.held,{clock:'08:54',paused:true,orders:[...initial.orders.slice(0,2),depth]})
      await press('k')
      await p.waitForSelector('#watchHistory:visible')
      assert.ok(await p.isVisible('#logClock:focus'))
      await press('ArrowLeft')
      for(let i=0;i<5&&!await p.isVisible('[data-end]:focus');i++)await press('Tab')
      const before=await capture('before')
      assert.equal(before.focus,'end')
      assert.ok(before.ring)
      assert.equal(before.slider,533)
      assert.match(before.reading,/Ordered 59 m/)
      assert.match(before.marks,/Replaced 08:54/)
      await press('Enter')
      const after=await capture('after')
      assert.equal(after.slider,534)
      assert.ok(after.reading.includes('Ordered '+depth+' m'))
      assert.deepEqual(after.jumps,[depth===40?'Reached at first sample · 08:54':'First sample 08:54'])
      assert.equal(after.endHidden,depth===40)
      if(depth===50){
        assert.ok(after.endDisabled)
        assert.match(after.marks,/Not yet reached/)
      }
      check(after.focus==='first','Enter focused '+after.focus)
      check(after.ring,'no visible ring after Enter')
      await press('Tab')
      const tab=await capture('tab')
      check(tab.onNext&&tab.focus===after.next,'Tab focused '+tab.focus+', expected '+after.next)
      check(tab.ring,'no visible ring after Tab')
      assert.equal(tab.slider,534)
      await press('Escape')
      await p.waitForSelector('#panel',{state:'hidden'})
      assert.deepEqual(await helm(),run.held)
      console.log(id,before.focus,after.focus,after.outline,tab.focus,tab.outline)
    }
  }finally{await p.close()}
}
try{
  await play(1440,900,120)
  await play(1920,1080,100)
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=!report.losses.length
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
