// #395. Compare the same paused row by pointer and keyboard without advancing time.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {fixture} from './prepared-order.mjs'
import {captainKey} from '../captain-save.js'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'results/contact-cues',url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const baseline=process.argv.includes('--baseline-space')
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
async function play(width,height,scale,war){
  const name=[war?'war':'drill',width,scale].join('-'),run={name,checks:[]}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,followHits:true})},{name:captainKey,value:fixture('single')}]}
  ]}})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=s=>p.locator(s+':visible').press('Enter'),press=k=>p.keyboard.press(k)
  const shot=key=>p.screenshot({path:out+'/'+name+'-'+key+'.jpg',quality:88})
  const read=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').innerText,paused:!!document.querySelector('[data-act=pause].active'),
    orders:['heading','speed','depth'].map(id=>document.getElementById(id).value),
    mode:document.querySelector('#watch').dataset.mode
  }))
  const target=p.locator('#unitList [data-unit=C05]')
  async function checkTarget(selected){
    const cue=selected?'Selected':'Confirm, keep view'
    assert.equal(await target.locator('i').innerText(),cue)
    assert.equal(await p.getByRole('button',{name:new RegExp('Kelda · Target.*'+cue),pressed:selected}).and(target).count(),1)
    const rect=await target.boundingBox()
    assert.ok(await target.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    return rect
  }
  const open=async()=>{if(!await p.isVisible('#patrolDesk'))await use('#contactToggle')}
  const close=async()=>{if(await p.isVisible('#patrolDesk'))await use('#deskClose')}
  async function reopen(view){
    const before=await read()
    assert.ok(before.paused)
    await open()
    await press('Escape')
    assert.equal(await p.locator('#contactToggle:focus').count(),1)
    await press('Space')
    const after=await read(),opened=await p.isVisible('#patrolDesk[data-page=Contacts]')
    run.checks.push({view,action:'Escape then Space on Contacts',opened,before,after})
    assert.equal(opened,!baseline)
    if(baseline){
      assert.equal(after.paused,false)
      await use('[data-act=pause]')
    }else{
      assert.deepEqual(after,before)
      await press('Escape')
    }
    if(war)assert.equal(await p.innerText('#ownWeapons small'),baseline?'Ready · Kelda':'Ready')
    if(view==='Chart'){
      await p.locator('#map').focus()
      assert.equal(await p.locator('#map:focus').count(),1)
      await press('Space')
      assert.equal((await read()).paused,false)
      await press('Space')
      assert.deepEqual(await read(),before)
    }
  }
  async function select(id,cue,input,mode){
    await open()
    const row=p.locator('#unitList [data-unit='+id+']')
    assert.equal(await row.locator('i').innerText(),cue)
    assert.equal(await p.getByRole('button',{name:new RegExp(cue)}).and(row).count(),1)
    await row.scrollIntoViewIfNeeded()
    assert.ok(await p.locator('#speedEdit').evaluate(el=>{
      const {x,y,width,height}=el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(x+width/2,y+height/2))
    }),'speed control covered')
    assert.ok(await row.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'contact row overflow')
    const before=await read()
    assert.ok(before.paused)
    await shot(input)
    if(input==='keys')await row.press('Enter')
    else await row.click()
    const after=await read()
    run.checks.push({id,cue,input,before,after})
    assert.deepEqual(after,{...before,mode})
    assert.equal(await row.getAttribute('aria-pressed'),'true')
    const current=war?'Selected':'Select & view'
    assert.equal(await row.locator('i').innerText(),current)
    assert.equal(await p.getByRole('button',{name:new RegExp(current),pressed:true}).and(row).count(),1)
    if(war)assert.equal(await target.locator('i').innerText(),before.mode==='event'?'Select only':'Confirm, keep view')
    assert.equal(await p.locator('#helm .helmIdentity').isVisible(),true)
    assert.match(await p.innerText('#helm .helmIdentity'),/Sable/i)
    console.log(name,id,cue,input,mode)
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    if(war)await use('#continueCareer')
    else{
      for(const s of ['#newPatrol','[data-act=planner]','[data-mission=drill]','#advancedPlan'])await use(s)
      await p.fill('#encounterNumber','4')
      await use('#advancedPlan')
      await use('[data-act=launchPlan]')
      await p.waitForSelector('#game.patrolShell')
      await p.clock.fastForward(100)
      if(!(await read()).paused)await press('Space')
    }
    if(await p.isVisible('#game.exterior #sea'))await press('v')
    await reopen('Chart')
    await press('v')
    await p.clock.fastForward(100)
    await press('Home')
    await reopen('Exterior')
    if(baseline)return
    if(war){
      await use('#ownWeapons')
      assert.ok(await p.getByRole('region',{name:'Sable · Weapons',exact:true}).isVisible())
    }
    for(const input of ['pointer','keys']){
      if(war){
        const ready=await p.innerText('#ownWeapons small')
        assert.equal(ready,'Ready')
        assert.equal(await p.getAttribute('#ownWeapons small','data-detail'),'Target · Kelda')
        await select('P8','Select only',input,'own')
        assert.equal(await p.innerText('#ownWeapons small'),'Reselect ship')
        assert.ok(!await p.isVisible('[data-act=fire]:enabled'))
        await press('Home')
        assert.equal(await p.locator('#unitList [data-unit=P8]').getAttribute('aria-pressed'),'true')
        assert.equal(await p.innerText('#ownWeapons small'),'Reselect ship')
        assert.ok((await read()).paused)
        await shot(input+'-inspecting')
        const back=p.locator('[data-act=preparedContact]:visible')
        assert.equal(await back.textContent(),'Select Kelda and show Contacts')
        assert.equal(await p.innerText('#weaponTarget'),'Target · Kelda')
        const initial=await checkTarget(false)
        const direct=scale===120
        const control=direct?target:back
        const {x,y,width:w,height:h}=await control.boundingBox()
        const before=await read()
        for(let count=0;count<2;count++){
          if(input==='pointer')await p.mouse.click(x+w/2,y+h/2)
          else if(!count)await control.press('Enter')
          else await press('Enter')
          await p.clock.fastForward(100)
          assert.deepEqual(await read(),before)
          assert.equal(await p.innerText('#ownWeapons small'),ready)
          // After the drawer button disappears a second pointer click lands
          // on noninteractive text. Keyboard focus must stay on the heading.
          if(!count||direct||input==='keys'){
            assert.equal(await p.evaluate(()=>document.activeElement.dataset.unit||document.activeElement.id),direct?'C05':'weaponTarget')
          }
        }
        const final=await checkTarget(true)
        assert.deepEqual(final,initial)
        run.checks.push({input,action:'reselect twice',direct,initial,final,before,after:await read()})
        await shot(input+'-reselected')
        assert.equal(await p.innerText('#unitList [data-unit=P8] i'),'Select only')
        assert.equal(await p.innerText('#ownWeapons small'),ready)
        assert.ok(await p.isVisible('[data-act=fire]:enabled'))
      }else{
        await select('C06','Select & view',input,'observer')
        assert.match(await p.textContent('#watch span'),/Tern/i)
        await close()
        await press('Home')
        assert.equal((await read()).mode,'own')
      }
    }
    if(war){
      await close()
      await use('#weaponDrawer [data-act=fire]')
      await p.clock.fastForward(100)
      assert.equal((await read()).mode,'event')
      await select('P8','Select & return to Sable','chase','own')
      await close()
      await press('w')
      assert.equal((await read()).mode,'event')
      // The already selected neutral must still describe the camera change.
      await select('P8','Selected · Return to Sable','repeat-chase','own')
      await close()
      await press('w')
      await press('Home')
      assert.equal((await read()).mode,'own')
    }
  }catch(e){await shot('failure');throw e}
  finally{await p.close()}
}
try{
  for(const [width,height] of [[1440,900],[1920,1080]])for(const scale of [120,100])
    for(const war of [false,true])await play(width,height,scale,war)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
