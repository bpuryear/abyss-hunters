// BUILD=/tmp/board-before.html OUT=/tmp/board-old node tools/dialog-identity.mjs --baseline
// OUT=results/dialog-identity node tools/dialog-identity.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/dialog-identity'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Offline campaign boards. Mouse then keyboard opening, Escape then Enter on Keep. Separate contexts for stale edits and title re-entry. Compare exact stored values and rendered board text after a second tab refits.',
  runs:[],losses:[],errors:[]}

const boards=[
  {action:'campaign',screen:'northLine',title:'North Line',opener:'newWar',confirm:'campaignSeed',prompt:'Campaign seed',keep:'returnLine'},
  {action:'theatre',screen:'breakwater',title:'Breakwater',opener:'resetTheatre',confirm:'newOperation',prompt:'New operation',keep:'theatre'}
]
try{
  for(const {action,screen,title,opener,confirm,prompt,keep} of boards){
    const run={screen,stages:{}}
    report.runs.push(run)
    const context=await browser.newContext({viewport:{width:1280,height:720},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:fixture}]}
    ]}})
    const p=await context.newPage()
    context.on('weberror',e=>report.errors.push(e.error().message))
    await context.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    const button=act=>p.locator('#panel[open] [data-act='+act+']:visible')
    const storage=()=>p.evaluate(()=>[localStorage,sessionStorage].map(store=>Object.fromEntries(Object.entries(store).sort())))
    async function openBoard(page=p){
      if(await page.isVisible('#campaignMenu'))await page.click('#campaignMenu')
      await page.click('#home [data-act='+action+']:visible')
      await page.waitForSelector('#panel [data-act='+opener+']:visible')
    }
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await openBoard()
    const initial=await storage()
    assert.equal(initial[0][key],fixture)
    run.storageKeys=initial.map(store=>Object.keys(store))
    run.storageHash=createHash('sha256').update(JSON.stringify(initial)).digest('hex')
    async function capture(stage,isConfirm=false,focus=null){
      await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      const s=run.stages[stage]=await p.evaluate(()=>{
        const panel=document.querySelector('#panel'),f=document.activeElement
        const {x,y,width,height}=f.getBoundingClientRect()
        return {open:panel.open,screen:panel.dataset.screen||null,title:panel.open?panel.querySelector('h2')?.textContent:null,
          labelledby:panel.getAttribute('aria-labelledby'),focus:f.dataset.act||f.id||f.tagName,
          focusVisible:f.matches(':focus-visible'),hit:f.contains(document.elementFromPoint(x+width/2,y+height/2))}
      })
      const name=isConfirm?prompt:title
      s.named=await p.getByRole('dialog',{name,exact:true}).count()===1
      await p.screenshot({path:out+'/'+screen+'-'+stage+'.jpg',quality:90})
      const check=(ok,issue)=>{if(!ok)report.losses.push({screen,stage,issue})}
      check(s.open&&s.screen===(isConfirm?confirm:screen),'screen identity')
      check(s.named&&s.labelledby==='panelTitle'&&s.title===name,'accessible name')
      if(focus)check(s.focus===focus&&s.hit,'expected focus on '+focus)
      assert.deepEqual(await storage(),initial,screen+' '+stage+' changed storage')
      console.log(screen,stage,s.screen,s.focus,s.named)
      return s
    }
    await capture('board')
    await button(opener).click()
    await p.mouse.move(1,1)
    await capture('prompt',true,keep)
    await press('Escape')
    const back=await capture('escape',false,opener)
    // The old build dismissed the entire board. Reopen it before testing Keep.
    if(!back.open)await openBoard()
    if(await p.evaluate(act=>document.activeElement.dataset.act===act,opener))await press('Enter')
    else await button(opener).press('Enter')
    const repeated=await capture('prompt-keyboard',true,keep)
    assert.match(await button(keep).innerText(),/Keep/i)
    // Never activate a destructive default if focus was misplaced.
    if(repeated.focus===keep)await press('Enter')
    else await button(keep).press('Enter')
    await capture('keep',false,opener)
    const seed=await context.storageState()
    await context.close()
    const refit=action==='campaign'?'refit':'refitTheatre'
    const boardKey=action==='campaign'?'abyss.line.1':'abyss.breakwater.1'
    const hash=value=>createHash('sha256').update(value).digest('hex')
    const text=page=>page.innerText('#panel')
    const read=page=>page.evaluate(()=>[localStorage,sessionStorage].map(store=>Object.fromEntries(Object.entries(store).sort())))
    // Each branch starts on the same board. A failed replay cannot corrupt the
    // storage used by a later case, even on a build that overwrites newer turns.
    for(const branch of ['escape','keep','stale']){
      const tabs=await browser.newContext({viewport:{width:1280,height:720},storageState:seed})
      tabs.on('weberror',e=>report.errors.push(e.error().message))
      await tabs.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
      await tabs.addInitScript(()=>{
        window.boardWrites=[]
        for(const method of ['setItem','removeItem','clear']){
          const fn=Storage.prototype[method]
          Storage.prototype[method]=function(key,...args){
            if(this===localStorage)window.boardWrites.push([method,key])
            return fn.call(this,key,...args)
          }
        }
      })
      const a=await tabs.newPage(),b=await tabs.newPage()
      const screenshot=(page,stage)=>page.screenshot({path:out+'/'+screen+'-'+branch+'-'+stage+'.jpg',quality:90})
      const act=id=>a.locator('#panel [data-act='+id+']:visible')
      const detail=run.stages['other-'+branch]={}
      const check=(ok,issue)=>{if(!ok)report.losses.push({screen,stage:branch,issue})}
      await Promise.all([a,b].map(async page=>{await page.goto(url);await openBoard(page)}))
      const old=await text(a)
      assert.equal(old,await text(b))
      await act(opener).click()
      await act(keep).waitFor()
      await b.click('#panel [data-act='+refit+']')
      const newer=await read(a),after=await text(b)
      assert.notEqual(newer[0][boardKey],initial[0][boardKey])
      assert.notEqual(after,old)
      assert.equal(newer[0][key],fixture)
      detail.newPrimary=hash(newer[0][boardKey])
      detail.newText=hash(after)
      await screenshot(b,'newer')
      await a.bringToFront()
      await a.evaluate(()=>window.boardWrites.length=0)
      if(branch==='escape')await a.keyboard.press('Escape')
      else await act(keep).press('Enter')
      await act(opener).waitFor()
      detail.cancelFocus=await a.evaluate(()=>document.activeElement.dataset.act)
      check(detail.cancelFocus===opener,'cancel focus')
      assert.deepEqual(await read(a),newer,'cancel changed storage')
      await screenshot(a,'cancel')
      if(branch==='stale'){
        await act(refit).click()
        detail.reload=await a.evaluate(()=>{
          const el=document.querySelector('#panel [data-act=reloadBoard]')
          return el&&{text:el.innerText,focus:el===document.activeElement,visible:el.checkVisibility()}
        })
        await screenshot(a,'conflict')
        check(detail.reload?.focus&&detail.reload?.visible&&detail.reload.text==='Reload board','missing focused Reload board')
        if(detail.reload?.focus)await a.keyboard.press('Enter')
      }else{
        await a.keyboard.press('Escape')
        await a.waitForSelector('#panel',{state:'hidden'})
        check((await read(a))[0][boardKey]===newer[0][boardKey],'title changed primary')
        await openBoard(a)
      }
      await screenshot(a,'result')
      const final=await read(a)
      const visible=await text(a)
      detail.primary=hash(final[0][boardKey]||'')
      detail.visible=hash(visible)
      detail.state=visible.match(/(?:turn|day)\s+\d+\s*\/\s*\d+/i)?.[0]
      detail.writes=await a.evaluate(()=>window.boardWrites)
      check(final[0][boardKey]===newer[0][boardKey],'newer primary lost')
      check(visible===after,'newer board not displayed')
      check(JSON.stringify(final)===JSON.stringify(newer),'storage changed')
      if(branch==='stale')check(!detail.writes.length,'stale edit wrote storage')
      assert.equal(final[0][key],fixture)
      console.log(screen,branch,detail.state,detail.reload,detail.writes)
      await tabs.close()
    }
  }
  assert.deepEqual(report.errors,[])
  report.passed=report.losses.length===0
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
