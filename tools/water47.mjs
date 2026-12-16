// BUILD=../Abyss-0.46.0.html OUT=results/water46 node tools/water47.mjs
// CHECK=1 node tools/water47.mjs checks current wording and declines the first offer.
// Compare chart HUDs at matched times. Only player inputs and visible DOM are used.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/water47')
const check=process.env.CHECK==='1'
const expected={
  breach:[0,'Rising'],rising:[4,'Rising'],pumping:[4,'Falling'],
  falling:[2,'Falling'],floor:[0,'Holding'],refilling:[1,'Rising']
}
await mkdir(out,{recursive:true})
const html=await readFile(build)
const manifest={sha256:createHash('sha256').update(html).digest('hex'),samples:[]}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body:html,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+now+60000))
  await p.evaluate(()=>document.querySelector('[data-act=ocean]').click())
  await p.waitForSelector('#sea:visible')
  await p.evaluate(()=>{
    document.querySelector('[data-act=chart]').click()
    document.querySelector('[data-rate="32"]').click()
  })
  const advance=async seconds=>{
    // The game limits each animation frame to a second of wall time.
    for(let i=0;i<seconds;i++)await p.clock.fastForward(1000)
  }
  async function capture(name,time,paused,pumping){
    const sample=await p.evaluate(()=>{
      const el=q=>document.querySelector(q)
      const text=q=>el(q)?.getClientRects().length?el(q).innerText:null
      const pump=el('[data-act=pump]')
      return {
        time:text('#clock').slice(0,5),chart:!!el('[data-act=chart].active'),
        paused:!!el('[data-act=pause].active'),rate:el('[data-rate].active')?.dataset.rate,
        pumping:pump.getAttribute('aria-pressed')==='true',enabled:!pump.disabled,
        percent:parseFloat(el('#bilge .level i').style.width),
        hud:Object.fromEntries(['#hull','#bilge','#hullState','#wet','#faults','#report',
          '#mainStatus','#crewCall','#hintText','[data-act=pump]','[data-act=repair]'].map(q=>[q,text(q)]))
      }
    })
    console.log(name,sample)
    const file=name+'.png'
    await p.screenshot({path:resolve(out,file)})
    manifest.samples.push({file,...sample})
    await writeFile(resolve(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n')
    assert.equal(sample.time,time)
    assert.ok(sample.chart&&sample.enabled)
    assert.equal(sample.rate,'1')
    assert.equal(sample.paused,paused)
    assert.equal(sample.pumping,pumping)
    if(check){
      const [percent,trend]=expected[name]
      const hud=sample.hud
      assert.equal(sample.percent,percent,name)
      assert.equal(hud['#bilge'],'Water '+percent+'% · '+trend,name)
      const label=trend==='Holding'?'Contained':'Leaking'
      assert.equal(hud['#hull'],label,name)
      assert.equal(hud['#hullState'],label.toUpperCase(),name)
      assert.equal(hud['#faults'],label+' · slow turns',name)
      assert.equal(hud['#mainStatus'],pumping?'Main · Pumping':'Main · Ready',name)
      assert.equal(hud['[data-act=pump]'],pumping?'Stop pump':'Pump · 4 kn',name)
      assert.equal(hud['[data-act=repair]'],'Repair · 2 left',name)
      if(name!=='breach')assert.equal(hud['#crewCall'],null,name)
    }
    return sample.percent
  }
  await advance(12)
  await capture('breach','06:15',true,false)
  if(check){
    const skip=p.locator('[data-act=declinePatch]')
    assert.equal(await skip.innerText(),'Skip this breach')
    assert.ok(await skip.isVisible())
    await skip.evaluate(button=>button.click())
    const verifySkipped=async()=>{
      assert.ok(await p.locator('#crewCall').isHidden())
      assert.ok(await p.locator('[data-act=patch]').isHidden())
      assert.equal(await p.innerText('[data-act=repair]'),'Repair · 2 left')
      assert.ok(await p.locator('[data-act=pump]').isEnabled())
    }
    await verifySkipped()
    // Check the keyboard route while the original offer would still be live.
    await p.keyboard.press('j')
    await verifySkipped()
    await p.keyboard.press('Space')
    await advance(16)
    assert.match(await p.innerText('#clock'),/^06:31/)
    await p.keyboard.press('j')
    await verifySkipped()
    await advance(8)
  }else{
    await p.keyboard.press('Space')
    await advance(24)
  }
  const peak=await capture('rising','06:39',false,false)
  await p.keyboard.press('b')
  await capture('pumping','06:39',false,true)
  await advance(6)
  const less=await capture('falling','06:45',false,true)
  assert.ok(peak>less&&less>0,'Water gauge should fall while pumps are running')
  await advance(7)
  assert.equal(await capture('floor','06:52',false,true),0)
  // Stopping pumps proves the leak is still open despite the empty gauge.
  await p.keyboard.press('b')
  await advance(7)
  assert.ok(await capture('refilling','06:59',false,false)>0)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
