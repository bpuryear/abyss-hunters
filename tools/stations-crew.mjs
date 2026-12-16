// BUILD=/tmp/stations-old.html OUT=/tmp/sc-old node tools/stations-crew.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/stations-crew'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  note:'150% is a synthetic stress case beyond the Settings list.',runs:[],errors:[]}

async function drill(width,height,scale){
  const viewport={width,height},run={viewport,scale,views:{}}
  report.runs.push(run)
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const click=s=>p.locator(s+':visible').click()
  const escape=()=>p.keyboard.press('Escape')
  const saves=()=>p.evaluate(()=>Object.entries(localStorage).filter(([k])=>k!=='options').sort())
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  if(baseline&&!await p.isVisible('#training'))await click('#newPatrol')
  await click('#training')
  await click('[data-act=crewDrill]')
  await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
  assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
  await escape()
  await p.waitForSelector('#game.patrolShell #map:visible')
  run.saves=await saves()
  const desk=p.locator('#patrolDesk[data-page=Stations]:visible')
  const checkPaused=async()=>{
    assert.equal(await p.innerText('#clock'),'03:03')
    assert.ok(await p.isVisible('[data-act=pause].active'))
    assert.deepEqual(await saves(),run.saves)
  }
  for(const view of ['chart','exterior']){
    if(view==='exterior'){
      await p.keyboard.press('v')
      await p.waitForSelector('#game.exterior #sea:visible')
    }
    const stages=run.views[view]={}
    async function measure(name){
      await checkPaused()
      const data=stages[name]=await desk.evaluate(el=>{
        const body=el.querySelector('#deskBody'),box=el.getBoundingClientRect(),b=body.getBoundingClientRect()
        function row(btn){
          const r=btn.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
          const top=btn.id==='deskClose'?box.top:Math.max(b.top,box.top)
          const bottom=btn.id==='deskClose'?box.bottom:Math.min(b.bottom,box.bottom)
          return {label:btn.dataset.act||btn.innerText,text:btn.innerText,x,y,
            full:r.top>=top-1&&r.bottom<=bottom+1&&r.left>=box.left-1&&r.right<=box.right+1,
            hit:btn.contains(document.elementFromPoint(x,y)),
            clipped:btn.scrollWidth>btn.clientWidth+1||btn.scrollHeight>btn.clientHeight+1}
        }
        const support=el.querySelector('#supportStatus')
        const range=document.createRange()
        range.selectNodeContents(support)
        const timer=support.closest('button').getBoundingClientRect()
        const lines=[...range.getClientRects()]
        const crew=[...document.querySelectorAll('#crewCall button')].map(btn=>{
          const r=btn.getBoundingClientRect()
          const hit=(x,y)=>btn.contains(document.elementFromPoint(x,y))
          return {action:btn.dataset.act,text:btn.innerText,
            center:hit(r.x+r.width/2,r.y+r.height/2),
            corners:[r.left+4,r.right-4].every(x=>[r.top+4,r.bottom-4].every(y=>hit(x,y))),
            overlap:r.left<box.right&&r.right>box.left&&r.bottom>box.top&&r.top<box.bottom}
        })
        return {crew,close:row(el.querySelector('#deskClose')),scroll:[el.scrollTop,body.scrollTop],
          overflow:el.scrollWidth>el.clientWidth+1||body.scrollWidth>body.clientWidth+1,
          rows:[...body.querySelectorAll('button')].filter(btn=>btn.getClientRects().length).map(row),
          timerLines:lines.length,timerClipped:lines.some(r=>r.left<timer.left||r.right>timer.right||r.top<timer.top||r.bottom>timer.bottom)}
      })
      await p.screenshot({path:out+'/'+width+'-'+scale+'-'+view+'-'+name+'.jpg',quality:78})
      return data
    }
    await click('#stationsToggle')
    const first=await measure('open')
    const support=first.rows.find(row=>row.label==='supportDeck')
    assert.match(support.text,/Water hold\nHeld 42s · Crew 57s/)
    assert.equal(first.rows.at(-1).label,'menu')
    const hidden=first.rows.filter(r=>!r.full||!r.hit).map(r=>r.label)
    console.log(width,scale,view,'offscreen',hidden,'timer lines',first.timerLines)
    let end=first
    if(hidden.length){
      const box=await desk.boundingBox()
      await p.mouse.move(box.x+box.width/2,box.y+box.height-28)
      await p.mouse.wheel(0,1000)
      await p.waitForFunction(()=>['deskBody','patrolDesk'].some(id=>document.getElementById(id).scrollTop>0))
      end=await measure('bottom')
    }
    const menu=end.rows.at(-1)
    assert.ok(menu.full&&menu.hit)
    await p.mouse.click(menu.x,menu.y)
    await p.waitForSelector('#panel[open] [data-act=saveLoad]')
    await escape()
    await p.waitForSelector('#panel[open]',{state:'hidden'})
    if(await desk.isVisible())await escape()
    await click('#stationsToggle')
    const reopened=await measure('reopened')
    assert.deepEqual(reopened.scroll,[0,0])
    assert.ok(reopened.close.full&&reopened.close.hit)
    await click('#deskClose')
    assert.ok(!await desk.isVisible())
    assert.ok(await p.isVisible('#stationsToggle:focus'))
    await checkPaused()
    if(!baseline){
      for(const state of Object.values(stages)){
        assert.deepEqual(state.crew.map(c=>c.action),['patch','declinePatch'])
        assert.ok(state.crew.every(c=>c.center&&c.corners&&!c.overlap),JSON.stringify(state.crew))
        assert.ok(state.close.full&&state.close.hit)
        assert.ok(!state.overflow&&!state.timerClipped)
        assert.ok(state.rows.every(r=>!r.clipped))
      }
      assert.deepEqual(first.rows.filter((r,i)=>!(r.full&&r.hit||end.rows[i].full&&end.rows[i].hit)),[])
      assert.deepEqual(hidden,[])
    }
  }
  await p.close()
}
try{
  await drill(960,600,120)
  await drill(1280,720,100)
  await drill(1280,720,150)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
