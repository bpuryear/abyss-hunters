// BUILD=/tmp/camera-prior.html OUT=/tmp/warn-before node tools/counterstrike-camera.mjs --baseline
// OUT=results/counterstrike-camera node tools/counterstrike-camera.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {startCareerPatrol} from '../captain-patrol.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {record} from '../single-check.js'
import {saveWar} from '../captain-save.js'
import {clock} from '../operations.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/counterstrike-camera'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
await mkdir(out,{recursive:true})

function fixture(){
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
  until(43)
  const storage={value:null,getItem(){return this.value},setItem(_,v){this.value=v}}
  assert.ok(saveWar({version:2,name:'Lynn',seed:7},[],s,inputs,null,storage).ok)
  return storage.value
}

const raw=fixture()
const browser=await chromium.launch({args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader'],executablePath:process.env.CHROME||'/usr/bin/chromium'})
const result={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
async function play(width,height,scale){
  const run={width,height,scale}
  result.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:'abyss.captain.1',value:raw}]}
  ]}})
  p.on('pageerror',e=>result.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const use=selector=>p.locator(selector+':visible').press('Enter')
  const paused=()=>p.isVisible('[data-act=pause].active')
  const press=k=>p.keyboard.press(k)
  const shot=name=>p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:90})
  async function advance(end){
    const start=(await p.innerText('#clock')).split(':').map(Number)
    for(let i=start[0]*60+start[1];i<end;i++){
      if(await paused())await use('[data-act=pause]')
      await p.clock.fastForward(1000)
    }
    if(!await paused())await use('[data-act=pause]')
    assert.equal(await p.innerText('#clock'),clock(end))
  }
  async function view(name,camera){
    await p.waitForSelector(camera?'#game.exterior #sea:visible':'#game:not(.exterior) #map:visible')
    await p.clock.fastForward(100)
    const selector=camera&&baseline?'#dispatch':'#patrolTaskNow'
    assert.ok(await p.isVisible(selector))
    run[name]=await p.innerText(selector)
    assert.ok(await paused())
    assert.equal(await p.innerText('#clock'),clock(['impact','chart'].includes(name)?44:84))
    if(camera){
      run[name+'Watch']=await p.innerText('#watch')
      assert.match(run[name+'Watch'],/KELDA\s+Impact camera/i)
      if(baseline)assert.match(run[name],/Sable · All clear/)
      else{
        assert.ok(await p.isVisible('#ownSystems'))
        assert.match(await p.innerText('#ownSystems'),/Hull 100%/)
      }
      run[name+'Fit']=await p.locator(selector+' span').evaluate(el=>[el.scrollWidth,el.clientWidth])
      const [needed,available]=run[name+'Fit']
      assert.ok(needed<=available,'Camera objective truncated')
    }
    await shot(name)
  }
  async function watch(name){
    await press('k')
    await p.waitForSelector('#allLog:visible')
    run[name]=await p.locator('#allLog [data-time]').evaluateAll(rows=>rows.map(r=>[+r.dataset.time,r.innerText]))
    const resolved=run[name].filter(([,line])=>line.includes('Counterstrike prevented'))
    assert.equal(resolved.length,baseline?0:1)
    if(!baseline)assert.equal(resolved[0][0],84)
    assert.ok(run[name].some(([time,line])=>time===84&&line.includes(baseline?'Kelda · Lost':'Kelda · Confirmed sunk')))
    await shot(name)
    await press('Escape')
  }
  try{
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),'00:43')
    await press('w')
    await p.waitForSelector('#game.exterior #sea:visible')
    await advance(44)
    await view('impact',true)
    await press('v')
    await view('chart',false)
    assert.match(run.chart,/Sink Kelda\s+Counterstrike in 01:06/)
    assert.match(run.impact,/Sink Kelda/)
    assert.equal(run.impact.includes('Counterstrike in 01:06'),!baseline)
    await use('#ownWeapons')
    await use('[data-act=prepareSingle]')
    await advance(48)
    await use('#weaponDrawer [data-act=fire]')
    await use('#ownWeapons')
    await advance(83)
    await press('w')
    await p.waitForSelector('#game.exterior #sea:visible')
    await advance(84)
    await view('sunk',true)
    await press('v')
    await view('secured',false)
    for(const text of [run.sunk,run.secured]){
      assert.match(text,/Kelda sunk/)
      assert.doesNotMatch(text,/Counterstrike/)
    }
    await watch('history')
    await press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    await p.reload()
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),'01:24')
    await watch('reload')
    assert.deepEqual(run.reload,run.history)
  }catch(error){
    console.error(await p.innerText('body'))
    throw error
  }finally{await p.close()}
}

try{
  await play(1440,900,120)
  await play(1920,1080,100)
  assert.deepEqual(result.errors,[])
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(result,null,2)+'\n')
}
