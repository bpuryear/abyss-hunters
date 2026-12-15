// BUILD=dist/Abyss.html OUT=results/pair48 node tools/pair48.mjs
// Observe the actual chart labels and toolbar through player controls.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/pair48')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
  p.setDefaultTimeout(60000)
  const errors=[],frames=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const click=key=>p.locator('[data-act='+key+']:visible').last().click()
  await p.locator('[data-act=ocean]').evaluate(b=>{
    b.click()
    const pause=document.querySelector('[data-act=pause]')
    if(!pause.classList.contains('active'))pause.click()
  })
  await p.waitForSelector('#sea:visible')
  await click('convoy')
  await p.click('[data-member=G2]:visible')
  assert.match(await p.innerText('#watch'),/WATCHING BERGEN/i)
  await click('chart')
  await p.waitForSelector('#map:visible')
  await p.locator('#map').evaluate(canvas=>{
    const ctx=canvas.getContext('2d')
    const draw=ctx.fillText.bind(ctx),reset=ctx.setTransform.bind(ctx)
    window.pairLabels=[]
    // Sample CPU time from the start of the map transform to submission of
    // the first layer. Includes rebuilding contours, excludes GPU completion.
    const blit=ctx.drawImage.bind(ctx)
    let begin
    ctx.drawImage=(...args)=>{
      const result=blit(...args)
      if(begin!=null&&window.samples){
        window.samples.push({time:document.querySelector('#clock').textContent.slice(0,5),ms:performance.now()-begin})
        begin=null
      }
      return result
    }
    ctx.setTransform=(...args)=>{
      begin=performance.now()
      window.pairLabels=[]
      return reset(...args)
    }
    ctx.fillText=(text,x,y,...args)=>{
      if(/^(BERGEN|SABLE|CONVOY|WATCHING)\b|km from Sable$/i.test(text)){
        const pt=ctx.getTransform().transformPoint({x,y})
        const m=ctx.measureText(text)
        window.pairLabels.push({text,left:pt.x-m.actualBoundingBoxLeft,right:pt.x+m.actualBoundingBoxRight,
          top:pt.y-m.actualBoundingBoxAscent,bottom:pt.y+m.actualBoundingBoxDescent})
      }
      return draw(text,x,y,...args)
    }
  })
  async function capture(name,scale,paired){
    await p.mouse.move(3,3)
    await p.evaluate(async()=>{
      await document.fonts.ready
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))
    })
    await p.screenshot({path:resolve(out,name+'-'+scale+'.png')})
    const state=await p.evaluate(()=>{
      const el=q=>document.querySelector(q)
      const map=el('#map').getBoundingClientRect()
      const buttons=[...document.querySelectorAll('#zoom button')].filter(b=>b.getClientRects().length).map(b=>{
        const {left,right,top,bottom}=b.getBoundingClientRect()
        const hits=[left+3,(left+right)/2,right-3].every(x=>b.contains(document.elementFromPoint(x,(top+bottom)/2)))
        return {key:b.dataset.act,left,right,top,bottom,hits,overflow:b.scrollWidth-b.clientWidth}
      })
      return {clock:el('#clock').textContent,paused:!!el('[data-act=pause].active'),
        pressed:el('[data-act=pair]').getAttribute('aria-pressed'),
        clockHeight:el('#clock').getBoundingClientRect().height,
        font:parseFloat(getComputedStyle(document.documentElement).fontSize),
        map:map.toJSON(),buttons,labels:window.pairLabels}
    })
    frames.push({name,scale,...state})
    await writeFile(resolve(out,'chart.json'),JSON.stringify(frames,null,2)+'\n')
    console.log(name,scale,state.clock,state.pressed,state.labels)
    assert.equal(state.pressed,String(paired),name)
    assert.ok(state.paused)
    assert.ok(state.clockHeight<=34,'Clock wrapped onto two lines')
    assert.ok(Math.abs(state.font-16*scale/100)<.1)
    const {map,buttons,labels}=state
    for(const key of ['pair','hulls','in','out','center'])assert.ok(buttons.some(b=>b.key===key),'Missing '+key)
    for(const b of buttons){
      assert.ok(b.hits&&b.overflow<=1,b.key+' clipped or obscured')
      assert.ok(b.left>=map.left&&b.right<=map.right&&b.top>=map.top&&b.bottom<=map.bottom,b.key+' outside chart')
      for(const c of buttons)if(b!==c)
        assert.ok(b.right<=c.left||b.left>=c.right||b.bottom<=c.top||b.top>=c.bottom,b.key+' overlaps '+c.key)
    }
    const visible=labels.filter(l=>l.left>=0&&l.right<=map.width&&l.top>=0&&l.bottom<=map.height)
    if(paired){
      for(const ship of ['BERGEN','SABLE']){
        assert.ok(visible.some(l=>l.text.toUpperCase().startsWith(ship)),ship+' label missing or clipped')
      }
      const range=visible.find(l=>/km from Sable$/.test(l.text))?.text.match(/(\d+\.\d{2}) km from Sable$/)
      assert.ok(range,'Missing or clipped Bergen range')
      if(name==='pair'){
        assert.match(state.clock,/^00:00/)
        assert.equal(range[1],'12.76')
      }else assert.ok(Number(range[1])>12.76&&Number(range[1])<=12.79,'Unexpected separation from Bergen')
    }
    return visible
  }
  for(const scale of [100,120]){
    if(scale===120){
      await click('menu')
      await click('settings')
      await p.selectOption('#scale',String(scale))
      await click('close')
    }
    await click('pair')
    await capture('pair',scale,true)
    await click('center')
    await capture('center',scale,false)
    await click('pair')
    assert.equal(await p.getAttribute('[data-act=pair]','aria-pressed'),'true')
    await click('hulls')
    await capture('hulls',scale,false)
  }
  await click('pair')
  await p.click('[data-rate="4"]:visible')
  assert.ok(await p.isVisible('[data-rate="4"].active'))
  await p.evaluate(()=>{window.samples=[]})
  await p.keyboard.press('Space')
  // At two decimal places this departure first changes from 12.76 to 12.77 at 00:13.
  await p.waitForFunction(()=>document.querySelector('#clock').textContent.slice(0,5)>='00:20')
  assert.equal(await p.getAttribute('[data-act=pair]','aria-pressed'),'true')
  await p.keyboard.press('Space')
  const timings=await p.evaluate(()=>{const result=window.samples;window.samples=null;return result})
  const values=timings.filter((v,i)=>i&&v.time!==timings[i-1].time).map(v=>v.ms).sort((a,b)=>a-b)
  const report={median:values[Math.floor(values.length/2)],p95:values[Math.ceil(.95*values.length)-1],samples:timings}
  await writeFile(resolve(out,'terrain.json'),JSON.stringify(report,null,2)+'\n')
  assert.ok(values.length>=10)
  await capture('tracked',120,true)
  await click('pair')
  const returned=await capture('patrol',120,false)
  assert.ok(returned.some(l=>l.text==='Watching Bergen'),'Watch identity missing')
  assert.ok(returned.some(l=>l.text==='CONVOY · 3'),'Expected grouped convoy after leaving paired tracking')
  assert.ok(!returned.some(l=>/km from Sable$/.test(l.text)))
  // Check the same framing as the explicit Patrol button at the same paused instant.
  await click('local')
  assert.deepEqual(await p.evaluate(()=>window.pairLabels),returned,'Second press must restore Patrol framing')
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
}finally{await browser.close()}
