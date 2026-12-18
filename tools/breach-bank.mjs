// BUILD=/tmp/bank-old.html OUT=/tmp/breach-before node tools/breach-bank.mjs --baseline
// OUT=results/breach-bank node tools/breach-bank.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {captainKey,saveWar} from '../captain-save.js'
import {clock} from '../operations.js'

const baseline=process.argv.includes('--baseline')
const systemsControl=process.argv.includes('--systems-control')
const out=process.env.OUT||'results/breach-bank',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
await mkdir(out,{recursive:true})

// Keep the first hit, but delay the follow-up until Kelda can strike back
// during flight. Replay only real patrol orders through the captain journal.
function fixture(choice){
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
  issue('prepare','vls')
  until(20)
  issue('fire')
  until(86)
  if(choice){
    // Same choices and clock without a camera, UI or Watch visit.
    issue('prepare','single')
    until(90)
    issue('fire')
    until(110)
    if(choice==='patch')issue('patch')
    else until(128)
  }
  const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
  assert.ok(saveWar({version:2,name:'Lynn',seed:7},[],s,inputs,null,storage).ok)
  return storage.value
}

async function play(browser,scale,choice,pointer){
  const viewport=scale===120?{width:1440,height:900}:{width:1920,height:1080}
  const raw=fixture(),kind=[scale,choice,pointer?"pointer":"keys"].join("-")
  const run={kind,viewport,scale,choice,pointer}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale,muted:true})},{name:captainKey,value:raw}]}
  ]}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=selector=>p.locator(selector+':visible').press('Enter')
  const paused=()=>p.isVisible('[data-act=pause].active')
  const press=k=>p.keyboard.press(k)
  const shot=name=>p.screenshot({path:out+'/'+kind+'-'+name+'.jpg',quality:90})
  const journal=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  async function advance(end){
    const [m,s]=(await p.innerText('#clock')).split(':').map(Number)
    for(let t=m*60+s;t<end;t++){
      if(await paused())await use('[data-act=pause]')
      await p.clock.fastForward(1000)
    }
    if(!await paused())await use('[data-act=pause]')
    assert.equal(await p.innerText('#clock'),clock(end))
  }
  async function activate(selector){
    if(!pointer)return use(selector)
    const {x,y,width,height}=await p.locator(selector+':visible').boundingBox()
    await p.mouse.click(x+width/2,y+height/2)
  }
  async function sample(name,time){
    await p.clock.fastForward(100)
    const state=run[name]=await p.evaluate(()=>{
      const boxes={},blocked=[],missing=[]
      const selectors=['#crewCall','#helm','#helm .helmIdentity','#wakeRun','#watch','#ownSystems','#ownWeapons',
        '#contactToggle','[data-act=chart]','[data-act=watchHistory]','#headingEdit','#speedEdit','#depthEdit',
        '[data-act=pause]','[data-act=rate]',...Array.from(document.querySelectorAll('#crewCall button:not([hidden])'),b=>'[data-act='+b.dataset.act+']')]
      for(const sel of selectors){
        const node=document.querySelector(sel)
        if(!node?.getClientRects().length){missing.push(sel);continue}
        const {left,top,right,bottom,width,height}=node.getBoundingClientRect()
        boxes[sel]={left,top,right,bottom}
        if(left<0||top<0||right>innerWidth||bottom>innerHeight||
          node.matches('button,input')&&!node.contains(document.elementFromPoint(left+width/2,top+height/2)))blocked.push(sel)
      }
      const c=boxes['#crewCall']
      const overlap=Object.entries(boxes).filter(([sel,b])=>c&&!document.querySelector('#crewCall').contains(document.querySelector(sel))&&
        b.left<c.right&&b.right>c.left&&b.top<c.bottom&&b.bottom>c.top).map(([sel])=>sel)
      const focus=document.activeElement
      const read=id=>document.getElementById(id).innerText
      const systems=document.querySelector('#ownSystems').getAttribute('aria-description')
      return {boxes,blocked,overlap,missing,systems,focus:focus.id||focus.dataset.act||focus.tagName,clock:read('clock'),
        owner:document.querySelector('#helm .helmIdentity').innerText,crew:read('crewCall'),helm:read('helm'),wake:read('wakeTitle'),plan:read('wakePlan'),watch:read('watch')}
    })
    console.log(kind,name,state.clock,state.focus,state.blocked,state.overlap,state.missing,state.crew)
    await shot(name)
    assert.equal(state.clock,clock(time))
    if(time<126){
      assert.equal(state.wake,baseline?'Torpedo · Kelda':'Your torpedo · Kelda')
      assert.equal(state.plan,clock(126-time)+' to report')
      assert.match(state.watch,/Torpedo camera/i)
    }
    if(!baseline){
      if(!systemsControl){
        assert.equal(state.systems,name==='assigned'?'Sable · Leaking · Drive patch · 30 s':'Sable · Leaking')
        assert.ok(await p.getByRole('button',{name:/^Systems$/i}).isVisible())
      }
      assert.match(state.owner,/^Sable · Manual$/i)
      assert.deepEqual(state.blocked,[])
      assert.deepEqual(state.overlap,[])
      assert.deepEqual(state.missing.filter(sel=>sel!=='#wakeRun'||time<126),[])
      assert.match(state.helm,/Order 9 kn/)
      state.speedLabel=await p.getAttribute('#speedEdit','aria-label')
      assert.match(state.speedLabel,/9 knots ordered/)
      if(name==='assigned')assert.match(state.helm,/Patch max 4 kn/)
      if(name==='offer'||name==='last'){
        assert.match(state.crew,/30s from now · Barring new hits/)
        state.decisionLines=await p.locator('#crewTask').evaluate(el=>{
          const range=document.createRange()
          range.setStart(el.firstChild,el.textContent.indexOf('Decide'))
          range.setEnd(el.firstChild,el.textContent.length)
          return range.getClientRects().length
        })
        assert.equal(state.decisionLines,1)
      }
      if(name==='offer'){
        assert.match(state.crew,/Speed goal · Patch 9 kn \/ Skip 5 kn/)
        assert.match(state.crew,/Sable/i)
        assert.match(state.crew,/drive/i)
        assert.match(state.crew,/18s/)
        assert.match(state.crew,/30s/)
        assert.match(state.crew,/Neither option has an estimated arrival at East/i)
        assert.match(state.crew,/1 kit/i)
        assert.match(state.crew,/Skip or timeout keeps the kit/)
        assert.match(state.helm,/Slowing to 5 kn/i)
        assert.match(state.crew,/4 kn limit · pumps off/i)
        assert.ok(state.boxes['[data-act=patch]']&&state.boxes['[data-act=declinePatch]'])
      }
    }
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),'01:26')
    await activate('#ownWeapons')
    await activate('[data-act=prepareSingle]')
    await advance(90)
    await activate('#weaponDrawer [data-act=fire]')
    await activate('#ownWeapons')
    await advance(109)
    await press('w')
    await advance(110)
    await sample('offer',110)
    if(choice==='patch'){
      await activate('[data-act=patch]')
      await sample('assigned',110)
      assert.ok(!await p.isVisible('[data-act=patch]'))
    }else{
      await advance(127)
      await sample('last',127)
      await use('[data-act=pause]')
      await p.locator('[data-act=declinePatch]').focus()
      await p.clock.fastForward(1000)
      await sample('timeout',128)
      assert.match(run.last.crew,/Decide in 1s/)
      assert.match(run.timeout.crew,/patch timed out · Kit kept/i)
      assert.ok(!await p.isVisible('[data-act=patch]'))
      if(!await paused())await use('[data-act=pause]')
    }
    const result=run.assigned||run.timeout
    assert.equal(result.focus,baseline?'stationsToggle':'ownSystems')
    assert.deepEqual(result.boxes['#helm'],run.offer.boxes['#helm'])
    await activate('[data-act=watchHistory]')
    await p.waitForSelector('#allLog:visible')
    assert.match(await p.innerText('#allLog'),/Sable hit/)
    await press('Escape')
    await press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await journal()
    assert.equal(saved,fixture(choice))
    run.savedHash=createHash('sha256').update(saved).digest('hex')
    await p.reload()
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),clock(choice==='patch'?110:128))
    assert.equal(await journal(),saved)
    run.restored=await p.getAttribute('#ownSystems','aria-description')
    if(!baseline&&!systemsControl)assert.equal(run.restored,result.systems)
  }catch(error){
    await shot('failure')
    throw error
  }finally{await p.close()}
}
const browser=await chromium.launch({args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  report.browser=browser.version()
  for(const scale of [120,150])for(const choice of ['patch','timeout'])await play(browser,scale,choice,(choice==='patch')===(scale===120))
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
