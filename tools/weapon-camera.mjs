// OUT=results/weapon-camera node tools/weapon-camera.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/weapon-camera',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const report={sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[],passed:false}
await mkdir(out,{recursive:true})

async function play(browser,kind,prep,flight,width,height,scale){
  const run={kind,width,height,scale}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  const use=s=>p.locator(s+':visible').press('Enter')
  const press=k=>p.keyboard.press(k)
  const tick=ms=>p.clock.fastForward(ms)
  const desk=p.locator('#patrolDesk:visible')
  const paused=()=>p.locator('[data-act=pause].active').isVisible()
  const fire='#weaponDrawer [data-act=fire]',track='[data-act=trackWeapon]'
  const shot=name=>p.screenshot({path:out+'/'+kind+'-'+name+'.jpg',quality:90})
  const launched=12+prep,weapon=kind==='Vls'?'VLS':'Torpedo'
  async function contacts(){
    if(await desk.isVisible())return
    await use('#stationsToggle')
    await desk.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
  }
  const drawer=p.locator('#weaponDrawer:visible')
  async function weapons(){
    if(!await drawer.isVisible())await use('#ownWeapons')
    assert.ok(await drawer.locator('#tubePanel').isVisible())
  }
  async function advance(seconds){
    for(let i=0;i<seconds;i++){
      if(await paused())await use('[data-act=pause]')
      await tick(1000)
    }
    if(!await paused())await use('[data-act=pause]')
  }
  // Exercise compressed playback and tolerate automatic slowdown near an event.
  async function flyTo(elapsed){
    const seconds=async()=>Number((await p.innerText('#clock')).split(':')[1])
    const end=launched+elapsed
    while(await seconds()<end){
      const before=await seconds()
      const rate=Number(await p.locator('[data-rate].active').getAttribute('data-rate'))
      if(await paused())await use('[data-act=pause]')
      await tick(Math.min(1000,(end-before)*1000/rate))
      assert.ok(await seconds()>before,'Flight clock stopped')
    }
    if(!await paused())await use('[data-act=pause]')
  }
  async function sample(name,elapsed,exterior){
    await p.waitForSelector(exterior?'#game.exterior #sea:visible':'#game:not(.exterior) #map:visible')
    await tick(100)
    const state=run[name]={clock:await p.innerText('#clock')}
    if(!exterior)state.task=await p.innerText('#patrolTaskNow')
    if(exterior)state.watch=await p.innerText('#watch')
    state.weapon=await p.innerText('#wakeTitle')
    state.plan=await p.innerText('#wakePlan')
    if(!exterior)state.trackPixels=await p.locator('#map').evaluate((c,rgb)=>{
        const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data
        let count=0
        for(let i=0;i<pixels.length;i+=4)
          if(pixels[i]===rgb[0]&&pixels[i+1]===rgb[1]&&pixels[i+2]===rgb[2])count++
        return count
      },kind==='Vls'?[255,177,107]:[116,231,255])
    console.log(kind,name,state)
    await shot(name)
    assert.ok(await paused())
    assert.equal(state.clock,'00:'+String(launched+elapsed).padStart(2,'0'))
    assert.ok(!await desk.isVisible())
    if(!exterior){
      const blocked=await p.locator('#wakeRun').evaluate(el=>{
        const bar=el.getBoundingClientRect()
        return ['#patrolTaskNow','.timer','#clock'].filter(selector=>{
          const rect=document.querySelector(selector).getBoundingClientRect()
          return rect.width&&rect.height&&bar.left<rect.right&&rect.left<bar.right&&bar.top<rect.bottom&&rect.top<bar.bottom
        })
      })
      assert.deepEqual(blocked,[],'Weapon bar covers chart controls')
    }
    assert.equal(state.weapon,weapon+' · Kelda')
    if(elapsed>=flight)assert.match(state.plan,/Impact · Damaged/)
    else assert.equal(state.plan,'00:'+String(flight-elapsed).padStart(2,'0')+' to report')
    if(!exterior)assert.ok(state.trackPixels>20,'Missing weapon trail')
    else if(name!=='home')assert.ok(state.watch.includes((elapsed>=flight?'Impact':weapon)+' camera'))
    return state
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#newCareer')
    await p.fill('#captainName','Reid')
    await use('#choosePatrol')
    await use('[data-war=raider]')
    await use('#sailWar')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await tick(100)
    await contacts()
    await desk.getByRole('button',{name:'Sonar',exact:true}).press('Enter')
    await advance(12)
    await contacts()
    await desk.locator('#unitList button:visible').filter({hasText:/Kelda/i}).press('Enter')
    assert.match(await desk.innerText(),/Sonar · Kelda reported/i)
    await weapons()
    await use('[data-act=prepare'+kind+']')
    assert.match(await p.innerText(fire),new RegExp('Preparing · '+prep+' s'))
    await advance(prep)
    await weapons()
    assert.match(await p.innerText(fire),/Launch · Kelda/i)
    await use(fire)
    run.orders=await drawer.innerText()
    assert.match(await p.innerText(fire),new RegExp('Kelda · 00:'+flight))
    await use('#ownWeapons')
    await use(track)
    await p.waitForSelector('#game.exterior #sea:visible')
    await advance(1)
    await sample('launch',1,true)
    await press('v')
    await p.waitForSelector('#game:not(.exterior) #map:visible')
    await advance(4)
    if(await desk.isVisible())await use('#deskClose')
    const chart=await sample('chart',5,false)
    const journal=()=>p.evaluate(()=>localStorage.getItem('abyss.captain.1'))
    await press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await journal()
    assert.equal(JSON.parse(saved).journal[0].mission,'raider')
    await p.reload()
    await use('#continueCareer')
    assert.deepEqual(await sample('resumed',5,false),chart)
    assert.equal(await journal(),saved)
    await weapons()
    assert.match(await p.innerText(fire),new RegExp('Kelda · 00:'+(flight-5)))
    await shot('controls')
    await use('#ownWeapons')
    await use(track)
    await sample('chase',5,true)
    assert.ok(await p.locator('#sea').evaluate(c=>!!c.getContext('webgl2')&&!c.getContext('webgl2').isContextLost()))
    await press('Home')
    assert.match((await sample('home',5,true)).watch,/Your boat · Sable/i)
    await press('v')
    await sample('returned',5,false)
    await press('w')
    await p.waitForSelector('#game.exterior #sea:visible')
    for(let i=0;i<3;i++)await press('t')
    await flyTo(flight/2)
    await sample('mid',flight/2,true)
    await flyTo(flight-1)
    await sample('approach',flight-1,true)
    await flyTo(flight+1)
    await sample('impact',flight+1,true)
    await press('Home')
    assert.match(await p.innerText('#watch span'),/Your boat · Sable/i)
    await press('v')
    await sample('after',flight+1,false)
    await contacts()
    await weapons()
    run.outcome=await desk.innerText()+'\n'+await drawer.innerText()
    assert.match(run.outcome,/Damaged/i)
    await use('#deskClose')
    await use('#ownWeapons')
    await flyTo(flight+6)
    assert.equal(await p.locator(track+':visible:enabled').count(),0)
    assert.equal(await journal(),saved)
  }catch(error){
    await shot('failure')
    console.error(await p.innerText('body'),report.errors)
    throw error
  }finally{await p.close()}
}

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  report.browser=browser.version()
  await play(browser,'Single',4,36,1440,900,120)
  await play(browser,'Vls',8,24,1920,1080,100)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
