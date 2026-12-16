// BUILD=/tmp/pre-shell.html OUT=/tmp/shell-before node tools/patrol-shell.mjs --baseline
// OUT=results/patrol-shell node tools/patrol-shell.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/patrol-shell'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.argv.includes('--baseline')
const viewport={width:1280,height:720}
const url='http://localhost/play',key='abyss.single.1'
const [regional,busy]=JSON.parse(await readFile('docs/evidence/core203/play/report.json','utf8')).runs
const cases=[
  // The Open ocean quick start as a paused checkpoint, before the first tick.
  ['opening','00:00','[99,7,0,[[0,"ocean204-2",0,"manual"]],847703655]'],
  ['regional','02:40',regional.raw],
  ['repair','06:55',busy.saved],
  ['deadline','21:59','[99,7,1319,[[0,"ocean204-2",0,"manual"],[0,"speed",0],[1319,"survey","Visual"]],748680654]']
]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),
  method:'Standing text counts whitespace-separated tokens with a letter or digit in visible game DOM text nodes. Includes ticks and pointer-transparent captions. Excludes canvas, CSS-generated content and modal text. Bounds account for scrolling and clipping, not occlusion by other elements.',
  runs:[],errors:[]}

function inspect(){
  const q=sel=>document.querySelector(sel)
  const game=q('#game')
  const shown=el=>!!el&&el.checkVisibility({opacityProperty:true,visibilityProperty:true})
  const size=el=>{
    const {width,height}=el.getBoundingClientRect()
    return {width,height,area:width*height}
  }
  const walker=document.createTreeWalker(game,NodeFilter.SHOW_TEXT)
  const range=document.createRange(),words=[]
  for(let node=walker.nextNode();node;node=walker.nextNode()){
    const parent=node.parentElement
    if(!shown(parent)||parent.closest('style,script,canvas,svg'))continue
    let l=0,t=0,r=innerWidth,b=innerHeight
    for(let el=parent;el;el=el.parentElement){
      const style=getComputedStyle(el),box=el.getBoundingClientRect()
      if(style.overflowX!=='visible'){l=Math.max(l,box.left);r=Math.min(r,box.right)}
      if(style.overflowY!=='visible'){t=Math.max(t,box.top);b=Math.min(b,box.bottom)}
    }
    for(const match of node.data.matchAll(/\S+/gu)){
      if(!/[\p{L}\p{N}]/u.test(match[0]))continue
      range.setStart(node,match.index)
      range.setEnd(node,match.index+match[0].length)
      const rect=range.getBoundingClientRect()
      const x=rect.left+rect.width/2,y=rect.top+rect.height/2
      if(rect.width&&rect.height&&x>=l&&x<=r&&y>=t&&y<=b)words.push(match[0])
    }
  }
  const ranges=['heading','speed','depth'].map(id=>{
    const el=q('[data-helm-edit='+id+']')||q('#'+id),box=el.getBoundingClientRect()
    return {id,visible:shown(el),
      enabled:!el.disabled,hit:document.elementFromPoint(box.left+box.width/2,box.top+box.height/2)===el}
  })
  const blocked=[]
  for(const el of game.querySelectorAll('button:enabled')){
    if(!shown(el))continue
    const r=el.getBoundingClientRect()
    if(!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
      blocked.push(el.dataset.act||el.id||el.ariaLabel||el.innerText)
  }
  const focus=document.activeElement
  return {blocked,shell:game.classList.contains('patrolShell'),focus:focus.dataset.act||focus.id||focus.tagName,
    focusRing:focus.matches(':focus-visible'),top:shown(q('#stationsToggle')),clockVisible:shown(q('#clock')),
    task:shown(q('#patrolTaskNow'))?q('#patrolTaskNow').innerText.trim():null,
    controls:{clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
      helm:ranges.map(({id})=>q('#'+id).value),rate:q('[data-rate].active').dataset.rate},
    ranges,stage:size(q('#stage')),map:size(q('#map')),sea:size(q('#sea')),
    standingWords:words.length,text:words.join(' ')}
}

try{
  for(const [name,clock,save] of cases){
    const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:save}]}
    ]}})
    const run={name,clock}
    report.runs.push(run)
    p.on('pageerror',e=>report.errors.push(name+' '+e.message))
    p.on('console',m=>{if(m.type()==='error')report.errors.push(name+' '+m.text())})
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    const chart=()=>p.waitForSelector('#game:not(.exterior) #map:visible')
    const sea=()=>p.waitForSelector('#game.exterior #sea:visible')
    async function capture(step){
      const id=name+'-'+step
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      const state=run[step]=await p.evaluate(inspect)
      await p.screenshot({path:out+'/'+id+'.jpg',quality:88})
      assert.equal(state.controls.clock.split(' ')[0],clock,id)
      assert.equal(state.controls.paused,true,id)
      assert.equal(state.controls.rate,'1',id)
      assert.deepEqual(state.controls,run.chart.controls,id)
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),save,id)
      if(step==='watch'){
        assert.equal(state.focus,'logClock')
        assert.equal(await p.inputValue('#logClock'),String(JSON.parse(save)[2]))
        return
      }
      if(!baseline){
        if(name==='deadline'){
          assert.match(state.task,/Assignment 0:01/)
          assert.match(state.text,/Report in 12 s/)
          assert.match(state.text,/Drift 0.9 kn/)
        }
        if(name==='repair'){
          assert.match(state.task,/East booked · 90 s/)
          assert.match(state.text,/Leak contained.*Drive limited.*Repair 60 s/)
          assert.match(state.text,/9 kn Order 0 kn/)
        }
        assert.equal(state.ranges.length,3)
        assert.ok(state.shell&&state.top&&state.clockVisible,id)
        assert.deepEqual(state.blocked,[],id)
        assert.equal(state.ranges[1].enabled,name!=='repair',id)
        assert.ok(state.task,id+' missing objective')
        for(const range of state.ranges){
          assert.ok(range.visible,id+' '+range.id+' hidden')
          if(range.enabled)assert.ok(range.hit,id+' '+range.id+' blocked')
        }
      }
    }
    await p.goto(url)
    await p.click('[data-act=continueBattle]')
    await chart()
    await p.waitForSelector('[data-act=pause].active')
    await p.mouse.move(1,1)
    await capture('chart')
    if(!baseline){
      await p.click('#patrolTaskNow')
      run.orders=await p.innerText('#orderDetails')
      assert.match(run.orders,name==='deadline'?/Patrol 98:01 left/:/Patrol .* left/)
      await press('Escape')
      assert.equal(await p.evaluate(()=>document.activeElement.id),'patrolTaskNow')
      if(name==='opening'){
        await p.click('[data-helm-edit=speed]')
        await press('ArrowRight')
        assert.equal(+await p.inputValue('#speed'),+run.chart.controls.helm[1]+1)
        await press('ArrowLeft')
        await press('Escape')
      }
      await p.click('#stationsToggle')
      assert.ok(await p.getByRole('button',{name:'Briefing',exact:true}).isVisible())
      await p.getByRole('button',{name:'Contacts',exact:true}).click()
      assert.ok(await p.isVisible('#openReports'))
      await press('Escape')
      for(const [label,target] of [['Systems','#hull'],['Chart tools','#toggleAhead']]){
        await p.click('#stationsToggle')
        await p.getByRole('button',{name:label,exact:true}).click()
        assert.ok(await p.isVisible(target),label)
        if(label==='Chart tools'){
          await p.click(target)
          await p.click('#closeAhead')
          assert.ok(!await p.isVisible('#depthAhead'))
        }else await press('Escape')
      }
    }
    await press('v')
    await sea()
    await capture('exterior')
    await press('k')
    await p.waitForSelector('#watchHistory:visible')
    await capture('watch')
    await press('Escape')
    await p.waitForSelector('#panel[open]',{state:'hidden'})
    await sea()
    const closed=await p.evaluate(inspect)
    run.focusAfterWatch=closed.focus
    assert.deepEqual(closed.controls,run.chart.controls)
    assert.equal(closed.focus,run.exterior.focus)
    await press('v')
    await chart()
    await capture('returned')
    assert.deepEqual(run.returned.map,run.chart.map)
    assert.equal(run.returned.task,run.chart.task)
    console.log(name,run.chart.map,run.chart.standingWords,run.exterior.standingWords,run.focusAfterWatch)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
