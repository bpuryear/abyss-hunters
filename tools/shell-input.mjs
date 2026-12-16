// OUT=/tmp/helm-pause node tools/shell-input.mjs --keyboard-only
// OUT=results/shell-input node tools/shell-input.mjs
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),out=process.env.OUT||'results/shell-input'
await mkdir(out,{recursive:true})
const keyboardOnly=process.argv.includes('--keyboard-only')
const widths=(process.env.WIDTHS||'1150,1151,1152,1280,1440,1920').split(',').map(Number)
const {saved}=JSON.parse(await readFile('docs/evidence/core203/play/report.json')).runs[1]
const fixtures={opening:'[99,7,0,[[0,"ocean204-2",0,"manual"]],847703655]',repair:saved}
const url='http://localhost/play'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={hash:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
function inspect(){
 const q=s=>document.querySelector(s),box=e=>e.getBoundingClientRect(),g=q('#game'),f=document.activeElement
 const visible=e=>e&&e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&box(e).width>0&&box(e).height>0
 const id=e=>e.id||e.dataset.act||e.ariaLabel||e.innerText?.slice(0,28)||e.tagName
 const blocked=[],overflow=[],clip=[],missing=[]
 for(const e of document.querySelectorAll('#game button,#game input,#game select')){
   if(!visible(e))continue
   const r=box(e),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
   if(!e.disabled&&!e.contains(top))blocked.push([id(e),top?.id||top?.className])
   if(r.left<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||r.top<-.5)overflow.push(id(e))
 }
 for(const sel of ['#patrolTaskNow','#clock','[data-act=pause]','[data-act=rate]','#stationsToggle','button[data-helm-edit=heading]','button[data-helm-edit=speed]','button[data-helm-edit=depth]'])if(!visible(q(sel)))missing.push(sel)
 const walker=document.createTreeWalker(g,NodeFilter.SHOW_TEXT),range=document.createRange()
 for(let n=walker.nextNode();n;n=walker.nextNode()){
   const e=n.parentElement
   if(!n.data.trim()||e.closest('style,svg,canvas,script')||!e.checkVisibility({visibilityProperty:true,opacityProperty:true}))continue
   range.selectNodeContents(n)
   let l=0,t=0,r=innerWidth,b=innerHeight
   for(let a=e;a;a=a.parentElement){
     const style=getComputedStyle(a),rect=box(a)
     if(style.overflowX!=='visible'){l=Math.max(l,rect.left);r=Math.min(r,rect.right)}
     if(style.overflowY!=='visible'){t=Math.max(t,rect.top);b=Math.min(b,rect.bottom)}
   }
   for(const rect of range.getClientRects()){
     const excess=Math.max(l-rect.left,t-rect.top,rect.right-r,rect.bottom-b)
     if(excess>1&&rect.width&&rect.height)clip.push([id(e),n.data.trim().slice(0,65),Math.round(excess)])
   }
 }
 return {classes:g.className,missing,blocked,overflow,clip,focus:id(f),focusVisible:visible(f),clock:q('#clock').innerText,paused:q('[data-act=pause]').classList.contains('active'),rate:q('[data-rate].active').dataset.rate,helm:['heading','speed','depth'].map(k=>+q('#'+k).value),task:q('#patrolTaskNow').innerText}
}
// Shared by the restore matrix and the live keyboard path. Escape leaves
// the reading focused without leaving a Space-activated button armed.
function readingFocus(trigger){
 const group=trigger.closest('.dial-head')
 const style=getComputedStyle(group)
 const labelled=group.getAttribute('aria-labelledby')?.split(/\s+/).some(id=>document.getElementById(id)?.textContent.trim())
 return document.activeElement===group&&group.matches(':focus-visible')&&
   group.getAttribute('role')==='group'&&group.getAttribute('tabindex')==='-1'&&
   !!(group.getAttribute('aria-label')?.trim()||labelled)&&
   (parseFloat(style.outlineWidth)>0||style.boxShadow!=='none')&&trigger.getAttribute('aria-expanded')==='false'
}
async function liveKeyboard(){
 const p=await browser.newPage({viewport:{width:Number(process.env.LIVE_WIDTH||1280),height:720}})
 p.on('pageerror',e=>report.errors.push(e.message))
 await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
 const press=k=>p.keyboard.press(k)
 const pause=p.locator('[data-act=pause]:visible')
 const state=()=>p.evaluate(()=>{
   const q=s=>document.querySelector(s)
   return {clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),rate:q('[data-rate].active').dataset.rate,
     orders:['heading','speed','depth'].map(id=>+q('#'+id).value),
     editor:q('#helm').dataset.editor||null,focus:document.activeElement.getAttribute('role')||document.activeElement.tagName,
     toggles:window.pauseChanges}
 })
 await p.goto(url)
 if(await p.isVisible('#newPatrol'))await p.click('#newPatrol')
 await p.click('[data-act=ocean]')
 await p.waitForSelector('#game.exterior #sea:visible')
 const initial=await state()
 const expected=initial.orders.slice()
 assert.equal(initial.paused,false)
 await p.waitForFunction(clock=>document.querySelector('#clock').innerText!==clock,initial.clock)
 await pause.evaluate(button=>{
   window.pauseChanges=0
   let paused=button.classList.contains('active')
   new MutationObserver(records=>{
     // Count transitions even when two handlers toggle in the same task.
     for(const record of records){
       const before=record.oldValue?.split(/\s+/).includes('active')??false
       if(before!==paused)window.pauseChanges++
       paused=before
     }
     const now=button.classList.contains('active')
     if(now!==paused)window.pauseChanges++
     paused=now
   }).observe(button,{attributes:true,attributeFilter:['class'],attributeOldValue:true})
 })
 report.keyboard=[]
 for(const view of ['exterior','chart']){
   if(view==='chart'){await press('v');await p.waitForSelector('#game:not(.exterior) #map:visible')}
   for(const key of ['heading','speed','depth']){
     const row={view,key,issues:[]}
     report.keyboard.push(row)
     const check=(ok,msg)=>{if(!ok)row.issues.push(msg)}
     const trigger=p.locator('[data-helm-edit='+key+']')
     const range=p.locator('#'+key)
     const editing=()=>range.evaluate(el=>document.activeElement===el&&!!el.getClientRects().length)
     // Start running, pause via Escape → Space, then reverse from paused.
     for(const running of [true,false]){
       const name=running?'pause':'resume'
       if((await state()).paused===running)await pause.click()
       await trigger.click()
       assert.ok(await editing())
       const speedEdit=view==='exterior'&&key==='speed'&&running
       if(speedEdit){
         await press('ArrowRight')
         expected[1]++
         assert.deepEqual((await state()).orders,expected)
       }
       await press('Space')
       const local=await state()
       check(local.paused!==running&&await editing(),name+' Space escaped editor')
       await press('Escape')
       const returned=await trigger.evaluate(readingFocus)
       const before=await state()
       check(returned&&!before.editor,name+' Escape focus')
       await press('Space')
       const after=await state()
       if(speedEdit)await p.screenshot({path:out+'/speed-escape-space.jpg',quality:90})
       row[name]={returned,before,after}
       check(String(after.orders)===String(expected),'orders changed on '+name)
       check(after.paused===running&&after.toggles===before.toggles+1,name+' toggle count')
       check(!after.editor&&!await range.isVisible(),name+' editor reopened')
       if(after.editor)await press('Escape')
       if(running&&after.paused){
         await p.waitForTimeout(2000)
         const held=await state()
         row.held=held
         check(held.clock===after.clock&&held.paused&&held.toggles===after.toggles,'clock advanced while paused')
       }
       if(!running&&!after.paused)await p.waitForFunction(clock=>document.querySelector('#clock').innerText!==clock,after.clock)
     }
     if(!(await state()).paused)await pause.click()
     await trigger.click()
     await press('Escape')
     const paused=await state()
     for(const activation of ['Enter','Space']){
       await press('Tab')
       const same=await trigger.evaluate(el=>el===document.activeElement)
       check(same,'Tab before '+activation+' missed trigger')
       if(!same)break
       await press(activation)
       check(await editing(),activation+' did not open '+key)
       await press('Escape')
       check(await trigger.evaluate(readingFocus),activation+' return focus')
     }
     row.end=await state()
     check(row.end.paused&&row.end.clock===paused.clock&&row.end.toggles===paused.toggles,'deliberate activation changed clock')
     check(row.end.rate===initial.rate&&String(row.end.orders)===String(expected),'rate or order changed')
     console.log(view,key,row.issues)
   }
 }
 await p.close()
}
async function replay(name,save,scale){
 const p=await browser.newPage({viewport:{width:widths[0],height:720},storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[{name:'abyss.single.1',value:save}]}]}})
 p.setDefaultTimeout(12000)
 p.on('pageerror',e=>report.errors.push(e.message))
 await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
 await p.goto(url)
 await p.click('[data-act=settings]:visible')
 await p.selectOption('#scale',String(scale))
 assert.equal(await p.inputValue('#scale'),String(scale))
 await p.keyboard.press('Escape')
 await p.click('[data-act=continueBattle]')
 await p.waitForSelector('[data-act=pause].active')
 await p.evaluate(()=>document.fonts.ready.then(()=>true))
 const press=k=>p.keyboard.press(k)
 const expected=await p.evaluate(inspect)
 for(const view of ['chart','exterior']){
   if(view==='exterior'){await press('v');await p.waitForSelector('#game.exterior #sea:visible')}
   for(const width of widths){
     const id=[name,scale,view,width].join('-')
     await p.setViewportSize({width,height:720})
     await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
     const state=await p.evaluate(inspect),run={id,state,issues:[],edits:[]}
     report.runs.push(run)
     const check=(ok,msg)=>{if(!ok)run.issues.push(msg)}
     const screenshot=async()=>p.screenshot({path:out+'/'+id+'.jpg',quality:82})
     await screenshot()
     check(state.classes.includes('patrolShell')&&!!state.task,'missing patrol shell or task')
     check(state.clock.startsWith(name==='opening'?'00:00':'06:55'),'wrong checkpoint')
     for(const [i,key] of ['heading','speed','depth'].entries()){
       const trigger=p.locator('button[data-helm-edit='+key+']')
       const locked=name==='repair'&&key==='speed'
       if(!await trigger.isVisible()){run.issues.push(key+' trigger hidden');continue}
       check(await trigger.isDisabled()===locked,key+' trigger lock')
       check(await p.isDisabled('#'+key)===locked,key+' slider lock')
       if(locked)continue
       const edit={key}
       run.edits.push(edit)
       // Open the real control with a pointer. Only the selected range may
       // receive the arrow keys, and Escape must leave the order intact.
       const r=await trigger.boundingBox()
       await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
       const editor=await p.evaluate(key=>{
         const input=document.getElementById(key),rect=input.getBoundingClientRect()
         return {focus:input===document.activeElement,
           hit:document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)===input,
           open:['heading','speed','depth'].filter(id=>document.getElementById(id).getClientRects().length)}
       },key)
       edit.editor=editor
       check(editor.focus&&editor.hit&&String(editor.open)===key,key+' editor focus or visibility')
       if(!editor.focus)continue
       const open=await p.evaluate(inspect)
       for(const issue of ['missing','blocked','overflow','clip']){
         if(open[issue].length)run.issues.push([key,issue,open[issue]])
       }
       check(await trigger.getAttribute('aria-expanded')==='true',key+' expanded')
       const values=()=>p.evaluate(()=>['heading','speed','depth'].map(id=>+document.getElementById(id).value))
       await press('ArrowRight')
       edit.changed=await values()
       const want=expected.helm.slice()
       want[i]++
       check(String(edit.changed)===String(want),key+' arrow edit')
       await press('ArrowLeft')
       edit.restored=await values()
       check(String(edit.restored)===String(expected.helm),key+' reverse edit')
       await press('Escape')
       edit.returned=await trigger.evaluate(readingFocus)
       check(edit.returned&&!await p.isVisible('#'+key),key+' close or focus')
     }
     const back=await p.evaluate(inspect)
     check(back.paused&&back.clock===expected.clock&&back.rate==='1'&&String(back.helm)===String(expected.helm),'controls changed')
     check(back.classes.includes('patrolShell')&&back.classes.includes('exterior')===(view==='exterior'),'shell/view lost')
     console.log(id,JSON.stringify([state.missing,state.blocked,state.overflow,state.clip,run.issues]))

   }
 }
 await press('v')
 await p.waitForSelector('#game:not(.exterior) #map:visible')
 const a=await p.evaluate(inspect)
 await p.click('[data-act=pause]:visible')
 const running=await p.evaluate(()=>!document.querySelector('[data-act=pause].active'))
 await p.click('[data-act=pause]:visible')
 if(!running||!await p.isVisible('[data-act=pause].active')||String(a.helm)!==String(expected.helm))report.errors.push(name+' '+scale+' pause/return')
 await p.close()
}
try{
 await liveKeyboard()
 if(!keyboardOnly)for(const scale of [100,120])for(const [name,save] of Object.entries(fixtures))try{await replay(name,save,scale)}catch(e){console.error(e);report.errors.push(String(e))}
}finally{await browser.close();await writeFile(out+'/report.json',JSON.stringify(report,null,2))}
assert.deepEqual(report.errors,[])
assert.equal(report.keyboard.length,6)
for(const {view,key,issues} of report.keyboard)assert.deepEqual(issues,[],view+' '+key)
assert.equal(report.runs.length,keyboardOnly?0:widths.length*8)
for(const {id,state,issues} of report.runs){
  for(const problems of [issues,state.missing,state.blocked,state.overflow,state.clip])
    assert.deepEqual(problems,[],id)
}
