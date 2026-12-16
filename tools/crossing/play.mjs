// BUILD=/tmp/preconvoy215.html OUT=results/crossing/before node tools/crossing/play.mjs
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const viewport={width:1440,height:900}
const build=process.env.BUILD||'dist/Abyss.html'
const out=process.env.OUT||'results/crossing/play'
const hash=data=>createHash('sha256').update(data).digest('hex')
const body=await readFile(build)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const log={scenario:"Convoy crossing",seed:97,route:"West",viewport,browser:browser.version(),sha256:hash(body),samples:[],errors:[]}
async function play(quality){
  const p=await browser.newPage({viewport})
  p.setDefaultTimeout(45000)
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+now+60000))
  const click=selector=>p.locator(selector+':visible').click()
  const action=name=>click('[data-act='+name+']')
  const tick=ms=>p.clock.fastForward(ms)
  await action('settings')
  await p.selectOption('#quality',quality)
  await action('close')
  await action('planner')
  await click('[data-size=crossing]')
  await p.fill('#encounterNumber',String(log.seed))
  await click('[data-route=outer]')
  await action('launchPlan')
  await tick(150)
  await p.keyboard.press('Space')
  await action('convoy')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  async function drag(dx,dy){
    await p.mouse.move(600,370)
    await p.mouse.down()
    await p.mouse.move(600+dx,370+dy)
    await p.mouse.up()
  }
  async function shot(id,ship,view){
    await p.mouse.move(1,1)
    await tick(1200)
    const clock=await p.innerText('#clock')
    const watch=await p.innerText('#watch')
    const buffer=await p.locator('#sea').evaluate(c=>[c.width,c.height])
    const file=quality+'-'+ship.toLowerCase()+'-'+view+'.png'
    const data=await p.screenshot({path:out+'/'+file})
    log.samples.push({quality,id,ship,view,clock,watch,buffer,file,sha256:hash(data)})
    console.log(file,clock,watch,buffer,log.errors)
    assert.ok(watch.includes(ship.toUpperCase()))
    assert.ok(clock.startsWith(view==='motion'?'00:04':'00:00'))
    assert.deepEqual(buffer,quality==='economy'?[480,230]:[1440,690])
    assert.ok(await p.isVisible('[data-act=pause].active'))
  }
  // Hide the inset so that the close broadside clears both ends of the hull.
  // With the starting azimuth of 2.18 radians, 102 px brings us abeam.
  async function zoom(delta){
    await p.mouse.move(600,370)
    await p.mouse.wheel(0,delta)
    await p.mouse.move(602,372)
  }
  await action('inset')
  await drag(102,0)
  await zoom(-150)
  const ships={G1:'Fjord',G2:'Bergen',G3:'Puffin'}
  async function sweep(view){
    for(const [id,ship] of Object.entries(ships)){
      await click('[data-member='+id+']')
      // Shorter tug at near zoom. Undo the same wheel travel before the next liner.
      if(ship==='Puffin')await zoom(-340)
      await shot(id,ship,view)
      if(ship==='Puffin')await zoom(340)
    }
  }
  await sweep('beam')
  await drag(-102,22)
  await sweep('quarter')
  // Repeat the same quarter after four seconds under way at 1x.
  await p.keyboard.press('Space')
  for(let i=0;i<4;i++)await tick(1000)
  await p.keyboard.press('Space')
  await sweep('motion')
  await p.close()
}
try{
  for(const quality of process.env.QUALITY?[process.env.QUALITY]:['balanced','economy'])await play(quality)
  assert.deepEqual(log.errors,[])
}finally{
  await browser.close()
  await writeFile(out+'/play.json',JSON.stringify(log,null,2)+'\n')
}
