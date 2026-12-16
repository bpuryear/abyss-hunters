import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
await mkdir('results',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.setDefaultTimeout(45000)
  const shot=name=>p.screenshot({path:'results/route-'+name+'.png'})
  const click=a=>p.locator('[data-act='+a+']:visible').first().click()
  const openCampaign=async()=>{await p.click('#campaignMenu');await click('campaign')}
  const rate=n=>p.click('[data-rate="'+n+'"]')
  const front=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('abyss.line.1')))
  const wait=selector=>p.waitForSelector(selector)
  await p.goto(process.env.URL||'http://localhost:3000',{waitUntil:'networkidle'})
  await shot('title')
  await openCampaign()
  await shot('orders')
  let saved=false
  for(let turn=1;turn<=12;turn++){
    const c=await front()
    if(c.result)break
    const idx=c.front.findIndex(v=>v===0)
    if(c.ammo<3||c.systems?.water>0){await click('refit');continue}
    await p.click(idx<0?'[data-pick].threat':'button[data-pick="'+idx+'"]')
    await p.click(idx<0?'button[data-sector]':'button[data-sector="'+idx+'"]')
    await click('fire')
    if(!saved){
      await click('menu');await click('saveLoad');await click('save')
      assert.match(await p.innerText('#panel'),/Patrol saved/)
      await p.reload()
      await click('resume')
      saved=true
      assert.match(await p.innerText('[data-act=fire]'),/in water/)
      await shot('pending')
      if(process.env.SEA){
        await click('external')
        await click('foeCam')
        await click('inset')
        await wait('#report:text("hit")')
        await shot('breach')
        await click('fire')
        await wait('#battle.leaking')
        await shot('leak')
        await click('ownCam')
        await click('photo')
        await p.waitForTimeout(2400)
        const frozen=await p.innerText('#clock')
        async function leakPhoto(name){
          const download=p.waitForEvent('download')
          await click('capture')
          const file=await download
          await file.saveAs('results/'+name+'.png')
          return (await import('node:fs/promises')).readFile(await file.path())
        }
        const first=await leakPhoto('flooding')
        await p.waitForTimeout(1300)
        assert(first.equals(await leakPhoto('flooding-repeat')),'Flooding effects moved in photo mode')
        assert.equal(await p.innerText('#clock'),frozen)
        await click('leavePhoto')
        console.log('Identical flooding photos at',frozen)
        await click('repair')
        await click('ownCam')
        await shot('own')
        await click('chart')
        assert.deepEqual(errors,[])
        console.log('Exterior camera controls, crew reports and repairs passed')
        break
      }
    }
    if(process.env.FAST)await p.locator('#speed').press('End')
    await click('course')
    if(turn===1)await shot('steering')
    await rate(16)
    const start=Date.now()
    let second=false
    while(!await p.isVisible('#panel[open]')){
      if(Date.now()-start>75000)throw Error('No result')
      const snap=await p.evaluate(()=>{
        const action=a=>document.querySelector('[data-act='+a+']')
        if(document.querySelector('#panel[open]'))return {}
        return {leg:action('course').dataset.leg,run:action('course').textContent.startsWith('Run to'),
          repair:!action('repair').disabled&&document.querySelector('#battle.leaking')!==null,
          fire:!action('fire').disabled,clock:document.querySelector('#clock').textContent}
      })
      if(!snap.clock)break
      const action=snap.run?'course':snap.repair?'repair':snap.fire?'fire':null
      if(action){
        try{
          await p.locator('[data-act='+action+']').click({timeout:1100})
          if(process.env.FAST&&action==='course')await p.locator('#speed').press('End',{timeout:1100})
        }
        catch(e){if(!await p.isVisible('#panel[open]'))console.log('State changed while issuing '+action)}
      }
      if(snap.leg==='1'&&!second){
        second=true
        await shot('second'+turn)
      }
      assert.doesNotMatch(await p.innerText('#hint'),/PAUSED/)
      await p.waitForTimeout(100)
    }
    await wait('#panel[open]')
    console.log(turn,(await p.innerText('#panel')).replaceAll('\n',' '))
    await shot('result')
    await click('returnLine')
    if((await front()).result)break
    assert.equal((await front()).turn,turn+1)
  }
  if(!process.env.SEA){
    await shot('end')
    assert.ok(saved)
    assert.ok((await front()).result)
    console.log(await front())
    await p.reload()
    await openCampaign()
    assert.match(await p.innerText('#panel'),/Campaign (won|lost)/)
    assert.deepEqual(errors,[])
    await p.evaluate(()=>localStorage.setItem('abyss.line.1','{bad'))
    await p.reload()
    await openCampaign()
    assert.match(await p.innerText('#panel'),/Previous campaign checkpoint restored/)
    await shot('recovered')
  }
}finally{await browser.close()}
