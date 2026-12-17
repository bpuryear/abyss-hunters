import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const north=process.argv.includes('--north')
const out=process.env.OUT||'results/helm-speech'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const raw='[99,7,0,[[0,"ocean204-2",0,"manual"],[0,"heading",37],[0,"speed",10],[0,"depth",39]],386443104]'
const url='http://localhost/play'
const browser=await chromium.launch({headless:false,executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--force-renderer-accessibility=complete','--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={sha256:createHash('sha256').update(body).digest('hex'),raw,browser:browser.version(),events:[],errors:[]}
try{
  const p=await browser.newPage({viewport:{width:1152,height:720},storageState:{cookies:[],origins:[{origin:new URL(url).origin,
    localStorage:[{name:'abyss.single.1',value:raw}]}]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto(url)
  await p.bringToFront()
  await p.locator('#home [data-act=continueBattle]').press('Enter')
  await p.waitForSelector('#game.patrolShell')
  // Allow automatic page reading to settle before the extended run.
  await p.waitForTimeout(north?15000:4500)
  const baseline=process.argv.includes('--baseline')
  for(const [key,actual,order,unit] of [['heading',36,37,'degrees'],['speed',9,10,'knots'],['depth',38,39,'meters']]){
    const button=p.locator('[data-helm-edit='+key+']')
    for(const action of ['focus','Enter','ArrowRight','Escape']){
      if(action==='focus')await button.focus()
      else await p.keyboard.press(action)
      await p.waitForTimeout(1200)
      const state=await p.evaluate(()=>{
        const f=document.activeElement
        return {focus:f.id||f.dataset.helmEdit||f.className,role:f.getAttribute('role')||f.type,
          label:f.getAttribute('aria-label'),value:f.getAttribute('aria-valuetext'),time:document.querySelector('#clock').innerText}
      })
      console.log(key,action,state.focus,state.value)
      report.events.push({key,action,...state})
      assert.equal(state.time,'00:00')
      assert.equal(state.role,action==='focus'?'button':action==='Escape'?'group':key==='speed'?'group':'slider')
      const pending=order
      assert.equal(await p.locator('#'+key).inputValue(),String(pending))
      if(!baseline){
        const expected=actual+' '+unit+', '+pending+' '+unit+' ordered'
        assert.ok((await button.getAttribute('aria-label')).includes(expected))
        if(state.role==='slider')assert.ok(state.value.includes(String(order+Number(action==='ArrowRight'))))
        if(action==='Escape'){
          assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('aria-labelledby')),key+'Edit')
          assert.equal(await button.getAttribute('aria-expanded'),'false')
        }
      }
      if(action==='ArrowRight')await p.screenshot({path:out+'/'+key+'.jpg',quality:88})
    }
    await p.keyboard.press('Tab')
    assert.ok(await button.evaluate(el=>{
      const group=el.closest('.dial-head')
      return el===document.activeElement&&!group.hasAttribute('aria-labelledby')&&
        !group.querySelector('label[aria-hidden],.actual[aria-hidden],.ordered[aria-hidden],.edgeNotice[aria-hidden]')
    }))
    await p.waitForTimeout(600)
  }
  if(north){
    await p.locator('#headingEdit').press('Enter')
    await p.waitForTimeout(1500)
    for(const [action,value] of [['End',359],['ArrowRight',0],['ArrowRight',1],['ArrowLeft',0],['ArrowLeft',359]]){
      await p.keyboard.press(action)
      await p.waitForTimeout(1500)
      const order=+await p.getAttribute('#headingDraft','aria-valuenow')
      assert.equal(await p.inputValue('#heading'),'37')
      report.events.push({key:'heading',action,order})
      if(!baseline)assert.equal(order,value)
    }
    await p.keyboard.press('Escape')
    await p.waitForTimeout(1500)
    assert.equal(await p.innerText('#clock'),'00:00')
  }
  assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),raw)
  assert.deepEqual(report.errors,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
