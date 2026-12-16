// BUILD=/tmp/photo-before.html OUT=/tmp/fixed-before node tools/photo-fixed.mjs --baseline
// BUILD=/tmp/photo-candidate.html OUT=/tmp/fixed-after node tools/photo-fixed.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'results/photo-fixed'
const url='http://localhost/play',viewport={width:1280,height:720}
const save='[95,1987,0,[[0,"ocean199-2",0,"manual"]],3303584804]'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),errors:[]}
try{
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'abyss.single.1',value:save}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  // Compare the actual exterior camera submitted to WebGL. Button state
  // alone cannot distinguish restoring a fixed eye from pinning it anew.
  await p.addInitScript(()=>{
    const gl=WebGL2RenderingContext.prototype
    const {getUniformLocation,uniformMatrix4fv}=gl,locations=new WeakSet()
    window.cameraWrites=0
    gl.getUniformLocation=function(program,name){
      const location=getUniformLocation.call(this,program,name)
      if(location&&name==='viewMatrix'&&this.canvas.id==='sea')locations.add(location)
      return location
    }
    gl.uniformMatrix4fv=function(location,transpose,data,...args){
      if(locations.has(location)){
        window.cameraWrites++
        window.cameraView=Array.from(data).slice(0,16)
      }
      return uniformMatrix4fv.call(this,location,transpose,data,...args)
    }
  })
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  const press=key=>p.keyboard.press(key)
  async function capture(name){
    await tick(80)
    await tick(80)
    const state=report[name]=await p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      return {clock:q('#clock').textContent.split(' ')[0],paused:!!q('[data-act=pause].active'),
        orders:['heading','speed','depth'].map(id=>+q('#'+id).value),
        fixed:q('[data-act=pinCamera]').getAttribute('aria-pressed')==='true',
        photo:!q('#photoTools').hidden,view:window.cameraView,writes:window.cameraWrites}
    })
    assert.equal(state.view?.length,16,name)
    assert.deepEqual(state.orders,[36,9,38])
    await p.screenshot({path:out+'/'+name+'.jpg',quality:88})
    console.log(name,state.clock,state.paused,state.fixed,state.writes)
    return state
  }
  async function preset(){
    await press('p')
    await p.waitForSelector('#photoTools:visible')
    await p.selectOption('#orbit','bow')
    await tick(80)
  }
  await p.locator('[data-act=continueBattle]').press('Enter')
  await p.waitForSelector('[data-act=pause].active')
  await p.mouse.move(1,1)
  await press('v')
  await p.waitForSelector('#game.exterior #sea:visible')
  await tick(100)
  await tick(100)
  await press('Space')
  await tick(1100)
  await press('g')
  const pinned=await capture('pinned')
  assert.ok(pinned.fixed&&!pinned.paused)
  for(let i=0;i<5;i++)await tick(1000)
  await press('Space')
  const before=await capture('before')
  assert.ok(before.fixed&&before.paused)
  assert.notEqual(before.clock,pinned.clock)
  assert.notDeepEqual(before.view,pinned.view)
  await preset()
  const bow=await capture('bow')
  assert.ok(bow.photo&&bow.writes>before.writes)
  assert.notDeepEqual(bow.view,before.view)
  await press('Escape')
  const after=await capture('escape')
  assert.ok(after.paused&&!after.photo&&after.writes>bow.writes)
  assert.equal(after.clock,before.clock)
  report.maxDifference=Math.max(...before.view.map((v,i)=>Math.abs(v-after.view[i])))
  if(!after.fixed)await press('g')
  assert.equal(await p.locator('[data-act=pinCamera]').getAttribute('aria-pressed'),'true')
  await preset()
  await p.locator('[data-act=keepPhoto]').press('Enter')
  const kept=await capture('kept')
  assert.ok(!kept.fixed&&kept.paused&&!kept.photo)
  assert.notDeepEqual(kept.view,before.view)
  await press('Space')
  await tick(1000)
  const live=await capture('running')
  assert.ok(!live.paused&&live.clock!==before.clock)
  await preset()
  await tick(2500)
  const frozen=await capture('frozen')
  assert.ok(frozen.photo&&frozen.paused)
  assert.equal(frozen.clock,live.clock)
  await press('Escape')
  await tick(1000)
  const resumed=await capture('resumed')
  assert.ok(!resumed.photo&&!resumed.paused&&resumed.clock!==live.clock)
  assert.deepEqual(report.errors,[])
  if(baseline)assert.ok(!after.fixed||report.maxDifference>1e-5)
  else{
    assert.ok(after.fixed)
    assert.ok(report.maxDifference<1e-5,'Fixed view moved on return')
  }
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
