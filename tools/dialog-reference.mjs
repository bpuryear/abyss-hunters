// BUILD=/tmp/dialog-before.html OUT=/tmp/reference-before node tools/dialog-reference.mjs --baseline
// OUT=results/dialog-reference node tools/dialog-reference.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/dialog-reference'
const translated=process.argv.includes('--translated')
const original=await readFile(process.env.BUILD||'dist/Abyss.html','utf8')
// Use identical headings on distinct pages to expose logic keyed by visible copy.
const body=translated?original.replace(/"(Theatres and ships|Operation Glass Tide|Standalone results|Settings)"/g,'"Página"'):original

const url='http://localhost/play'
const fixture='[99,7,0,[[0,"ocean204-2",0,"manual"]],847703655]'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
const report={baseline,translated,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Keyboard opening and Escape at 1440×900. Read Chromium accessibility nodes for the modal, then compare local and session storage.',
  runs:[],losses:[],errors:[]}
try{
  const p=await browser.newPage({viewport:{width:1440,height:900},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'abyss.single.1',value:fixture}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.mouse.move(1,1)
  const cdp=await p.context().newCDPSession(p)
  const {root}=await cdp.send('DOM.getDocument')
  const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#panel'})
  const panel=p.locator('#panel')
  const storage=()=>p.evaluate(()=>({local:{...localStorage},session:{...sessionStorage}}))
  const before=await storage()
  assert.equal(before.local['abyss.single.1'],fixture)
  report.storageHash=createHash('sha256').update(JSON.stringify(before)).digest('hex')
  const focus=()=>p.evaluate(()=>{
    const el=document.activeElement,r=el.getBoundingClientRect()
    return {id:el.id||el.dataset.act||el.dataset.section||el.dataset.region||el.dataset.slot||el.tagName,ring:el.matches(':focus-visible'),
      visible:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
  })
  const check=(ok,msg)=>{if(!ok)report.losses.push(msg)}
  for(const [menu,action,label,classes,initial] of [
    ['referenceMenu','periods','Theatres and ships',['folioPage','paper'],'[data-region]'],
    ['referenceMenu','records','Standalone results',['paper'],'[data-act=close]'],
    ['campaignMenu','brief','Operation Glass Tide',['paper'],'#series'],
    [null,'settings','Settings',[],'[data-section=controls]'],
    ['newPatrol','planner','Custom patrol',['paper'],'#timedPatrol']
  ]){
    const name=translated&&action!=='planner'?'Página':label
    if(menu)await p.locator('#'+menu).press('Enter')
    const trigger=p.locator('#home [data-act='+action+']')
    await trigger.press('Enter')
    await p.waitForSelector('#panel[open]')
    const run={action,name,focus:await focus()}
    report.runs.push(run)
    const {nodes}=await cdp.send('Accessibility.getPartialAXTree',{nodeId,fetchRelatives:false})
    const [ax]=nodes
    run.role=ax.role.value
    run.accessibleName=ax.name.value
    run.labelledBy=await panel.getAttribute('aria-labelledby')
    run.screen=await panel.getAttribute('data-screen')
    run.classes=await panel.evaluate(el=>[...el.classList].sort())
    await p.screenshot({path:out+'/'+action+'.jpg',quality:90})
    assert.equal(run.role,'dialog')
    assert.deepEqual(run.classes,classes)
    assert.equal(await panel.locator(':scope > h2').innerText(),name)
    check(await panel.locator(initial+':focus').count()===1,action+' initial focus')
    check(run.accessibleName===name,action+' accessible name')
    check(run.labelledBy==='panelTitle'&&await p.locator('#panelTitle').count()===1&&
      await panel.locator(':scope > h2#panelTitle').count()===1,action+' heading association')
    check(run.focus.ring&&run.focus.visible,action+' visible focus')
    assert.deepEqual(await storage(),before)
    if(action==='periods'){
      run.selection=[]
      for(const selector of ['[data-region="1"]','[data-slot="2"]']){
        const item=panel.locator(selector)
        await item.press('Enter')
        const current=await focus()
        run.selection.push(current)
        assert.equal(await item.getAttribute('aria-pressed'),'true')
        check(await item.evaluate(el=>el===document.activeElement)&&current.ring&&current.visible,selector+' selection focus')
      }
    }
    await p.keyboard.press('Escape')
    await panel.waitFor({state:'hidden'})
    run.returned=await focus()
    assert.ok(await p.isVisible('#home'))
    assert.ok(!await p.isVisible('#game'))
    check(run.returned.id===action&&run.returned.visible&&run.returned.ring,action+' return focus')
    if(menu&&!await p.isVisible('#mainChoices')){
      await p.keyboard.press('Escape')
      run.parent=await focus()
      assert.equal(run.parent.id,menu)
      assert.ok(run.parent.visible&&run.parent.ring)
    }
    assert.ok(await p.isVisible('#mainChoices'))
    assert.deepEqual(await storage(),before)
    run.storageUnchanged=true
    console.log(action,run.role,JSON.stringify(run.accessibleName),run.focus.id,'→',run.returned.id)
  }
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
