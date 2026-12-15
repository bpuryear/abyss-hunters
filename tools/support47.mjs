// BUILD=dist/Abyss.html OUT=results/support47 node tools/support47.mjs
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const html=await readFile(resolve(process.env.BUILD||'dist/Abyss.html'))
const out=resolve(process.env.OUT||'results/support47')
await mkdir(out,{recursive:true})
const viewport={width:1280,height:720}
const manifest={sha256:createHash('sha256').update(html).digest('hex'),viewport,samples:[]}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body:html,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+now+60000))
  const click=selector=>p.locator(selector).evaluate(button=>button.click())
  const advance=async seconds=>{
    for(let i=0;i<seconds;i++)await p.clock.fastForward(1000)
  }
  await click('[data-act=ocean]')
  await p.waitForSelector('#sea:visible')
  await click('[data-act=chart]')
  await click('[data-rate="32"]')
  await advance(12)
  assert.equal((await p.innerText('#clock')).slice(0,5),'06:15')
  await p.keyboard.press('Space')
  await advance(24)
  await p.keyboard.press('b')
  await advance(6)
  await p.keyboard.press('d')
  await p.waitForSelector('#damageSheet[data-ready=true]')
  await p.evaluate(()=>document.fonts.ready)
  async function capture(deck,time,level,trend){
    await click('#damageSheet button[data-deck='+deck+']')
    const sample=await p.locator('#damageSheet').evaluate(sheet=>{
      const panel=sheet.closest('dialog')
      const box=panel.getBoundingClientRect()
      const overflow=[]
      if(box.top<0||box.left<0||box.bottom>innerHeight||box.right>innerWidth)overflow.push('off-screen dialog')
      const cells=sheet.querySelectorAll('.sheetLine,.roomBar button,.roomBar span,.detailRow,.detailRow>*,.sheetForecast p')
      for(const el of [panel,...cells]){
        const r=el.getBoundingClientRect()
        if(!r.width||!r.height||r.left<box.left-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1||
          el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)
          overflow.push(el.id||el.innerText)
      }
      return {deck:sheet.dataset.deck,header:sheet.querySelector('.sheetLine').innerText,
        forecast:sheet.querySelector('.sheetForecast').innerText,rooms:sheet.querySelector('.roomBar').innerText,
        panelHeight:box.height,overflow}
    })
    const file=deck+'-'+trend+'.png'
    await p.screenshot({path:resolve(out,file)})
    manifest.samples.push({file,...sample})
    await writeFile(resolve(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n')
    console.log(file,sample.header,sample.panelHeight)
    assert.equal(sample.deck,deck)
    assert.ok(sample.header.includes(time))
    assert.match(sample.header,/Pumping/i)
    assert.ok(sample.header.includes('Boat water '+level+' · '+trend))
    assert.match(sample.forecast,/0% holding · .*leaking/i)
    if(deck==='support'){
      assert.match(sample.forecast,/50% in the paired main section/i)
      assert.match(sample.forecast,/only overflow shows here/i)
      assert.match(sample.rooms,/Quarters/i)
    }
    assert.deepEqual(sample.overflow,[],file+' should fit without clipping or scrolling')
  }
  for(const deck of ['main','support'])await capture(deck,'06:45','2%','falling')
  // Let the same open sheet update as the pumps reach zero with a leak left.
  await click('#damageSheet .sheetClock')
  await advance(7)
  for(const deck of ['support','main'])await capture(deck,'06:52','0%','holding')
  assert.deepEqual(errors,[])
}finally{await browser.close()}
