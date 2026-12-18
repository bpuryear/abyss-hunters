// KINDS=single MODES=on BUILD=/tmp/pre-return.html OUT=/tmp/return-before node tools/camera-return.mjs --baseline
// OUT=results/camera-return node tools/camera-return.mjs
import {anchors,checkAnchors} from './event-anchors.mjs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {fixture} from './prepared-order.mjs'
import {captainKey} from '../captain-save.js'
import {clock} from '../operations.js'

const prior=process.argv.includes('--prior-controls')
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/camera-return'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
await mkdir(out,{recursive:true})

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,prior,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}

async function play(kind,mode){
  const vertical=kind==='vls',launch=vertical?20:16,impact=vertical?44:52
  const viewport=vertical?{width:1920,height:1080}:{width:1440,height:900}
  const options={scale:vertical?100:120,followHits:mode!=='off',reduceMotion:mode==='reduced'}
  const name=kind+'-'+mode,run={name,viewport,options,views:[]}
  report.runs.push(run)
  const raw=fixture(kind)
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify(options)},{name:captainKey,value:raw}]}
  ]}})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const press=k=>p.keyboard.press(k)
  const use=sel=>p.locator(sel+':visible').press('Enter')
  const track='[data-act=trackWeapon]'
  const shot=label=>p.screenshot({path:out+'/'+name+'-'+label+'.jpg',quality:84})
  const paused=()=>p.isVisible('[data-act=pause].active')
  async function sample(label,time,event){
    await p.waitForSelector('#game.exterior #sea:visible')
    const controls=await anchors(p,baseline)
    const view={label,clock:await p.innerText('#clock'),mode:await p.getAttribute('#watch','data-mode'),
      owner:controls.owner,home:controls.home,subject:await p.innerText('#watch'),tracking:await p.isVisible(track),focus:controls.focus,boxes:controls.boxes}
    run.views.push(view)
    console.log(name,label,view.clock,view.mode,view.focus)
    if(['ready','launch','home','return'].includes(label))await shot(label)
    if(!run.start)run.start=controls
    if(!prior)checkAnchors(run.start,controls,label)
    if(!baseline)assert.match(view.owner,/^Sable · Manual$/i)
    if(!baseline)assert.deepEqual(view.home,event?['trackWeapon']:[],label)
    assert.equal(view.mode,event?'event':'own',label)
    assert.equal(view.clock,clock(time))
    if(event)assert.match(view.subject,/Target · Kelda/i)
    else assert.match(await p.textContent('#watch span'),/Sable/i)
    assert.equal(view.tracking,time>=launch&&label!=='ready'&&time<impact+6)
    assert.ok(!await p.isVisible('[data-act=fold]'))
  }
  async function cameras(label,expected){
    if(!await p.isVisible('#patrolDesk[data-page=Camera]'))await use('#cameraToggle')
    const current=await p.locator('#cameras button.active').allTextContents()
    const announced=await p.locator('#cameras [aria-current=true]').allTextContents()
    const watch=await p.innerText('#watch')
    const title=await p.innerText('#deskTitle')
    run.cameras??=[]
    run.cameras.push({label,current,announced,watch,title})
    if(label==='tracking')await shot('cameras')
    if(!prior){
      const tracking=vertical?'VLS camera':'Torpedo camera'
      assert.equal(title,label==='tracking'?tracking:label==='impact'?'Impact camera':'Camera')
      assert.deepEqual(current,expected,label)
      assert.deepEqual(announced,expected,label)
    }
    await press('Escape')
  }
  async function activate(selector,expected){
    await p.locator(selector+':visible').press('Space')
    const mode=await p.getAttribute('#watch','data-mode')
    const stopped=await paused()
    run.activations??=[]
    run.activations.push({selector,mode,paused:stopped,clock:await p.innerText('#clock')})
    if(prior){
      assert.equal(stopped,false)
      await use('[data-act=pause]')
      await use(selector)
    }else{
      assert.equal(stopped,true)
      assert.equal(mode,expected)
    }
  }
  async function advance(end){
    while(true){
      const t=Number((await p.innerText('#clock')).split(':')[1])
      if(t===end)break
      assert.ok(t<end)
      const rate=Number(await p.getAttribute('[data-rate].active','data-rate'))
      if(await paused()){
        await use('[data-act=pause]')
        await p.locator(track).focus()
      }
      await p.clock.fastForward(Math.min(1000,(end-t)*1000/rate))
      assert.notEqual(await p.innerText('#clock'),clock(t))
    }
    if(end<impact+6&&!await paused())await use('[data-act=pause]')
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    await press('v')
    await p.waitForSelector('#game.exterior #sea:visible')
    await p.clock.fastForward(100)
    await press('Home')
    await use('#ownWeapons')
    await press('t')
    await press('t')
    await sample('ready',launch,false)
    assert.equal(await p.getAttribute('[data-rate].active','data-rate'),'4')
    await use('#weaponDrawer [data-act=fire]')
    await p.clock.fastForward(100) // Render the paused cut before taking a shot.
    await sample('launch',launch,mode==='on')
    run.launchRate=await p.getAttribute('[data-rate].active','data-rate')
    console.log(name,'launch rate',run.launchRate)
    if(!baseline)assert.equal(run.launchRate,mode==='on'?'1':'4')
    await use('#ownWeapons')
    if(mode!=='on')await press('w')
    await sample('tracking',launch,true)
    if(!baseline){
      await cameras('tracking',[])
      await activate(track,'own')
      await cameras('home',['Sable'])
      await use('#cameraToggle')
      await use('[data-act=foeCam]')
      if(await p.isVisible('#patrolDesk'))await press('Escape')
      await cameras('contact',['Kelda'])
      await activate('[data-act=returnSable]','own')
      await activate(track,'event')
      if(prior)return
    }
    await press('Home')
    await sample('home',launch,false)
    await use('#contactToggle')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'deskClose')
    await press('w')
    await sample('rejoin',launch,true)
    if(!baseline)assert.equal(run.views.at(-1).focus,'contactToggle')
    if(baseline){
      assert.equal(run.launchRate,'4')
      assert.equal(run.views.at(-1).focus,'BODY')
      return
    }
    await press('v')
    await p.waitForSelector('#game:not(.exterior) #map:visible')
    assert.ok(await p.isVisible(track))
    await use(track)
    await sample('from-chart',launch,true)
    for(let i=0;i<3;i++)await press('t')
    await use('#cameraToggle')
    await advance(impact)
    await sample('impact',impact,true)
    await cameras('impact',[])
    await advance(impact+5)
    await sample('last',impact+5,true)
    await advance(impact+6)
    await sample('return',impact+6,false)
    assert.equal(run.views.at(-1).focus,'cameraToggle')
    assert.equal(await p.evaluate(key=>localStorage.getItem(key),captainKey),raw)
  }catch(error){
    await shot('failure')
    throw error
  }finally{await p.close()}
}
try{
  for(const mode of (process.env.MODES||'on,off,reduced').split(','))
    for(const kind of (process.env.KINDS||'single,vls').split(','))await play(kind,mode)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
