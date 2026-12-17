import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const out=process.env.OUT||'results',baseline=process.argv.includes('--baseline')
await mkdir(out,{recursive:true})
const html=await readFile(process.env.BUILD||'dist/Abyss.html','utf8')
// Observe direct() only in the page served to Playwright. Manual presets,
// unrelated renderer cuts and the shipped offline file remain untouched.
const pair=/(?<![\w$])([\w$]+)\.preset\(([\w$]+)\.angle\),\1\.cut\(\)/g
assert.equal(html.match(pair)?.length,1,'Expected one station preset/cut pair')
const body=html.replace(pair,'window.stationMoves.push($2.angle),$&')
const runs=[]
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
async function run(width,height,scale,reduced,reenter){
  const id=width+'-'+(reduced?'reduced':'normal')+'-'+(reenter?'return':'first')
  console.log(id)
  const p=await browser.newPage({viewport:{width,height}})
  await p.addInitScript(options=>{
    window.stationMoves=[]
    localStorage.setItem('options',JSON.stringify(options))
  },{muted:true,scale,reduceMotion:reduced&&!reenter})
  const errors=[]
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const action=name=>p.locator('[data-act="'+name+'"]')
  const click=name=>action(name).filter({visible:true}).last().click()
  const pressed=async(name,value)=>assert.equal(await action(name).getAttribute('aria-pressed'),String(value),name)
  const read=async(id,pattern)=>{
    const label=p.locator('#'+id)
    await label.waitFor({state:'visible'})
    assert.match(await label.innerText(),pattern,id)
  }
  const capture=name=>p.screenshot({path:out+'/station-'+name+'.png'})
  const pause=async()=>{
    await p.waitForSelector('#sea:visible')
    await click('pause')
    await p.waitForSelector('[data-act=pause].active')
  }
  const ready=async()=>{
    await read('watchCrew',/Crew ready/i)
    await read('watchPlan',/Manual response/i)
    await pressed('standhold',true)
    await pressed('standpump',false)
  }

  const key=k=>p.keyboard.press(k)
  const orbit=async()=>{
    const sea=await p.locator('#sea').boundingBox()
    const x=sea.x+sea.width*.4,y=sea.y+sea.height*.5
    await p.mouse.move(x,y)
    await p.mouse.down()
    await p.mouse.move(x+55,y+10,{steps:3})
    assert.ok(await p.locator('#watch.orbiting').count(),'Drag did not reach the orbit control')
    await p.mouse.up()
  }
  const reduce=async value=>{
    await click('menu')
    await click('settings')
    await p.locator('#reduceMotion').setChecked(value)
    await key('Escape')
    if(await p.isVisible('dialog'))await key('Escape')
    await p.waitForSelector('dialog',{state:'hidden'})
    await p.waitForSelector('[data-act=pause].active')
  }
  await p.click('#training')
  await click('single')
  await pause()
  if(width===1920){
    await click('chart')
    await p.waitForSelector('#map:visible')
  }
  await key('c')
  await p.waitForSelector('#sea:visible')
  await ready()
  await click('standpump')
  await pressed('standpump',true)
  await pressed('standhold',false)
  await read('watchPlan',/Next breach.*pump.*4 kn/i)
  await read('watchCrew',/Crew ready/i)
  if(reenter){
    await click('director')
    await pressed('director',false)
    if(reduced)await reduce(true)
    await key('c')
    await p.locator('#watchCrew').waitFor({state:'hidden'})
    await key('c')
    await read('watchCrew',/Crew ready/i)
  }
  if(!baseline){
    await read('shotTitle',/Standing by/i)
    await pressed('director',!reduced&&!reenter)
  }
  if(width===1920)await capture('start')

  const speed=await p.inputValue('#speed')
  for(let i=0;i<5;i++){
    await click('nextEvent')
    await p.waitForSelector('[data-act=pause].active')
    const clock=await p.innerText('#clock')
    console.log(clock,await p.innerText('#watchCrew'),await p.innerText('#shotTitle'))
    if(clock.startsWith('01:15'))break
  }
  await read('clock',/^01:15/)
  await read('watchCrew',/Pumps running/i)
  await read('watchPlan',/Pumps on/i)
  await pressed('standhold',true)
  await pressed('standpump',false)
  await pressed('pump',true)
  const moves=()=>p.evaluate(()=>window.stationMoves)
  const result={id,width,height,scale,clock:await p.innerText('#clock'),title:await p.innerText('#shotTitle'),button:await action('director').innerText(),moves:await moves()}
  runs.push(result)
  console.log(result)
  await capture(width===1920?'breach':id)
  await key('k')
  await read('watchHistory',/01:15/)
  await read('watchHistory',/Sable hit/i)
  result.history=await p.locator('#watchHistory .reportPane').innerText()
  assert.equal(result.history,runs[0].history,'Watch history changed')
  await key('Escape')
  await p.waitForSelector('dialog',{state:'hidden'})
  if(baseline){assert.deepEqual(errors,[]);await p.close();return}
  const camera=async(on,disabled=false)=>{
    await read('clock',/^01:15/)
    await read('shotTitle',/Sable hit/i)
    await pressed('director',on)
    assert.equal(await action('director').isDisabled(),disabled)
    assert.equal(await p.inputValue('#speed'),speed)
  }
  const automatic=!reduced&&!reenter
  await camera(automatic,reduced)
  assert.deepEqual(result.moves,automatic?['beam']:[])
  if(reduced)assert.match(result.button,/Reduced motion/i)
  if(width!==1920){
    if(reduced||automatic){
      if(automatic)await reduce(true)
      await camera(false,true)
      await orbit()
      await camera(false,true)
      await reduce(false)
      await camera(false)
    }
    assert.deepEqual(await moves(),result.moves)
    await click('director')
    await camera(true)
    assert.deepEqual(await moves(),[...result.moves,'beam'])
    if(automatic)for(const keep of [false,true]){
      await key('p')
      await p.selectOption('#orbit','bow')
      await click(keep?'keepPhoto':'leavePhoto')
      await camera(!keep)
    }
    result.afterControls=await moves()
    assert.deepEqual(errors,[])
    await p.close()
    return
  }
  assert.ok(await p.locator('#battle').evaluate(el=>el.scrollHeight<=el.clientHeight+1),'Combat desk requires scrolling at 1920×1080')
  await read('hint',/PAUSED/i)
  const stage=await p.locator('#stage').boundingBox()
  const hint=await p.locator('#hint').boundingBox()
  const controls=await p.locator('#viewTools').boundingBox()
  for(const rect of [hint,controls]){
    assert.ok(rect.x>=stage.x&&rect.y>=stage.y&&
      rect.x+rect.width<=stage.x+stage.width&&rect.y+rect.height<=stage.y+stage.height,
      'Pause notice or camera controls outside the stage')
  }
  assert.ok(hint.y+hint.height<=controls.y||hint.x>=controls.x+controls.width,
    'Camera controls cover the paused breach notice')

  await click('damage')
  await p.waitForSelector('#damageSheet[data-ready=true]')
  await read('damageSheet',/Pumping/i)
  await read('damageSheet',/2 kits left/i)
  await click('close')
  await read('clock',/^01:15/)
  await click('director')
  await pressed('director',false)
  await read('shotTitle',/Sable hit/i)
  await click('director')
  await pressed('director',true)
  await read('shotTitle',/Sable hit/i)
  await orbit()
  await pressed('director',false)
  await read('shotTitle',/Sable hit/i)
  assert.equal(await p.inputValue('#speed'),speed)

  await p.keyboard.press('c')
  await p.locator('#watchCrew').waitFor({state:'hidden'})
  await p.keyboard.press('c')
  await read('watchCrew',/Pumps running/i)
  await read('clock',/^01:15/)
  await click('standpump')
  await pressed('standpump',true)
  await click('menu')
  await click('quit')
  await click('restart')
  await click('replay')
  await pause()
  assert.ok(await p.isHidden('#watchCrew'),'Replay kept station open')
  await pressed('pump',false)
  await key('c')
  await ready()
  assert.deepEqual(errors,[])
  await p.close()
  console.log('Station entry, one-shot response, damage sheet, camera controls and replay passed')
}
let pass=false
try{
  for(const reduced of [true,false])for(const reenter of [false,true]){
    await run(1440,900,120,reduced,reenter)
  }
  if(!baseline)await run(1920,1080,100,false,false)
  pass=true
}finally{
  await browser.close()
  await writeFile(out+'/station.json',JSON.stringify({pass,baseline,sha256:createHash('sha256').update(html).digest('hex'),runs},null,2))
}
