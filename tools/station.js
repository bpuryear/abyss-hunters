import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

await mkdir('results',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:resolve('dist/Abyss.html'),contentType:'text/html'}):r.abort())
  await p.goto(url)
  const action=name=>p.locator('[data-act="'+name+'"]')
  const click=name=>action(name).filter({visible:true}).last().click()
  const pressed=async(name,value)=>assert.equal(await action(name).getAttribute('aria-pressed'),String(value),name)
  const read=async(id,pattern)=>{
    const label=p.locator('#'+id)
    await label.waitFor({state:'visible'})
    assert.match(await label.innerText(),pattern,id)
  }
  const capture=name=>p.screenshot({path:'results/station-'+name+'.png'})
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

  await click('single')
  await pause()
  await click('chart')
  await p.waitForSelector('#map:visible')
  await click('combat')
  await p.waitForSelector('#sea:visible')
  await ready()
  await click('standpump')
  await pressed('standpump',true)
  await pressed('standhold',false)
  await read('watchPlan',/Next breach.*pump.*4 kn/i)
  await read('watchCrew',/Crew ready/i)
  await pressed('director',true)
  await read('shotTitle',/Standing by/i)
  await capture('start')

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
  await read('shotTitle',/Sable hit/i)
  assert.equal(await p.inputValue('#speed'),speed)
  await capture('breach')
  assert.ok(await p.locator('#battle').evaluate(el=>el.scrollHeight<=el.clientHeight+1),'Combat desk requires scrolling at 1280×720')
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
  await read('shotTitle',/Manual camera/i)
  await click('director')
  await pressed('director',true)
  await read('shotTitle',/Sable hit/i)
  const sea=await p.locator('#sea').boundingBox()
  const x=sea.x+sea.width*.4,y=sea.y+sea.height*.5
  await p.mouse.move(x,y)
  await p.mouse.down()
  await p.mouse.move(x+55,y+10,{steps:3})
  await p.mouse.up()
  await pressed('director',false)
  await read('shotTitle',/Manual camera/i)
  assert.equal(await p.inputValue('#speed'),speed)

  await p.keyboard.press('c')
  await p.locator('#watchCrew').waitFor({state:'hidden'})
  await p.keyboard.press('c')
  await read('watchCrew',/Pumps running/i)
  await read('clock',/^01:15/)
  await click('standpump')
  await pressed('standpump',true)
  await click('menu')
  await click('restart')
  await click('replay')
  await pause()
  assert.ok(await p.isHidden('#watchCrew'),'Replay kept station open')
  await pressed('pump',false)
  await click('combat')
  await ready()
  assert.deepEqual(errors,[])
  console.log('Station entry, one-shot response, damage sheet, camera controls and replay passed')
}finally{await browser.close()}
