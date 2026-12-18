// #397 #22. Inspect traffic during the incoming warning and keep Petrel loaded.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'
const shortcut=process.argv.includes('--shortcut'),priorView=process.argv.includes('--prior-view')
const contacts=shortcut||process.argv.includes('--contacts'),priorCue=process.argv.includes('--prior-cue')
const control=process.argv.includes('--control'),out=process.env.OUT||'results/evade-confirm'
const url='http://localhost/play',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const raw=(await readFile('docs/evidence/incoming-watch/close.json','utf8')).trim()
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={shortcut,priorView,control,contacts,priorCue,sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
async function play(width,height,scale,inspect=true){
  const row={width,height,scale,inspect}
  const id=width+(contacts?inspect?'-traffic':'-petrel':'')
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const pause='[data-act=pause]',fire='#weaponDrawer [data-act=fire]'
  async function brief(stage){
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    const panel=p.locator('#panel')
    row[stage]=await panel.innerText()
    console.log(width,stage,row[stage].slice(0,360))
    assert.match(row[stage],/Target Petrel · Loaded · Launch suspended/)
    assert.equal(row[stage].includes('Confirm Petrel in Contacts'),stage==='traffic'&&!control)
    assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight&&el.querySelector('.briefBody').scrollWidth<=el.querySelector('.briefBody').clientWidth))
    await p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
    await use('#panel [data-act=close]')
    await use('#deskClose')
    assert.equal(await p.innerText('#clock'),'02:27')
    assert.ok(await p.isVisible(pause+'.active'))
  }
  async function sample(){
    return p.evaluate(()=>({time:document.querySelector('#clock').innerText,
      helm:['heading','speed','depth'].map(id=>document.getElementById(id).value),
      target:document.querySelector('#weaponTarget').innerText,stock:document.querySelector('#tubeStatus').innerText}))
  }
  const target='#unitList [data-unit=C04]'
  async function readContact(stage,selected){
    if(!await p.isVisible('#unitList'))await use('#contactToggle')
    await p.clock.fastForward(100)
    const contact=p.locator(target)
    await contact.scrollIntoViewIfNeeded()
    const view=row[stage]=await contact.evaluate(el=>{
      const q=x=>document.querySelector(x)
      const r=el.getBoundingClientRect()
      const hit=e=>{
        const b=e.getBoundingClientRect()
        return e.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2))
      }
      return {name:el.querySelector('div').innerText,cue:el.querySelector('i').innerText,
        selected:q('#unitList [aria-pressed=true]').dataset.unit,owner:q('#helm .helmIdentity').innerText,
        exterior:q('#game').classList.contains('exterior'),camera:q('#watch').dataset.mode,
        time:q('#clock').innerText,weapon:q('#ownWeapons small').innerText,
        box:[r.x,r.y,r.width,r.height],fits:el.scrollWidth<=el.clientWidth+1,
        hit:hit(el),helm:hit(q('#speedEdit')),crew:q('#crewCall').checkVisibility()?q('#crewCall').innerText:'',
        mastGap:q('#patrolDesk').getBoundingClientRect().top-q('#mastBank').getBoundingClientRect().bottom,
        mast:['scopeDepth','mastToggle','scopeEnter'].map(id=>hit(q('#'+id)))}
    })
    console.log(id,stage,view.cue,view.weapon,view.camera,view.selected)
    await p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
    const cue=selected?'Selected':priorCue?'Select, keep view':'Confirm, keep view'
    assert.equal(view.cue,cue)
    assert.equal(await p.getByRole('button',{name:new RegExp('Petrel · Target.*'+cue),pressed:selected}).and(contact).count(),1)
    assert.equal(view.selected,selected?'C04':'P8')
    assert.ok(view.fits&&view.hit&&view.helm)
    assert.match(view.owner,/Sable/i)
    assert.equal(view.exterior,stage!=='chart')
    if(view.exterior){
      assert.equal(view.camera,'own')
      if(!priorCue){
        assert.ok(view.mastGap>=7,JSON.stringify(view))
        assert.ok(view.mast.every(Boolean))
      }
    }
    if(view.time==='02:27')assert.equal(view.crew.includes('Launch is manual.'),!priorCue)
    assert.ok(await p.isVisible(pause+'.active'))
  }
  try{
    p.setDefaultTimeout(90000)
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    await use('#crewCall [data-act=evade]')
    await brief('selected')
    if(inspect){
      await use('#contactToggle')
      await use('[data-unit=P8]')
      await use('#deskClose')
      await brief('traffic')
    }
    if(contacts){
      await readContact('chart',!inspect)
      await use('#deskClose')
      await p.keyboard.press('v')
      await p.clock.fastForward(100)
      await p.waitForSelector('#game.exterior #sea:visible')
      await readContact('exterior',!inspect)
      await p.keyboard.press('Home')
      await readContact('home',!inspect)
      await use('#deskClose')
    }
    await use('#ownWeapons')
    row.held=await sample()
    assert.equal(await p.isVisible(fire+':enabled'),false)
    await use(pause)
    for(let i=0;i<45;i++){
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.clock.fastForward(1000)
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
    row.end=await sample()
    assert.equal(row.end.time,'03:12')
    assert.equal(await p.isVisible(fire+':enabled'),!inspect)
    assert.deepEqual(row.end,{...row.held,time:'03:12'})
    if(contacts){
      await readContact('release',!inspect)
      if(inspect){
        if(shortcut){
          await use('#deskClose')
          const select='[data-act=preparedContact]'
          const btn=p.locator(select)
          row.note=await p.innerText('#tubeNote')
          assert.equal(row.note.includes('Camera stays put.'),!priorView)
          assert.equal(await btn.getAttribute('aria-describedby'),'tubeNote')
          assert.equal(await btn.innerText(),'Select Petrel and show Contacts')
          await btn.scrollIntoViewIfNeeded()
          await p.screenshot({path:out+'/'+id+'-shortcut.jpg',quality:90})
          const r=row.shortcut=await btn.boundingBox()
          await use(select)
          await p.clock.fastForward(100)
          assert.ok(await p.isVisible('#unitList'))
          assert.ok(await p.isVisible('#weaponDrawer'))
          assert.ok(await p.isVisible(fire+':enabled'))
          assert.ok(await p.locator('#weaponDrawer').evaluate(el=>el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1))
          assert.equal(await p.evaluate(()=>document.activeElement.id),'weaponTarget')
          const f=row.launch=await p.locator(fire).boundingBox()
          row.gap=f.y-r.y-r.height
          assert.ok(row.gap>=0,JSON.stringify({r,f}))
          if(width===1440)await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
          else await p.keyboard.press('Enter')
        }else await use(target)
        await readContact('confirmed',true)
        if(!priorCue&&!shortcut)assert.deepEqual(row.confirmed.box,row.release.box)
      }
    }else await use('[data-act=preparedContact]')
    assert.deepEqual(await sample(),row.end)
    assert.ok(await p.isVisible(fire+':enabled'))
    await p.screenshot({path:out+'/'+id+'-ready.jpg',quality:90})
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),raw)
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])for(const inspect of contacts&&!shortcut?[true,false]:[true])await play(...size,inspect)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
