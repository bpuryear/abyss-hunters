// #22 #397. One prepared order, two decisions on the last renewal tick.
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {saveWar,captainKey,loadCaptain} from '../captain-save.js'
import {record} from '../single-check.js'
import {defaultKeys} from '../shortcuts.js'
const out=process.env.OUT||'results/track-window',baseline=process.argv.includes('--baseline')
const priorViews=process.argv.includes('--prior-views')
const views=priorViews||process.argv.includes('--views')
const priorIdentity=process.argv.includes('--prior-identity')
const fast=process.argv.includes('--fast')
const priorPause=process.argv.includes('--prior-pause')
const priorBank=process.argv.includes('--prior-bank')
const targetHeading=baseline||priorBank||priorViews||priorIdentity?'Order · Kelda':'Target · Kelda'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/watch',hash=x=>createHash('sha256').update(x).digest('hex')
await mkdir(out,{recursive:true})
const s=startCareerPatrol('raider'),inputs=[[0,'ocean207-2',0,'manual']]
function issue(key,value){
  if(key==='select')s.battle.selected=value
  else assert.ok(order(s,key,value))
  record(inputs,s,key,value)
}
function until(t){while(s.time<t){step(s);respond(s)}}
issue('survey','Sonar')
until(12)
issue('select','C05')
issue('prepare','heavy')
until(179)
issue('select','P8')
const store={getItem(){return this.raw??null},setItem(_,value){this.raw=value}}
assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,inputs,null,store).ok)
await writeFile(out+'/start.json',store.raw+'\n')
const report={fast,priorPause,baseline,views,priorViews,priorBank,priorIdentity,sha256:hash(body),runs:[],errors:[],passed:false}
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
async function play(width,height,scale,renew){
  const id=width+'-'+(renew?'renew':'lapse'),row={id,scale}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[
    {name:'options',value:JSON.stringify({scale,muted:true,keys:views&&width===1920?{...defaultKeys,view:'Digit8'}:undefined})},{name:captainKey,value:store.raw}
  ]}]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=async q=>{
    const el=p.locator(q+':visible')
    if(width===1440)await el.click()
    else await el.press('Enter')
  }
  const act=name=>use('[data-act='+name+']')
  async function advance(n){
    for(let i=0;i<n;i++){
      if(await p.isVisible('[data-act=pause].active'))await act('pause')
      await p.clock.fastForward(1000)
    }
    if(!await p.isVisible('[data-act=pause].active'))await act('pause')
  }
  async function switchViews(){
    const key=width===1440?'V':'8'
    row.views=[]
    async function check(stage,sea){
      const button=p.locator('[data-act='+(sea?'chart':'external')+']:visible')
      await button.waitFor()
      const view=await button.evaluate(el=>{
        const q=s=>document.querySelector(s),r=el.getBoundingClientRect()
        const k=el.querySelector('kbd')
        return {text:el.innerText,key:k.innerText,shown:k.checkVisibility(),shortcut:el.getAttribute('aria-keyshortcuts'),
          focused:el===document.activeElement,ring:el.matches(':focus-visible')&&parseFloat(getComputedStyle(el).outlineWidth)>0,
          fits:el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1,
          hit:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),box:[r.x,r.y,r.width,r.height],
          sea:q('#game').classList.contains('exterior'),clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
          helm:['heading','speed','depth'].map(id=>q('#'+id).value),
          selected:q('#contactToggle').getAttribute('aria-label'),order:q('#ownWeapons').getAttribute('aria-label')}
      })
      row.views.push({stage,...view})
      await p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:91})
      assert.equal(view.sea,sea)
      assert.equal(view.clock,'02:59')
      assert.ok(view.paused&&view.fits&&view.hit&&view.focused,JSON.stringify(view))
      if(width===1920)assert.ok(view.ring)
      assert.equal(view.shortcut,key)
      assert.equal(view.order,row.closed.weapon.label)
      assert.equal(view.selected,row.closed.contact.label)
      assert.deepEqual(view.box,row.views[0].box)
      assert.deepEqual(view.helm,row.views[0].helm)
      if(!priorViews){
        assert.ok(view.shown)
        assert.equal(view.key,key)
        await button.and(p.getByRole('button',{name:sea?'Switch to Chart':'Switch to Exterior',exact:true})).waitFor({timeout:2000})
      }
    }
    await check('chart',false)
    await act('external')
    await check('outside',true)
    await act('chart')
    await check('return',false)
    await p.keyboard.press(key==='8'?'Digit8':'KeyV')
    await check('shortcut',true)
    await p.keyboard.press('Space')
    assert.ok(await p.isVisible('#game.exterior #sea'))
    assert.ok(!await p.isVisible('[data-act=pause].active'))
    await p.keyboard.press('Space')
    await p.keyboard.press('Enter')
    await check('enter',false)
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),captainKey),store.raw)
  }
  async function closed(stage){
    const state=row[stage]=await p.evaluate(()=>{
      const read=id=>{
        const button=document.getElementById(id),small=button.querySelector('small')
        const r=button.getBoundingClientRect()
        return {text:button.innerText,label:button.getAttribute('aria-label'),
          detail:getComputedStyle(small,'::before').content,round:getComputedStyle(small,'::after').content,
          fits:button.scrollWidth<=r.width+1&&button.scrollHeight<=r.height+1&&small.scrollWidth<=small.clientWidth+1,
          box:[r.x,r.y,r.width,r.height]}
      }
      return {contact:read('contactToggle'),weapon:read('ownWeapons')}
    })
    await p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
    assert.ok(!await p.isVisible('#patrolDesk')&&!await p.isVisible('#weaponDrawer'))
    for(const k of ['contact','weapon']){
      assert.ok(state[k].fits)
      assert.deepEqual(state[k].box,row.closed[k].box)
    }
    if(priorIdentity)return
    assert.match(state.contact.detail,/Royal Viking Star/)
    assert.match(state.contact.label,/Traffic.*Royal Viking Star/)
    if(stage==='closed'||renew){
      assert.match(state.weapon.round,/Heavy torpedo/)
      assert.match(state.weapon.detail,/Target · Kelda/)
      assert.match(state.weapon.label,/Heavy torpedo.*Loaded.*Target Kelda/)
    }else assert.equal(state.weapon.detail,'none')
  }
  async function sample(stage){
    await p.clock.fastForward(100)
    const r=await p.evaluate(()=>{
      const text=q=>document.querySelector(q).innerText
      const drawer=document.querySelector('#weaponDrawer')
      const button=document.querySelector('#contactToggle'),r=button.getBoundingClientRect()
      const bank={contact:button.innerText,order:text('#ownWeapons'),box:[r.x,r.y,r.width,r.height],
        fits:button.scrollWidth<=r.width+1&&button.scrollHeight<=r.height+1,
        active:button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
      return {bank,clock:text('#clock'),drawer:drawer.innerText,stock:text('#tubeStatus'),target:text('#weaponTarget'),
        helm:['heading','speed','depth'].map(id=>document.getElementById(id).value),
        clipped:drawer.scrollHeight>drawer.clientHeight+1}
    })
    row[stage]=r
    console.log(id,stage,r.clock,r.drawer.replaceAll('\n',' / '))
    await p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:90})
    assert.equal(r.stock,baseline?'6 torpedoes · 1 VLS':'6 torpedoes · 1 VLS round')
    assert.ok(!r.clipped)
    assert.ok(r.bank.fits&&r.bank.active)
    assert.deepEqual(r.bank.box,row.open.bank.box)
    if(!baseline){
      const reselected=['selected','repeat'].includes(stage)
      const name=reselected?'Kelda':'Traffic'
      if(priorBank)assert.doesNotMatch(r.bank.contact,/Traffic|Kelda/)
      else{
        assert.ok(r.bank.contact.includes(name))
        assert.ok((await p.getAttribute('#contactToggle','aria-label')).includes(name))
      }
      if(r.target===targetHeading){
        const old=(reselected?'Ready':'Loaded')+' · Kelda'
        assert.ok(r.bank.order.includes(priorBank||priorIdentity?old:reselected?'Ready':'Reselect ship'))
      }
    }
    assert.deepEqual(r.helm,row.open.helm)
    return r
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await p.focus('#continueCareer')
    row.hint=await p.innerText('#menuHint')
    if(!baseline)assert.match(row.hint,/Heavy torpedo · Target Kelda · Loaded · Reselect to launch · Track expires in 13 s/)
    await p.screenshot({path:out+'/'+id+'-preview.jpg',quality:90})
    await use('#continueCareer')
    if(!baseline&&!priorBank)await closed('closed')
    if(views&&renew)await switchViews()
    await use('#ownWeapons')
    const open=await sample('open')
    assert.equal(open.target,targetHeading)
    if(!baseline)assert.match(open.drawer,/Track · 13 s left/)
    assert.ok(!await p.isVisible('[data-act=fire]'))
    if(!baseline)assert.match(open.drawer,/Select Kelda, then choose Update in Contacts now/)
    if(!baseline&&!priorBank)assert.match(open.drawer,/now · Takes 12 s/)
    if(renew){
      const back=p.locator('[data-act=preparedContact]:visible')
      const rect=await back.boundingBox()
      const point={x:rect.x+rect.width/2,y:rect.y+rect.height/2}
      await act('preparedContact')
      await p.clock.fastForward(100)
      row.selection=await p.evaluate(({x,y})=>{
        const hit=document.elementFromPoint(x,y)?.closest('button')
        return {focus:document.activeElement.id,under:hit?.dataset.act,contacts:!document.querySelector('#patrolDesk').hidden,
          update:document.querySelector('[data-act=updateContact]').textContent,
          mode:document.querySelector('#watch').dataset.mode}
      },point)
      row.controls=await p.evaluate(rect=>{
        const covered=[]
        for(const el of document.querySelectorAll('#weaponDrawer button:not([hidden])')){
          const r=el.getBoundingClientRect()
          if(rect.x<r.right&&rect.x+rect.width>r.left&&rect.y<r.bottom&&rect.y+rect.height>r.top)
            covered.push(el.dataset.act||el.id)
        }
        const clear=q=>{
          const el=document.querySelector(q),r=el.getBoundingClientRect()
          return r.width>0&&r.height>0&&[.1,.5,.9].every(u=>el.contains(document.elementFromPoint(r.left+r.width*u,r.top+r.height/2)))
        }
        return {covered,crew:clear('#crewTask'),flight:clear('[data-act=viewFlight]'),update:clear('[data-act=updateContact]')}
      },rect)
      console.log(id,row.selection)
      const selected=await sample('selected')
      assert.equal(row.selection.focus,'weaponTarget')
      assert.equal(row.selection.mode,'own')
      assert.equal(row.selection.update,priorBank||baseline?'Update Kelda track · 12 s':priorPause?'Update Kelda track · Takes 12 s':'Update Kelda track · 12 s after resume')
      assert.equal(selected.clock,open.clock)
      if(width===1440)await p.mouse.click(point.x,point.y)
      else await p.keyboard.press('Enter')
      const repeat=await sample('repeat')
      if(!baseline){
        assert.deepEqual(row.controls,{covered:[],crew:true,flight:true,update:true})
        assert.match(selected.drawer,/To wait longer, choose Update in Contacts now/)
        assert.ok(row.selection.contacts)
        assert.ok(!row.selection.under)
        assert.deepEqual(repeat,selected)
        assert.ok(await p.isVisible('[data-act=updateContact]:enabled'))
        assert.ok(await p.isVisible('[data-act=fire]:enabled'))
      }else if(repeat.target!==selected.target){
        await p.reload()
        await use('#continueCareer')
        await use('#ownWeapons')
        await act('preparedContact')
      }
      if(!await p.isVisible('#patrolDesk'))await use('#contactToggle')
      await act('updateContact')
      if(!baseline&&!priorBank){
        const button=p.locator('[data-act=updateContact]')
        const snapshot=()=>p.evaluate(()=>{
          const q=sel=>document.querySelector(sel)
          const el=q('[data-act=updateContact]')
          return {time:q('#clock').innerText,label:el.innerText,disabled:el.disabled,
            paused:q('[data-act=pause]').classList.contains('active'),focus:document.activeElement.dataset.act||document.activeElement.id,
            stock:q('#tubeStatus').innerText,track:q('#weaponWindow').innerText,order:q('#orderTrack').innerText,
            fits:el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1}
        })
        row.queued=await snapshot()
        assert.equal(row.queued.label,'Updating Kelda · 12 s'+(priorPause?'':' · Paused'))
        assert.ok(row.queued.disabled&&row.queued.paused&&row.queued.fits)
        assert.equal(row.queued.time,open.clock)
        assert.equal(row.queued.stock,open.stock)
        await p.clock.fastForward(15000)
        assert.deepEqual(await snapshot(),row.queued)
        await p.screenshot({path:out+'/'+id+'-queued.jpg',quality:90})
        assert.ok(await button.isVisible())
        if(fast){
          await act('rate')
          await use('[data-rate="4"]')
          assert.equal(await p.innerText('[data-act=rate]'),'4×')
          assert.ok((await snapshot()).paused)
          await act('pause')
          for(let tick=1;tick<=12;tick++){
            await p.clock.fastForward(250)
            const state=await snapshot()
            console.log(id,tick,state.time,state.label,state.paused)
            if(tick===4)row.running=state
            assert.equal(state.stock,open.stock)
            if(tick<12){
              assert.equal(state.label,'Updating Kelda · '+(12-tick)+' s')
              assert.ok(!state.paused)
            }else{
              row.finished=state
              assert.equal(state.time,'03:11')
              assert.equal(state.track,'Track · 180 s left')
              assert.ok(!state.disabled)
              assert.ok(await p.isVisible('[data-act=fire]:enabled'))
              await p.screenshot({path:out+'/'+id+'-finished.jpg',quality:90})
            }
          }
          return
        }
      }
      await use('[data-unit=P8]')
      await use('#deskClose')
    }
    await advance(1)
    const next=await sample('next')
    if(!baseline){
      assert.equal(next.drawer.split('12 s').length,2)
      assert.match(next.drawer,/Track · 12 s left/)
    }
    if(!baseline)assert.match(next.drawer,renew?/Updating Kelda · 11 s/:/Too late to update/)
    await advance(12)
    const end=await sample('end')
    if(!baseline)assert.match(end.drawer,renew?/Kelda track updated/:/Order cancelled · Round retained/)
    assert.equal(end.clock,'03:12')
    if(!baseline){
      if(renew)assert.match(end.drawer,/Track · 179 s left/)
      else assert.doesNotMatch(end.drawer,/Track · \d+ s left/)
    }
    assert.equal(end.target===targetHeading,renew)
    assert.ok(!await p.isVisible('[data-act=fire]'))
    await use('#closeWeapons')
    await p.keyboard.press('Escape')
    await act('leaveCareer')
    await act('saveCaptainExit')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await p.evaluate(key=>localStorage.getItem(key),captainKey)
    row.saved=hash(saved)
    const {replay:{state}}=loadCaptain({getItem:()=>saved})
    assert.equal(state.battle.selected,'P8')
    assert.equal(state.battle.prepared?.id,renew?'C05':undefined)
    assert.equal(state.battle.reportUntil.C05,renew?371:undefined)
    assert.equal(state.battle.ammo,6)
    assert.ok(!state.battle.career.heavySpent)
    await p.reload()
    await p.focus('#continueCareer')
    row.restoredHint=await p.innerText('#menuHint')
    if(!baseline){
      assert.equal(row.restoredHint.includes('Heavy torpedo · Target Kelda · Loaded'),renew)
      assert.doesNotMatch(row.restoredHint,/Ready to launch|Track expires in 13 s/)
    }
    await use('#continueCareer')
    if(!baseline&&!priorBank)await closed('restored')
    await use('#ownWeapons')
    assert.deepEqual(await sample('reload'),end)
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])for(const renew of fast?[true]:[true,false])await play(...size,renew)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
