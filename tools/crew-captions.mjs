import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const journal='[103,1987,735,[[0,"ocean207-2",0,"manual"],[0,"depth",220],[87,"depth",38],[87,"speed",0],[660,"repair",null],[720,"speed",23]],2791735230]'
const url='http://localhost/play',key='abyss.single.1',baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/crew-captions',body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
try{
  const cases=[[1280,720],[1440,900],[1920,1080]].flatMap(size=>[100,120].map(scale=>[...size,scale,true]))
  cases.unshift([1440,900,120,false])
  for(const [width,height,scale,captions] of cases){
    const run={width,height,scale,captions}
    report.runs.push(run)
    const options={scale,captions,muted:true,reduceMotion:true}
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:journal},{name:'options',value:JSON.stringify(options)}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const start=new Date('2026-01-01'),tick=ms=>p.clock.fastForward(ms)
    await p.clock.install({time:start})
    await p.goto(url)
    assert.deepEqual(report.errors,[])
    await p.locator('[data-act=continueBattle]').press('Enter')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.pauseAt(new Date(+start+60000))
    const read=()=>p.evaluate(()=>{
      const q=s=>document.querySelector(s),cue=q('#crewCaption'),hint=q('#hintText')
      const visible=e=>e?.checkVisibility()&&e.innerText||''
      const box=cue?.getBoundingClientRect()
      const overlaps=[]
      if(box?.width)for(const el of document.querySelectorAll('#game :is(button,input,#hint,#helm,#patrolDesk,#clearance)')){
        const r=el.getBoundingClientRect()
        if(el.checkVisibility()&&r.width&&r.height&&r.left<box.right&&r.right>box.left&&r.top<box.bottom&&r.bottom>box.top)
          overlaps.push(el.id||el.dataset.act||el.tagName)
      }
      return {caption:visible(cue)||visible(hint).match(/Crew · Order acknowledged/)?.[0]||'',alert:visible(hint),
        fits:!!box?.width&&box.left>=0&&box.right<=innerWidth&&box.bottom<=innerHeight&&cue.scrollWidth<=cue.clientWidth,
        overlaps,focus:document.activeElement.id||document.activeElement.dataset.act||document.activeElement.tagName,time:q('#clock').innerText,orders:['heading','speed','depth'].map(k=>q('#'+k).value)}
    })
    run.start=await read()
    assert.equal(run.start.alert,'Water 45% · Draining')
    await p.mouse.click(width*.62,height*.41)
    await p.locator('#detourPreview [data-act=confirmHeading]').press('Enter')
    await tick(100)
    for(const view of ['chart','exterior']){
      if(view==='exterior'){
        await p.keyboard.press('v')
        await p.waitForSelector('#game.exterior #sea:visible')
        await tick(100)
      }
      const s=run[view]=await read()
      console.log(width,view,s)
      if(width===1280&&scale===120)await p.screenshot({path:out+'/'+view+'.jpg',quality:88})
      assert.ok(s.alert&&s.alert===run.start.alert)
      assert.equal(s.time,'12:15')
      assert.notEqual(s.orders[0],run.start.orders[0])
      assert.deepEqual(s.orders,run.chart.orders)
      if(!baseline&&captions){
        assert.equal(s.caption,'Crew · Order acknowledged')
        assert.ok(s.fits)
        assert.deepEqual(s.overlaps,[])
      }
      if(!captions)assert.equal(s.caption,'')
    }
    await tick(2799)
    assert.deepEqual(await read(),run.exterior)
    await tick(1)
    run.after=await read()
    assert.deepEqual(run.after,{...run.exterior,caption:'',fits:false})
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),journal)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
