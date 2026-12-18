import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {saveWar,loadCaptain} from '../captain-save.js'
import {clock} from '../operations.js'

const cue=process.argv.includes('--cue'),priorCue=process.argv.includes('--prior-cue')
const oldEdge=process.argv.includes('--old-edge'),edge=oldEdge||process.argv.includes('--edge')
const rebind=process.argv.includes('--rebind')
const vertical=process.argv.includes('--vls'),priorBrief=process.argv.includes('--prior-brief')
const scale=Number(process.env.SCALE||120)
const out=process.env.OUT||'results/impact-status'
const commit=process.env.COMMIT_CASE
if(edge)assert.ok(cue&&['pointer','cold-pointer'].includes(commit))
const coldReturn=commit==='cold' || commit==='cold-pointer'
const spaceAfterReturn=process.argv.includes('--space-after-return')
if(spaceAfterReturn)assert.ok((coldReturn||commit==='pointer')&&!process.argv.includes('--prior-loading'))
const priorRing=process.argv.includes('--prior-ring'),spaceHome=process.argv.includes('--space-home')
if(spaceHome)assert.ok(commit==='pointer'&&cue&&spaceAfterReturn&&!oldEdge)
const loading=coldReturn||['delayed','refocus','failed','newer'].includes(commit)
const priorLoading=process.argv.includes('--prior-loading')
const root=process.env.DIST||'dist'
const body=await readFile(loading?root+'/index.html':process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
await mkdir(out,{recursive:true})

function fixture(time,hold=false,withdraw=false){
  const s=startCareerPatrol('raider')
  const inputs=[[0,'ocean207-2',0,'manual']]
  function issue(key,value=null){
    record(inputs,s,key,value)
    if(key==='select')s.battle.selected=value
    else assert.ok(order(s,key,value),key)
  }
  function until(time){
    while(s.time<time){
      assert.ok(!s.result)
      step(s)
      respond(s)
    }
  }
  issue('survey','Sonar')
  until(12)
  issue('select','C05')
  issue('prepare',vertical?'vls':'single')
  until(vertical?28:16)
  issue('fire')
  if(time>51){
    until(52)
    issue('prepare','single')
    until(56)
    if(!hold)issue('fire')
    if(withdraw)issue('breakOff')
  }
  until(time)
  const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
  assert.ok(saveWar({version:2,name:'Ames',seed:7},[],s,inputs,null,storage).ok)
  return storage.value
}

const focusCheck=process.argv.includes('--focus'),priorFocus=process.argv.includes('--prior-focus')
const baseline=process.argv.includes('--baseline')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const pointer=commit==='cold-pointer'||commit==='pointer'||process.argv.includes('--pointer')
const result={priorRing,spaceHome,cue,priorCue,rebind,vertical,priorBrief,scale,pointer,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),baseline,runs:[],errors:[]}
try{
  const p=await browser.newPage({offline:true,viewport:{width:Number(process.env.WIDTH||1440),height:Number(process.env.HEIGHT||900)},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,muted:true,
      keys:rebind?{pause:'KeyX',view:'KeyV',log:'KeyK',rate:'KeyT'}:undefined})},{name:'abyss.captain.1',value:commit||focusCheck?fixture(56,true):fixture(51)}]}
  ]}})
  p.on('pageerror',e=>result.errors.push(e.message))
  const ocean=/\/assets\/ocean-[\w-]+\.js$/
  const gate=Promise.withResolvers()
  if(loading)result.sources={}
  await p.route('**/*',async r=>{
    const address=r.request().url()
    if(address===url)return r.fulfill({body,contentType:'text/html'})
    const {pathname}=new URL(address)
    if(!loading||!/^\/assets\/[\w.-]+$/.test(pathname))return r.abort()
    if(ocean.test(pathname)){
      await gate.promise
      if(commit==='failed')return r.abort()
    }
    if(!pathname.endsWith('.js'))return r.fulfill({path:root+pathname})
    const data=await readFile(root+pathname)
    result.sources[pathname]=createHash('sha256').update(data).digest('hex')
    await r.fulfill({body:data,contentType:'text/javascript'})
  })
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  async function use(selector){
    const el=p.locator(selector+':visible')
    if(!pointer)return el.press('Enter')
    const {x,y,width,height}=await el.boundingBox()
    await p.mouse.click(x+width/2,y+height/2)
  }
  const paused=()=>p.isVisible('[data-act=pause].active')
  async function seek(){
    await p.keyboard.press('n')
    for(let i=0;i<20&&!await paused();i++)await p.clock.fastForward(500)
    assert.ok(await paused())
  }
  async function inspect(time,label){
    assert.equal(await p.innerText('#clock'),clock(time))
    const capture=name=>p.screenshot({path:out+'/'+label+'-'+name+'.jpg',quality:87})
    const run={label,plan:await p.innerText('#wakePlan'),track:await p.innerText('[data-act=trackWeapon]'),event:await p.innerText('#eventStrip')}
    result.runs.push(run)
    if(!await p.isVisible('#weaponDrawer'))await use('#ownWeapons')
    await use('#contactToggle')
    run.contacts=await p.innerText('#unitList')
    run.weapons=await p.innerText('#weaponDrawer')
    await capture('chart')
    if(time===92){
      await use('#openReports')
      run.reports={}
      for(const t of [92,52,12]){
        await p.locator('#reportTime input').fill(String(t))
        const footer=run.reports[t]=await p.innerText('#reportDesk footer strong')
        assert.match(footer,/Kelda/)
        if(baseline||t===12)assert.doesNotMatch(footer,/Confirmed sunk|Damaged/)
        else assert.match(footer,t===52?/Damaged/:/Confirmed sunk/)
        if(label==='0132')await capture('reports-'+t)
      }
      await use('#closeReports')
    }
    await use('#deskClose')
    await use('#closeWeapons')
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    run.brief=await p.innerText('#panel')
    run.overflow=await p.locator('.briefBody').evaluate(el=>el.scrollHeight-el.clientHeight)
    await capture('brief')
    await p.keyboard.press('Escape')
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'brief')
    await use('#deskClose')
    assert.equal(await p.innerText('#clock'),clock(time))
    assert.ok(await paused())
    if(!priorBrief&&!baseline){
      assert.ok(run.brief.includes(time===92?'Kelda · Confirmed sunk · 01:32':'Kelda · Damaged · 00:52'))
      assert.match(run.brief,/After closing orders, W toggles the live impact camera/)
      assert.equal(run.brief.includes('Ready to launch'),time===56)
      assert.equal(run.brief.includes('One more hit'),time!==92)
      assert.equal(run.overflow,0)
    }
    await p.keyboard.press('k')
    await p.waitForSelector('#allLog:visible')
    run.history=await p.locator('#allLog [data-time]').evaluateAll(rows=>rows.map(r=>[+r.dataset.time,r.innerText]))
    const sunk=time===92
    const status=sunk?baseline?'Lost':'Confirmed sunk':'Damaged'
    assert.equal(run.track,baseline?'Track weapon [W]':'View impact [W]')
    assert.ok(run.plan.includes(sunk&&baseline?'Sunk':status),run.plan)
    if(time===56&&!baseline)assert.match(run.plan,/00:52/)
    assert.ok(run.event.includes(clock(sunk?92:52))&&run.event.includes('Kelda · '+status),run.event)
    assert.ok(run.contacts.includes('Kelda')&&run.contacts.includes(status),run.contacts)
    assert.ok(run.weapons.includes('Kelda')&&run.weapons.includes(
      sunk?'Confirmed sunk':time===56?'Single · Ready to launch':'Damaged'),run.weapons)
    const entries=phrase=>run.history.filter(([,text])=>text.startsWith(phrase)).map(([t])=>t)
    assert.deepEqual(entries('Kelda · Damaged'),[52])
    assert.deepEqual(entries('Kelda · Confirmed sunk'),sunk?[92]:[])
    assert.deepEqual(entries('Kelda · single torpedo ready'),vertical?(time===52?[]:[56]):time===52?[16]:[56,16])
    if(vertical)assert.deepEqual(entries('Kelda · VLS round ready'),[20])
    console.log(label,run.plan,run.track,run.event.trim())
    await capture('history')
    await p.keyboard.press('Escape')
  }
  await use('#continueCareer')
  async function cameraFocus(){
    result.viewport=p.viewportSize()
    result.priorFocus=priorFocus
    const track='[data-act=trackWeapon]'
    const active=()=>p.evaluate(()=>document.activeElement.dataset.act||document.activeElement.id||document.activeElement.tagName)
    const helm=()=>p.evaluate(()=>['heading','speed','depth'].map(id=>document.getElementById(id).value))
    const initial=await helm()
    async function check(stage){
      await p.clock.fastForward(100)
      const row={stage,focus:await active(),time:await p.innerText('#clock'),paused:await paused(),
        watch:await p.innerText('#watch'),orders:await p.isVisible('#patrolDesk'),helm:await helm()}
      result.runs.push(row)
      console.log(row)
      assert.deepEqual(row.helm,initial)
      assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.captain.1')),fixture(56,true))
      return row
    }
    await use('#patrolTaskNow')
    await use('#patrolDesk [data-act=brief]')
    await p.keyboard.press('Escape')
    await use('#deskClose')
    await p.keyboard.press('w')
    await p.waitForSelector('#game.exterior #sea:visible')
    const impact=await check('impact')
    assert.match(impact.watch,/Impact camera/)
    assert.equal(impact.focus,priorFocus?'patrolTaskNow':'trackWeapon')
    await p.screenshot({path:out+'/impact.jpg',quality:88})
    await p.keyboard.press('w')
    const home=await check('return')
    assert.match(home.watch,/Sable/i)
    assert.equal(home.focus,impact.focus)
    await p.keyboard.press('Space')
    const space=await check('space')
    await p.screenshot({path:out+'/space.jpg',quality:88})
    assert.equal(space.orders,priorFocus)
    for(const row of result.runs)assert.ok(row.paused&&row.time==='00:56')
    if(priorFocus)await use('#deskClose')
    else {
      assert.match(space.watch,/Impact camera/)
      await p.keyboard.press('Home')
    }
    await use('[data-act=pause]')
    await use(track)
    await p.clock.fastForward(1000)
    const last=await check('last')
    assert.equal(last.time,'00:57')
    assert.match(last.watch,/Impact camera/)
    await p.clock.fastForward(1000)
    const expired=await check('expired')
    assert.equal(expired.time,'00:58')
    assert.equal(expired.focus,'cameraToggle')
    assert.ok(!await p.isVisible(track))
    await p.screenshot({path:out+'/expired.jpg',quality:88})
    await use('[data-act=pause]')
    await use('#ownWeapons')
    assert.ok(await p.isEnabled('[data-act=fire]'))
    assert.match(await p.innerText('#weaponDrawer'),/Launch · Kelda/i)
    await use('#closeWeapons')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await p.evaluate(()=>localStorage.getItem('abyss.captain.1'))
    assert.equal(saved,fixture(58,true))
    result.packetSha256=createHash('sha256').update(saved).digest('hex')
    if(pointer){
      await p.evaluate(raw=>localStorage.setItem('abyss.captain.1',raw),fixture(56,true))
      await p.reload()
      await use('#continueCareer')
      await p.locator('#map').focus()
      await p.keyboard.press('w')
      await p.waitForSelector('#game.exterior #sea:visible')
      result.chartFocus=await active()
      await p.keyboard.press('Space')
      result.chartPaused=await paused()
      assert.equal(result.chartFocus,'chart')
      assert.equal(result.chartPaused,false)
    }
  }
  async function commitment(){
    const track='[data-act=trackWeapon]',withdraw='#crewCall [data-act=breakOff]'
    const packet=()=>p.evaluate(()=>localStorage.getItem('abyss.captain.1'))
    const active=()=>p.evaluate(()=>document.activeElement.dataset.act||document.activeElement.id||document.activeElement.tagName)
    const helm=()=>p.evaluate(()=>['heading','speed','depth'].map(id=>document.getElementById(id).value))
    const original=fixture(56,true),initial=await helm()
    const decode=raw=>loadCaptain({getItem:()=>raw}).replay
    const commands=decode(original).inputs
    const key=name=>p.keyboard.press(name)
    const row={mode:commit,viewport:p.viewportSize(),steps:[]}
    result.runs.push(row)
    async function measure(){
      const m=await p.locator(track).evaluate(el=>{
        const rect=el.getBoundingClientRect(),strip=el.parentElement.getBoundingClientRect()
        const cap=getComputedStyle(el,'::after'),style=getComputedStyle(el)
        const overlaps=[...document.querySelectorAll('#top .timer,#patrolTaskNow,#crewCall,#watch')].filter(other=>{
          const r=other.getBoundingClientRect()
          return r.width&&r.height&&strip.left<r.right&&strip.right>r.left&&strip.top<r.bottom&&strip.bottom>r.top
        }).map(el=>el.id||el.className)
        const visible=!!rect.width
        return {visible,strip:[strip.x,strip.y,strip.width,strip.height],plan:document.querySelector('#wakePlan').innerText,action:el.textContent,focus:document.activeElement===el,
          cue:visible&&cap.visibility==='visible'&&cap.content.includes('Space'),
          outline:style.outline,box:[rect.x,rect.y,rect.width,rect.height],overlaps,
          fits:rect.left>=strip.left&&rect.right<=strip.right&&rect.top>=strip.top&&rect.bottom<=strip.bottom&&el.scrollWidth<=el.clientWidth+1}
      })
      const shown=m.visible&&m.focus&&m.action==='View impact [W]'&&!priorCue
      assert.equal(m.cue,shown,JSON.stringify(m))
      const ring=/rgb\(255, 207, 136\).*2px/
      if(shown)assert.match(m.outline,ring)
      if(spaceHome&&!priorRing)assert.equal(ring.test(m.outline),m.visible&&m.focus,JSON.stringify(m))
      if(m.visible){
        assert.ok(m.fits,JSON.stringify(m))
        assert.deepEqual(m.overlaps,[])
      }
      return m
    }
    async function sample(stage,time=56,running=false){
      const record={stage,focus:await active(),time:await p.innerText('#clock'),paused:await paused(),
        camera:await p.isVisible('#game.exterior')?await p.innerText('#watch'):'chart',
        offered:await p.isVisible(withdraw),helm:await helm()}
      console.log(stage,record.focus,record.time,record.camera,record.offered)
      if(cue)record.button=await measure()
      row.steps.push(record)
      assert.equal(record.time,clock(time))
      assert.equal(record.paused,!running)
      assert.deepEqual(record.helm,initial)
      return record
    }
    async function tabTo(id){
      for(let i=0;i<90;i++){
        if(await active()===id)return i
        await key('Tab')
      }
      assert.fail('Tab did not reach '+id)
    }
    assert.ok(loading||['settled','tab','direct','rapid','pointer','weapons','idle'].includes(commit))
    const deliberate=['settled','tab','direct'].includes(commit)||spaceAfterReturn&&!pointer
    const from=commit==='weapons'?'ownWeapons':['tab','refocus','newer'].includes(commit)?'patrolTaskNow':'breakOff'
    if(cue){
      await tabTo('trackWeapon')
      const chart=await sample('chart focus')
      await key('Tab')
      const blurred=await sample('chart blur')
      assert.ok(!blurred.button.focus)
      assert.deepEqual(chart.button.box,blurred.button.box)
    }
    row.tabs=await tabTo(from)
    assert.ok((await sample('start')).offered)
    const origin=await p.locator(track).boundingBox()
    async function edgeClick(){
      await p.mouse.click(origin.x+origin.width*.9,origin.y+origin.height*.25)
    }
    async function checkTarget(){
      const hits=await p.locator(track).evaluate((button,r)=>{
        const points=[.1,.5,.9]
        return points.flatMap(x=>points.map(y=>button.contains(document.elementFromPoint(r.x+r.width*x,r.y+r.height*y))))
      },origin)
      row.target={origin,hits,current:await p.locator(track).boundingBox()}
      if(!oldEdge){
        assert.ok(hits.every(Boolean),JSON.stringify(row.target))
        assert.deepEqual(row.target.current,origin)
      }
    }
    // Observe native dispatch without focusing a locator or adding a wait
    // between the two W inputs. The tracking button changes its destination.
    await p.evaluate(()=>{
      window.cameraInputs=[]
      for(const type of ['keydown','click'])document.addEventListener(type,event=>{
        if(!event.isTrusted||type==='keydown'&&event.code==='Tab')return
        const target=event.target.closest('button')||event.target
        window.cameraInputs.push({type,code:event.code,detail:event.detail,
          target:target.dataset.act||target.id,exterior:document.querySelector('#game').classList.contains('exterior'),
          track:document.querySelector('[data-act=trackWeapon]').innerText})
      },true)
    })
    const camera=commit!=='direct'&&commit!=='idle'
    if(coldReturn){
      const pending=p.waitForRequest(ocean)
      const bounds=await p.locator(track).boundingBox()
      const toggle=()=>edge?edgeClick():pointer?p.mouse.click(bounds.x+bounds.width/2,bounds.y+bounds.height/2):key('w')
      await toggle()
      await pending
      if(edge)await checkTarget()
      await toggle()
      const waiting=await sample('second input during load')
      assert.equal(waiting.camera,'chart')
      gate.resolve()
      await p.waitForSelector('#game.exterior #sea:visible')
      await p.clock.fastForward(100)
      const returned=await sample('return')
      await p.screenshot({path:out+'/return.jpg',quality:88})
      assert.match(returned.camera,priorLoading?/Impact camera/:/Sable/i)
      assert.equal(returned.focus,pointer?'trackWeapon':from)
      assert.ok(returned.offered)
    }else if(loading){
      row.priorLoading=priorLoading
      const pending=p.waitForRequest(ocean)
      await key('w')
      await pending
      if(commit==='refocus')await key('Tab')
      const newer=commit==='newer'?'breakOff':'patrolTaskNow'
      row.moved=await tabTo(newer)
      assert.ok(row.moved>0)
      assert.equal((await sample('pending')).camera,'chart')
      gate.resolve()
      if(commit==='failed'){
        await p.waitForSelector('#panel:visible')
        assert.match(await p.innerText('#panel'),/Exterior view unavailable/i)
        await key('Escape')
      }else await p.waitForSelector('#game.exterior #sea:visible')
      await p.clock.fastForward(100)
      const opened=await sample('resolved')
      assert.equal(opened.focus,priorLoading&&commit!=='failed'&&commit!=='newer'?'trackWeapon':newer)
      assert.ok(opened.offered)
      if(commit==='delayed')await p.screenshot({path:out+'/focus.jpg',quality:88})
      if(commit==='failed')assert.equal(opened.camera,'chart')
      else assert.match(opened.camera,/Impact camera/)
      if(newer==='patrolTaskNow'){
        await key('Space')
        const space=await sample('space')
        assert.equal(await p.isVisible('#patrolDesk'),opened.focus===newer)
        if(opened.focus===newer)await use('#deskClose')
        else assert.match(space.camera,/Sable/i)
      }
    }else if(camera){
      const click=commit==='pointer'
      const toggle=()=>edge?edgeClick():click?use(track):key('w')
      await toggle()
      if(commit!=='rapid'){
        await p.waitForSelector('#game.exterior #sea:visible')
        await p.clock.fastForward(100)
        const first=await sample('follow')
        assert.match(first.camera,/Impact camera/)
        if(edge){
          await p.screenshot({path:out+'/follow.jpg',quality:88})
          await checkTarget()
        }
        assert.equal(first.focus,click||commit==='tab'?'trackWeapon':from)
        if(commit==='tab'){
          row.reselect=await tabTo('breakOff')
          assert.ok((await sample('deliberate focus')).offered)
        }
      }
      if(spaceHome){
        assert.equal(await packet(),original)
        await key('Space')
      }else await toggle()
      await p.clock.fastForward(100)
      const home=await sample('return')
      if(oldEdge){
        assert.match(home.camera,/Impact camera/)
        assert.equal(await packet(),original)
        await p.screenshot({path:out+'/miss.jpg',quality:88})
        row.inputs=await p.evaluate(()=>window.cameraInputs)
        return
      }
      assert.match(home.camera,/Sable/i)
      assert.ok(home.offered)
      assert.equal(home.focus,click?'trackWeapon':commit==='tab'?'breakOff':from)
      if(cue||commit==='settled'||commit==='weapons')await p.screenshot({path:out+'/return.jpg',quality:88})
    }
    if(edge)assert.deepEqual(await p.locator(track).boundingBox(),origin)
    if(spaceAfterReturn){
      assert.equal(await packet(),original)
      row.spaceAfterReturn=true
      await key('Space')
      const after=await sample('activate')
      assert.equal(after.offered,pointer)
      assert.match(after.camera,pointer?/Impact camera/:/Sable/i)
      await p.screenshot({path:out+'/activated.jpg',quality:88})
    }else if(deliberate||commit==='weapons'){
      await key(commit==='tab'?'Enter':'Space')
      const after=await sample('activate')
      assert.equal(after.offered,!deliberate)
      if(commit==='weapons'){
        assert.ok(await p.isVisible('#weaponDrawer'))
        await use('#closeWeapons')
      }
    }
    row.inputs=await p.evaluate(()=>window.cameraInputs)
    const clicks=row.inputs.filter(e=>e.type==='click')
    assert.equal(clicks.filter(e=>e.target==='breakOff').length,deliberate?1:0)
    if(coldReturn){
      if(spaceAfterReturn){
        const target=pointer?'trackWeapon':'breakOff'
        assert.deepEqual(row.inputs.slice(-2).map(e=>[e.type,e.target,e.code||e.detail]),
          [['keydown',target,'Space'],['click',target,0]])
      }
      const beforeSpace=spaceAfterReturn?row.inputs.slice(0,-2):row.inputs
      const toggles=beforeSpace.filter(e=>pointer?e.type==='click'&&e.target==='trackWeapon':e.code==='KeyW')
      assert.deepEqual(toggles.map(e=>e.exterior),[false,false])
      assert.deepEqual(toggles.map(e=>e.track),['View impact [W]',priorLoading?'View impact [W]':'Return to Sable [Home]'])
    }else if(commit==='pointer'){
      assert.deepEqual(clicks.map(e=>[e.target,e.detail,e.track]),[
        ['trackWeapon',1,'View impact [W]'],['trackWeapon',spaceHome?0:1,'Return to Sable [Home]'],
        ...(spaceAfterReturn?[['trackWeapon',0,'View impact [W]']]:[])
      ])
    }else if(camera&&!loading){
      const toggles=row.inputs.filter(e=>e.code==='KeyW')
      assert.deepEqual(toggles.map(e=>e.track),['View impact [W]','Return to Sable [Home]'])
    }
    assert.equal(await packet(),original)
    if(spaceHome){
      assert.deepEqual(row.inputs.filter(e=>e.type==='keydown').map(e=>[e.code,e.target,e.track]),[
        ['Space','trackWeapon','Return to Sable [Home]'],['Space','trackWeapon','View impact [W]']
      ])
      await key('Tab')
      const away=await sample('follow blur')
      assert.ok(!away.button.focus)
      assert.deepEqual(away.button.box,[origin.x,origin.y,origin.width,origin.height])
      await key('Shift+Tab')
      assert.equal(await active(),'trackWeapon')
    }
    if(commit==='pointer'&&spaceAfterReturn){
      await key('Home')
      if(cue){
        const focused=await measure()
        await key('Tab')
        const blur=await sample('return blur')
        assert.ok(!blur.button.focus)
        assert.deepEqual(blur.button.box,focused.box)
        await key('Shift+Tab')
        assert.equal(await active(),'trackWeapon')
        assert.deepEqual((await measure()).box,focused.box)
      }
    }
    if(rebind)await key('x')
    else await use('[data-act=pause]')
    if(commit==='pointer')await use(track)
    await p.clock.fastForward(1000)
    const last=await sample('last',57,true)
    assert.equal(last.offered,!deliberate)
    if(commit==='pointer')assert.match(last.camera,/Impact camera/)
    await p.clock.fastForward(1000)
    const end=await sample('expiry',58,true)
    assert.ok(!await p.isVisible(track))
    if(commit==='pointer')assert.equal(end.focus,'cameraToggle')
    await use('[data-act=pause]')
    await key('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await packet()
    const expected=fixture(58,true,deliberate)
    const replay=decode(saved)
    row.added=replay.inputs.slice(commands.length)
    row.count=replay.inputs.length
    assert.deepEqual(row.added,deliberate?[[56,'breakOff',null]]:[])
    assert.equal(saved,expected)
    row.sha256=createHash('sha256').update(saved).digest('hex')
    await p.reload()
    await use('#continueCareer')
    const resumed=await sample('continue',58)
    assert.equal(resumed.offered,!deliberate)
    assert.equal(await packet(),saved)
    await use('#ownWeapons')
    row.weapons=await p.innerText('#weaponDrawer')
    assert.match(row.weapons,deliberate?/Launches locked until port/i:/Launch · Kelda/i)
  }
  if(commit)await commitment()
  else if(focusCheck)await cameraFocus()
  else await playSequence()
  async function playSequence(){
    assert.equal(await p.innerText('#clock'),clock(51))
    await seek()
    await inspect(52,'0052')
    await use('#ownWeapons')
    await use('[data-act=prepareSingle]')
    await seek()
    await inspect(56,'0056')
    await use('#ownWeapons')
    await use('[data-act=fire]')
    await seek()
    if(!vertical&&!baseline){
      assert.equal(await p.innerText('#clock'),'01:28')
      result.splash=await p.innerText('#crewCall')
      assert.match(result.splash,/Charges in the water/)
      await seek()
    }
    await inspect(92,'0132')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const packet=()=>p.evaluate(()=>localStorage.getItem('abyss.captain.1'))
    const expected=fixture(92)
    assert.equal(await packet(),expected)
    result.packetSha256=createHash('sha256').update(expected).digest('hex')
    await p.reload()
    await use('#continueCareer')
    await inspect(92,'0132-reload')
    assert.equal(await packet(),expected)
    assert.deepEqual(result.runs[3],{...result.runs[2],label:'0132-reload'})
    if(process.argv.includes('--camera')){
      await use('#patrolTaskNow')
      await use('#patrolDesk [data-act=brief]')
      await p.keyboard.press('Escape')
      await use('#deskClose')
      await p.keyboard.press('w')
      await p.waitForSelector('#game.exterior #sea:visible')
      await p.clock.fastForward(200)
      result.camera=await p.innerText('#watch')
      assert.match(result.camera,/Impact camera/)
      await p.screenshot({path:out+'/impact.jpg',quality:90})
      await p.keyboard.press('w')
      await p.clock.fastForward(100)
      assert.equal(await p.innerText('[data-act=trackWeapon]'),'View impact [W]')
      assert.equal(await p.innerText('#clock'),'01:32')
      assert.ok(await paused())
      assert.equal(await packet(),expected)
    }
  }
  assert.deepEqual(result.errors,[])
  result.passed=true
}finally{
  await writeFile(out+'/results.json',JSON.stringify(result,null,2)+'\n')
  await browser.close()
}
