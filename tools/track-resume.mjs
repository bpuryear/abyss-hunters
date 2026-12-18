// #451 · Launch once, open the camera and resume without a pointer.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {fixture} from './prepared-order.mjs'
import {captainKey,loadCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/track-resume',url='http://localhost/play'
const edge=process.argv.includes('--edge')
const prior=process.argv.includes('--prior')
const baseline=process.argv.includes('--baseline')
const hash=value=>createHash('sha256').update(value).digest('hex')
const delay=process.argv.includes('--delay')
const body=await readFile(delay?'dist/index.html':process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--mute-audio','--disable-accelerated-2d-canvas']})
const report={baseline,sha256:hash(body),browser:browser.version(),runs:[],errors:[]}
async function play(width,height,scale,mode){
  const pointer=edge||mode==='pointer',remap=mode==='remap',running=mode==='running'
  const kind=edge?mode:remap||running?'single':'vls',raw=fixture(kind)
  const keys=remap?{pause:'KeyX',log:'KeyK',view:'KeyV',rate:'KeyT'}:undefined
  const prefix=out+'/'+width+'-'+mode+'-'
  const row={width,height,scale,kind,mode}
  report.runs.push(row)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({keys,scale,muted:true,followHits:false})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  const gate=Promise.withResolvers()
  const ocean=/\/assets\/ocean-[\w-]+\.js$/
  await p.route('**/*',async r=>{
    const address=r.request().url()
    if(address===url)return r.fulfill({body,contentType:'text/html'})
    const {pathname}=new URL(address)
    if(!delay||!/^\/assets\/[\w.-]+$/.test(pathname))return r.abort()
    if(ocean.test(pathname))await gate.promise
    return r.fulfill({path:'dist'+pathname})
  })
  const shot=name=>p.screenshot({path:prefix+name+'.jpg',quality:87})
  const key=k=>p.keyboard.press(k)
  const use=q=>pointer?p.click(q):p.locator(q+':visible').press('Enter')
  const active=()=>p.evaluate(()=>document.activeElement.dataset.act||document.activeElement.id)
  const packet=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const track='[data-act=trackWeapon]',pause='[data-act=pause]'
  async function sample(stage){
    const r=row[stage]={focus:await active(),time:await p.innerText('#clock'),paused:await p.isVisible(pause+'.active'),
      plan:await p.innerText('#wakePlan'),view:await p.innerText(track),drawer:await p.isVisible('#weaponDrawer')}
    console.log(width,mode,stage,r.focus,r.time,r.plan,r.view)
    return r
  }
  async function measure(){
    return p.evaluate(()=>{
      const button=document.querySelector('[data-act=trackWeapon]')
      const rect=el=>{
        const {x,y,width,height}=el.getBoundingClientRect()
        return [x,y,width,height]
      }
      return {button:rect(button),subject:rect(document.querySelector('#wakeTitle')),
        helm:['heading','speed','depth'].map(id=>document.getElementById(id).value),
        mode:document.querySelector('#game').classList.contains('exterior')?document.querySelector('#watch').dataset.mode:'chart'}
    })
  }
  try{
    p.setDefaultTimeout(90000)
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    await use('#ownWeapons')
    await key('Escape')
    assert.equal(await active(),'ownWeapons')
    await use('#ownWeapons')
    if(running)await use(pause)
    await use('#weaponDrawer [data-act=fire]')
    const fired=await sample('fired')
    assert.equal(fired.focus,'weaponTarget')
    assert.equal(fired.paused,!running)
    const loading=delay&&p.waitForRequest(ocean)
    if(edge){
      row.chart=await measure()
      const [x,y,w,h]=row.chart.button
      await p.mouse.click(x+w-4,y+4)
    }else if(pointer)await use(track)
    else await key('w')
    if(delay){
      await loading
      assert.equal(await active(),'pause')
      await key('Tab')
      row.moved=await active()
      assert.ok(row.moved&&row.moved!=='pause')
      gate.resolve()
    }
    await p.waitForSelector('#game.exterior #sea:visible')
    const camera=await sample('camera')
    assert.equal(camera.focus,delay?row.moved:baseline||running?'ownWeapons':pointer?'trackWeapon':'pause')
    assert.ok(!camera.drawer)
    assert.match(camera.view,/Return to Sable/)
    assert.equal(camera.paused,!running)
    assert.equal(camera.plan,fired.plan)
    assert.equal(camera.time,fired.time)
    assert.equal(await packet(),raw)
    if(!running)await shot('camera')
    if(edge){
      row.follow=await measure()
      assert.equal(row.follow.mode,'event')
      assert.deepEqual(row.follow.helm,row.chart.helm)
      row.hits=await p.evaluate(([x,y,w,h])=>{
        const b=document.querySelector('[data-act=trackWeapon]')
        return [4,w/2,w-4].flatMap(i=>[4,h/2,h-4].map(j=>b.contains(document.elementFromPoint(x+i,y+j))))
      },row.chart.button)
      console.log(width,kind,row.chart.button,row.follow,row.hits)
      const [x,y,w]=row.chart.button
      await p.mouse.click(x+w-4,y+4)
      row.repeat=await measure()
      assert.equal(row.repeat.mode,prior?'event':'own')
      assert.deepEqual(row.repeat.helm,row.chart.helm)
      assert.equal(await p.innerText('#clock'),fired.time)
      assert.ok(await p.isVisible(pause+'.active'))
      if(prior)await key('Home')
      else{
        assert.ok(row.hits.every(Boolean))
        assert.deepEqual(row.follow.button,row.chart.button)
        assert.deepEqual(row.repeat.button,row.chart.button)
        assert.deepEqual(row.follow.subject,row.chart.subject)
        assert.ok(row.follow.subject[2]>50)
      }
      await use(pause)
    }else if(delay)await use(pause)
    else if(pointer){
      // Space still activates the camera button when it holds focus.
      await key('Space')
      const space=await sample('space')
      assert.equal(space.drawer,baseline)
      assert.ok(space.paused)
      if(baseline){await key('Escape');await key('Home')}
      assert.match(await p.innerText(track),/Track weapon/)
      await use(pause)
    }else if(!running){
      await key(remap?'x':'Space')
      const space=await sample('space')
      assert.equal(space.drawer,baseline&&!remap)
      assert.equal(space.paused,baseline&&!remap)
      if(space.drawer){
        await p.clock.fastForward(5000)
        assert.equal(await p.innerText('#clock'),fired.time)
        await shot('blocked')
        await key('Escape')
        await use(pause)
      }
    }
    await p.clock.fastForward(1000)
    const next=await sample('advanced')
    assert.equal(next.time,kind==='vls'?'00:21':'00:17')
    assert.equal(next.plan,kind==='vls'?'00:23 to report':'00:35 to report')
    assert.ok(!next.paused&&!next.drawer)
    if(!pointer)assert.match(next.view,/Return to Sable/)
    if(mode==='keyboard')await shot('advanced')
    await use(pause)
    await key('Home')
    assert.match(await p.innerText(track),/Track weapon/)
    await key('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await packet()
    const {inputs,state}=loadCaptain({getItem:()=>saved}).replay
    assert.deepEqual(inputs.filter(a=>a[1]==='fire'),[[kind==='vls'?20:16,'fire',null]])
    assert.equal(state.battle.committedKind,kind)
    assert.equal(state.battle.pending-state.time,kind==='vls'?23:35)
    row.save=hash(saved)
  }catch(e){await shot('failure');throw e}
  finally{gate.resolve();await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]]){
    for(const mode of edge?['single','vls']:delay?['delay']:['keyboard','pointer','remap','running'])await play(...size,mode)
  }
  for(const kind of delay?['vls']:['single','vls'])assert.equal(new Set(report.runs.filter(r=>r.kind===kind).map(r=>r.save)).size,1)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
