// Compare the same paused Crew checkpoint as the chart is resized in place.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/stations-resize'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const journal='[1,1,199,[[0,"plan",0],[179,"support",0],[183,"support",2]],3697618298]'
const sizes=[[960,600],[1150,720],[1151,720],[1152,720],[1280,720],[1440,720],[1920,720],[960,480]]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
try{
  for(const scale of [100,120]){
    const p=await browser.newPage({storageState:{cookies:[],origins:[{origin:new URL(url).origin,
      localStorage:[{name:'options',value:JSON.stringify({scale})},{name:'abyss.single.1',value:journal}]}]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.goto(url)
    await p.click('[data-act=continueBattle]:visible')
    await p.waitForSelector('#game.patrolShell')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.locator('#stationsToggle').press('Enter')
    for(const [width,height] of sizes){
      await p.setViewportSize({width,height})
      const run=await p.evaluate(()=>{
        const get=id=>document.getElementById(id),desk=get('patrolDesk'),body=get('deskBody')
        const buttons=[...body.querySelectorAll('button')].filter(el=>el.checkVisibility())
        function visible(el){
          const {left,top,right,bottom}=el.getBoundingClientRect()
          return [left+3,right-3].every(x=>[top+3,bottom-3].every(y=>el.contains(document.elementFromPoint(x,y))))
        }
        return {width:innerWidth,height:innerHeight,scale:parseFloat(getComputedStyle(document.documentElement).fontSize)/16*100,
          page:desk.dataset.page,focus:document.activeElement.id,close:visible(get('deskClose')),
          rows:buttons.length,visible:buttons.filter(visible).length,
          overflow:buttons.filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.innerText),
          clock:get('clock').innerText,orders:['heading','speed','depth'].map(k=>get(k).value)}
      })
      console.log(width,height,scale,run.visible,run.rows,run.overflow)
      report.runs.push(run)
      assert.equal(run.scale,scale)
      assert.equal(run.page,'Stations')
      assert.equal(run.focus,'deskClose')
      assert.ok(run.close&&run.rows>5)
      assert.equal(run.clock,'03:19')
      assert.deepEqual(run.orders,report.runs[0].orders)
      if(!baseline){
        assert.deepEqual(run.overflow,[])
        if(height>=600)assert.equal(run.visible,run.rows)
      }
    }
    // On the short screen the body must scroll without taking Close with it.
    const last=report.runs.at(-1)
    for(let i=0;i<last.rows;i++){
      await p.keyboard.press('Tab')
      if(await p.locator('#deskBody [data-act=menu]:focus').count())break
    }
    last.end=await p.evaluate(()=>{
      const f=document.activeElement
      const visible=el=>{
        const {left,right,top,bottom}=el.getBoundingClientRect()
        return [top+2,bottom-2].every(y=>el.contains(document.elementFromPoint((left+right)/2,y)))
      }
      return {focus:f.dataset.act,menu:visible(f),close:visible(document.getElementById('deskClose'))}
    })
    assert.equal(last.end.focus,'menu')
    assert.ok(last.end.menu)
    if(!baseline)assert.ok(last.end.close)
    await p.screenshot({path:out+'/short-'+scale+'.jpg',quality:88})
    await p.keyboard.press('Escape')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'stationsToggle')
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),journal)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
