import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/drill-captions',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.argv.includes('--baseline'),options={scale:120,captions:true,muted:true}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,options,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
try{
  for(const [width,height] of [[1440,900],[1280,720]]){
    const run={width,height}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify(options)}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const start=new Date('2026-01-01'),press=k=>p.keyboard.press(k)
    await p.clock.install({time:start})
    async function open(){
      await p.goto(url)
      if(baseline&&!await p.isVisible('#training'))await p.locator('#newPatrol').press('Enter')
      for(const sel of ['#training','[data-act=crewDrill]'])await p.locator(sel).press('Enter')
      await p.waitForSelector('#damageSheet[data-ready=true]')
      if(!run.work)await p.clock.pauseAt(new Date(+start+120000))
      await press('Escape')
      await p.waitForSelector('#crewCall [data-act=patch]:visible')
    }
    async function capture(stage,text){
      await p.clock.fastForward(50)
      const s=run[stage]=await p.evaluate(()=>{
        const q=s=>document.querySelector(s),cap=q('#crewCaption'),r=cap?.getBoundingClientRect()
        const visible=!!r?.width&&[r.left+3,r.right-3].every(x=>[r.top+3,r.bottom-3].every(y=>document.elementFromPoint(x,y)===cap))
        const sheet=q('#panel[open] #damageSheet')
        const controls=sheet?'button,input,select,.crewRail,.sheetLine,.sheetWatch,.sheetForecast,.roomBar,.pumpPanel,.strainStrip':'button,input,#helm,#hint,#crewCall'
        const conflicts=[...(sheet||q('#game')).querySelectorAll(controls)].filter(e=>{
          const b=e.getBoundingClientRect()
          return r?.width&&e.checkVisibility()&&b.width&&b.height&&b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top
        }).map(e=>e.id||e.dataset.act||e.className||e.tagName)
        return {caption:cap?.textContent,visible,conflicts,sheet:!!sheet,inside:!!sheet?.contains(cap),
          clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),warning:q('#hintText').innerText,
          focus:document.activeElement.dataset.nextBreach||document.activeElement.id,job:q('#crewTask').innerText}
      })
      console.log(width,stage,s.caption,s.visible,s.conflicts,s.focus)
      if(width===1440&&['work','manual','returned'].includes(stage))await p.screenshot({path:out+'/'+stage+'.jpg',quality:90})
      assert.ok(s.paused&&s.clock==='03:03')
      assert.match(s.warning,/Water 17% rising/)
      if(!baseline){
        assert.equal(s.caption,text?'Crew · '+text:'')
        assert.equal(s.visible,!!text)
        assert.equal(s.inside,s.sheet)
        assert.deepEqual(s.conflicts,[])
      }
    }
    await open()
    await p.locator('#crewCall [data-act=patch]').press('Enter')
    await capture('work','Work started')
    assert.match(run.work.job,/Drive patch/)
    await open()
    await press('d')
    await p.locator('[data-next-breach=pump]').press('Enter')
    await capture('standing','Order acknowledged')
    await p.locator('[data-next-breach=hold]').press('Enter')
    await capture('manual','Next breach order cancelled')
    assert.equal(run.manual.focus,'hold')
    await press('Escape')
    if(!baseline)await p.locator('#stage > #crewCaption').waitFor({state:'attached'})
    await capture('returned','Next breach order cancelled')
    await p.clock.fastForward(3000)
    await capture('expired','')
    await p.close()
  }
  assert.deepEqual(report.errors,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
