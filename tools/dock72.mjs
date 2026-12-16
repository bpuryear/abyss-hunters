// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/dock72')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {pathToFileURL} from 'node:url'
const load=file=>import(pathToFileURL(resolve(file)).href)
const [{startEncounter},{step},{respond},{encodeBattle,decodeBattle}]=await Promise.all(['planner.js','sim.js','combat-watch.js','single-check.js'].map(load))
const state=startEncounter(145,true,0,true,'crossing')
for(let n=0;n<967;n++){step(state);respond(state)}
const raw=encodeBattle(state,[[0,'crossing',1]])
assert.equal(decodeBattle(raw).state.time,967)
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),seed:145,time:967,steps:[],issues:[],errors:[]}
try{
for(const [width,height] of [[1152,720],[1280,720],[1440,900]]){
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1})
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(value=>localStorage.setItem('abyss.single.1',value),raw)
  await p.reload()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const click=async act=>{
    const el=p.locator('[data-act='+act+']:visible').last()
    const r=await el.boundingBox()
    assert.ok(r,'No '+act)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
  }
  async function capture(label,expected,clock){
    const name=width+'-'+label
    await p.mouse.move(1,1)
    await p.clock.fastForward(80)
    const data=await p.evaluate(()=>{
      const el=id=>document.getElementById(id)
      const bounds=e=>e.getBoundingClientRect().toJSON()
      const measure=id=>{
        const e=el(id),r=bounds(e),range=document.createRange()
        range.selectNodeContents(e)
        const textRects=[...range.getClientRects()].filter(t=>t.width>0&&t.height>0).map(t=>t.toJSON())
        const clip={left:0,top:0,right:innerWidth,bottom:innerHeight}
        for(let a=e;a;a=a.parentElement){
          const style=getComputedStyle(a),box=bounds(a)
          if(style.display==='contents')continue
          if(style.overflowX!=='visible'){clip.left=Math.max(clip.left,box.left);clip.right=Math.min(clip.right,box.right)}
          if(style.overflowY!=='visible'){clip.top=Math.max(clip.top,box.top);clip.bottom=Math.min(clip.bottom,box.bottom)}
        }
        const outside=t=>t.left<clip.left-1||t.right>clip.right+1||t.top<clip.top-1||t.bottom>clip.bottom+1
        const covered=t=>!e.contains(document.elementFromPoint(t.x+t.width/2,t.y+t.height/2))
        const visible=r.width>0&&r.height>0&&getComputedStyle(e).visibility==='visible'
        const clipped=!visible||outside(r)||textRects.some(outside)||textRects.some(covered)||!textRects.length
        return {text:e.textContent.trim(),parent:e.parentElement.id,rect:r,textRects,clip,visible,clipped}
      }
      const priority=el('priority'),box=bounds(priority)
      return {clock:el('clock').innerText.slice(0,5),paused:!!document.querySelector('[data-act=pause].active'),
        map:bounds(el('map')),dock:bounds(el('hullDock')),roll:bounds(document.querySelector('#game aside')),scroll:document.querySelector('#game aside').scrollTop,
        priority:priority.value,priorityBox:box,reachable:priority.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)),
        outlook:el('repairOutlook')&&measure('repairOutlook'),repairEffect:measure('repairEffect'),faults:measure('faults')}
    })
    summary.steps.push({name,...data})
    await p.screenshot({path:resolve(out,name+'.png')})
    console.log(name,data.clock,data.priority,data.repairEffect.text,'clipped',data.repairEffect.clipped)
    assert.ok(data.paused&&data.reachable&&await p.isVisible('#map')&&await p.isHidden('#sea'))
    assert.equal(data.priority,expected)
    assert.equal(data.clock,clock)
    if(process.env.STRICT==='1'){
      assert.equal(data.repairEffect.parent,'hullDock')
      assert.ok(!data.outlook.clipped,'Forecast clipped')
      assert.match(data.outlook.text,clock==='16:07'?/96% water in 60s.*Sinks in 24s/s:/96% water in 60s.*Sinks in 21s/s)
    }
    if(data.repairEffect.clipped)summary.issues.push(name+' repairEffect clipped')
    if(expected!=='-1')assert.match(data.repairEffect.text,expected==='0'?/Drive/i:/Helm/i)
  }
  await click('continueBattle')
  await capture('crew','-1','16:07')
  // The sidebar itself scrolls. Damage controls must stay in reach.
  const scroll=await p.evaluate(()=>{
    const aside=document.querySelector('#game aside'),dock=document.querySelector('#hullDock')
    const top=dock.getBoundingClientRect().top,initial=aside.scrollTop
    aside.scrollTop=aside.scrollHeight
    const result={distance:aside.scrollTop-initial,shift:dock.getBoundingClientRect().top-top}
    aside.scrollTop=initial
    return result
  })
  summary.steps.at(-1).scrollTest=scroll
  assert.ok(Math.abs(scroll.shift)<1,'Sidebar scroll displaced damage controls')
  const priority=p.locator('#priority')
  await priority.focus()
  for(const [label,value] of [['drive','0'],['helm','1']]){
    await p.keyboard.press('ArrowDown')
    await capture(label,value,'16:07')
  }
  await click('pause')
  await p.clock.fastForward(1000)
  await click('pause')
  await capture('resumed','1','16:08')
  if(width===1280&&process.env.STRICT==='1'){
    await click('external')
    await p.waitForSelector('#sea:visible')
    assert.ok(await p.isVisible('#stage #battle #repairEffect'))
    assert.ok(await p.isHidden('#repairOutlook'))
    await click('chart')
    await capture('returned','1','16:08')
    await click('pump')
    await capture('pumping','1','16:08')
    await click('repair')
    assert.match(await p.innerText('#panel'),/Flooding warning/i)
    await p.keyboard.press('Escape')
    assert.equal(await p.getAttribute('[data-act=pump]','aria-pressed'),'true')
  }
  await p.close()
}
assert.deepEqual(summary.errors,[])
if(process.env.STRICT==='1')assert.deepEqual(summary.issues,[])
}finally{
  await b.close()
  await writeFile(resolve(out,'dock.json'),JSON.stringify(summary,null,2)+'\n')
}
