// BUILD=/path/to/Abyss.html OUT=results/water node tools/water-compare.mjs
// Repeat with MATCH=results/water/report.json and a new OUT to compare public states.
import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {decodeBattle} from '../single-check.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'results/water'
const match=process.env.MATCH&&JSON.parse(await readFile(process.env.MATCH))
const viewport={width:1280,height:720}
const report={viewport,build:createHash('sha256').update(body).digest('hex'),frames:{},errors:[]}
const url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
report.browser=browser.version()
async function series(name,depth,checksum,seed=1){
  // Same region, second and helm. Only the depth order differs within calm weather.
  const raw=JSON.stringify([94,seed,128,[[0,'ocean199-1',0,'manual'],[0,'depth',depth]],checksum])
  const {state}=decodeBattle(raw)
  assert.equal(state.depth,depth)
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(data=>localStorage.setItem('abyss.single.1',data),raw)
  const start=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const tick=ms=>p.clock.fastForward(ms)
  const box=await p.locator('[data-act=continueBattle]').boundingBox()
  await p.mouse.click(box.x+box.width/2,box.y+box.height/2)
  await tick(150)
  await p.keyboard.press('v')
  await tick(150)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  async function capture(id){
    await p.mouse.move(1,1)
    await tick(400)
    await tick(400)
    assert.ok(await p.isVisible('#sea')&&await p.isVisible('[data-act=pause].active'))
    const pose=await p.evaluate(()=>({
      orders:['heading','speed','depth'].map(k=>document.getElementById(k).value),
      clock:document.getElementById('clock').innerText,
      angle:document.querySelector('#viewRibbon b').textContent
    }))
    assert.equal(+pose.orders[2],depth)
    const frame={raw,...pose}
    if(match)assert.deepEqual(frame,match.frames[id])
    await p.screenshot({path:out+'/'+id+'.jpg',quality:90})
    report.frames[id]=frame
    console.log(id,pose.clock,pose.angle)
  }
  async function move(dx,dy){
    await p.mouse.move(625,300)
    await p.mouse.down()
    await p.mouse.move(625+dx,300+dy,{steps:4})
    await p.mouse.up()
  }
  await capture(name)
  if(depth===0){
    for(let i=1;i<=2;i++){
      await p.keyboard.press('Space')
      for(let j=0;j<4;j++)await tick(500)
      await p.keyboard.press('Space')
      await capture(name+'-'+i)
      assert.notEqual(report.frames[name+'-'+i].clock,report.frames[i===1?name:name+'-1'].clock)
    }
  }else{
    await move(100,-45)
    await capture(name+'-below')
    await move(0,90)
    await capture(name+'-above')
    assert.notEqual(report.frames[name+'-below'].angle,report.frames[name].angle)
    assert.equal(report.frames[name+'-above'].clock,report.frames[name].clock)
  }
  await p.close()
}
try{
  await series('medium',38,3479076493)
  await series('deep',155,1764227409)
  await series('shallow',10,2650991315)
  await series('surface',0,4245583182)
  await series('storm',0,2893389057,2)
  assert.deepEqual(report.errors,[])
  if(match)assert.deepEqual(report.frames,match.frames)
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
