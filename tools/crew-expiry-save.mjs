// BUILD=/tmp/expiry-one.html OUT=/tmp/ex-save node tools/crew-expiry-save.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/crew-expiry-save'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const key='abyss.single.1',query='patch window closed'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  viewport:{width:960,height:600},scale:120,runs:[],errors:[]}

async function check(choice){
  const run={choice},expired=choice==='timeout'&&!baseline
  report.runs.push(run)
  const p=await browser.newPage({viewport:report.viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale:report.scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto(url)
  const act=id=>p.click('[data-act='+id+']:visible')
  const slots=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'.backup')],key)
  const tick=ms=>p.clock.fastForward(ms)
  const shot=name=>p.screenshot({path:out+'/'+choice+'-'+name+'.jpg',quality:80})
  async function checkChart(name){
    await tick(1300)
    const state=run[name]=await p.evaluate(()=>{
      const q=sel=>document.querySelector(sel)
      return {time:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
        orders:['heading','speed','depth'].map(id=>+q('#'+id).value),
        crew:q('#crewCall:not([hidden])')?.innerText??null,chart:q('#game').innerText}
    })
    await shot(name)
    assert.equal(state.time,'03:16')
    assert.ok(state.paused)
    assert.deepEqual(state.orders,[36,9,38])
    assert.equal(state.chart.toLowerCase().includes(query),expired)
    if(expired){
      assert.equal(await p.innerText('#crewTask'),'Drive patch window closed')
      assert.ok(await p.locator('#crewTask').evaluate(el=>{
        const r=el.getBoundingClientRect()
        return r.width>0&&r.height>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
          el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      }))
    }
    assert.equal(await p.locator('#crewCall button:visible').count(),0)
  }
  if(baseline&&!await p.isVisible('#training'))await p.click('#newPatrol')
  await p.click('#training')
  await act('crewDrill')
  await p.waitForSelector('#damageSheet[data-deck=support][data-ready=true]')
  await p.clock.pauseAt(new Date(+now+60000))
  await p.keyboard.press('Escape')
  await tick(100)
  assert.equal(await p.innerText('#clock'),'03:03')
  assert.ok(await p.isVisible('[data-act=pause].active'))
  assert.match(await p.innerText('#crewTask'),/Drive · Decide in 12s/)
  if(choice!=='timeout')await act(choice)
  await act('pause')
  for(let i=0;i<13;i++)await tick(1000)
  await act('pause')
  await checkChart('paused')
  assert.deepEqual(await slots(),[null,null])
  await p.keyboard.press('Escape')
  await act('saveLoad')
  await act('saveBattle')
  await p.getByText('Battle saved',{exact:true}).waitFor()
  const [raw,backup]=await slots()
  run.raw=raw
  assert.equal(backup,null)
  const inputs=[[0,'plan',0],[179,'support',0]]
  if(choice!=='timeout')inputs.push([183,choice,null])
  assert.deepEqual(JSON.parse(raw).slice(0,4),[1,1,196,inputs])
  await p.reload()
  await tick(100)
  if(await p.isVisible('#chooseSave'))await p.click('#chooseSave')
  await act('continueBattle')
  await checkChart('restored')
  assert.deepEqual(await slots(),[raw,null])
  await p.keyboard.press('k')
  const search=p.locator('#reportSearch')
  await search.fill(query)
  await tick(250)
  run.count=await p.innerText('#searchCount')
  run.rows=await p.locator('#allLog [data-time]:visible').evaluateAll(rows=>
    rows.map(row=>({time:Number(row.dataset.time),text:row.innerText})))
  await shot('watch')
  // Record actual pointer access in the compact dialog, including overlap with Back.
  const readable=()=>p.locator('#allLog [data-time]:visible').evaluateAll(rows=>rows.map(row=>{
    const r=row.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
    return {stamp:row.dataset.stamp,hit:row.contains(hit),coveredBy:hit?.dataset.act}
  }))
  run.visible=await readable()
  assert.ok(run.visible.every(row=>row.hit),JSON.stringify(run.visible))
  console.log(choice,run.raw,run.count,run.rows)
  // The scripted approach includes an earlier, separate 01:51 expiry.
  const times=baseline?[]:expired?[195,111]:[111]
  assert.deepEqual(run.rows,times.map(time=>({time,text:'Drive patch window closed'})))
  if(times.length){
    assert.ok(run.count.startsWith(times.length+' of '))
    await search.press('Enter')
    await tick(250)
    assert.equal(await p.inputValue('#logClock'),String(times[0]))
  }else assert.equal(run.count,'No matches')
  await search.press('Escape')
  await p.keyboard.press('Escape')
  await tick(250)
  assert.ok(!await p.isVisible('#panel[open]'))
  assert.equal(await p.innerText('#clock'),'03:16')
  assert.ok(await p.isVisible('[data-act=pause].active'))
  assert.deepEqual(await slots(),[raw,null])
  await p.close()
}
try{
  for(const choice of ['timeout','declinePatch','patch'])await check(choice)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
