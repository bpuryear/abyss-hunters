// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'docs/evidence/core130/'+(process.env.BASELINE==='1'?'old':'new'))
const body=await readFile(process.env.BUILD||(process.env.BASELINE==='1'?'../Abyss-0.129.0.html':'dist/Abyss.html'))
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const key=k=>p.keyboard.press(k)
  const shot=async (name,time,angle)=>{
    await p.mouse.move(1,1)
    const data=await p.evaluate(()=>{
      const sea=document.querySelector('#sea')
      return {clock:document.querySelector('#clock').innerText,angle:document.querySelector('#photoTools').hidden?null:document.querySelector('#orbit').value,paused:document.querySelector('[data-act=pause]').classList.contains('active'),buffer:[sea.width,sea.height]}
    })
    console.log(name,data)
    assert.ok(data.clock.startsWith(time))
    assert.equal(data.angle,angle)
    const jpg=await p.screenshot({path:resolve(out,name+'.jpg'),quality:92})
    summary.steps.push({name,...data,hash:createHash('sha256').update(jpg).digest('hex')})
  }
  summary.viewport={width,height}
  await key('Enter')
  await key('Space')
  await p.waitForSelector('#sea:visible')
  await p.clock.fastForward(1800)
  await shot('opening','00:00',null)
  await key('p')
  await p.clock.fastForward(300)
  await shot('photo','00:00','free')
  for(const angle of ['quarter','beam','bow']){
    await p.selectOption('#orbit',angle)
    await p.clock.fastForward(500)
    await shot(angle,'00:00',angle)
  }
  await p.selectOption('#orbit','low')
  await p.clock.fastForward(500)
  const x=Math.floor(width/3),y=Math.floor(height/2)
  await p.mouse.move(x,y)
  await p.mouse.down()
  await p.mouse.move(x+325,y-10)
  await p.mouse.up()
  await p.mouse.wheel(0,-650)
  await p.waitForFunction(()=>document.querySelector('#orbit').value==='free')
  for(let i=0;i<9;i++)await p.clock.fastForward(400)
  await shot('stern','00:00','free')
  await key('Escape')
  await p.clock.fastForward(250)
  await key('Space')
  for(let i=1;i<=4;i++){
    await p.clock.fastForward(1000)
    if(i===1||i===4)await shot('sail'+i,'00:0'+i,null)
  }
  await key('Space')
  assert.equal(summary.steps[0].paused,true)
  assert.equal(summary.steps.at(-1).paused,false)
  assert.notEqual(summary.steps[1].hash,summary.steps[2].hash)
  assert.deepEqual(summary.errors,[])
  summary.pass=true
}finally{
  await b.close()
  await writeFile(resolve(out,'live.json'),JSON.stringify(summary,null,2)+'\n')
}
