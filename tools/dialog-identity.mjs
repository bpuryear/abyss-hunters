// BUILD=/tmp/dialog-before.html OUT=/tmp/dialog-old node tools/dialog-identity.mjs --baseline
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
  method:'Offline campaign boards. Mouse then keyboard opening, Escape then Enter on Keep. Compare all stored values against first board opening.',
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
    async function openBoard(){
      if(await p.isVisible('#campaignMenu'))await p.click('#campaignMenu')
      await p.click('#home [data-act='+action+']:visible')
      await button(opener).waitFor()
    }
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await openBoard()
    const initial=await storage()
    assert.equal(initial[0][key],fixture)
    run.storageKeys=initial.map(store=>Object.keys(store))
    run.storageHash=createHash('sha256').update(JSON.stringify(initial)).digest('hex')
    let expected=initial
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
      assert.deepEqual(await storage(),expected,screen+' '+stage+' changed storage')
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
    if(!baseline){
      // Advance the same board in a second tab while the first tab still
      // displays the original turn. Neither cancellation may save that turn.
      await button(opener).click()
      await button(keep).waitFor()
      const other=await context.newPage()
      await other.goto(url)
      await other.click('#campaignMenu')
      await other.click('#home [data-act='+action+']:visible')
      const refit=action==='campaign'?'refit':'refitTheatre'
      const boardKey=action==='campaign'?'abyss.line.1':'abyss.breakwater.1'
      await other.click('#panel [data-act='+refit+']')
      await other.screenshot({path:out+'/'+screen+'-other.jpg',quality:90})
      expected=await storage()
      assert.notEqual(expected[0][boardKey],initial[0][boardKey])
      assert.equal(expected[0][key],fixture)
      run.updatedStorageHash=createHash('sha256').update(JSON.stringify(expected)).digest('hex')
      await p.bringToFront()
      await press('Escape')
      await capture('other-escape',false,opener)
      await button(opener).press('Enter')
      await button(keep).press('Enter')
      await capture('other-keep',false,opener)
    }
    await context.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=report.losses.length===0
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
