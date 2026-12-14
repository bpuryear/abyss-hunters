// BUILD=dist/Abyss.html OUT=results/hulls46 node tools/hull-scale46.mjs
// BASELINE=1 BUILD=../Abyss-0.45.0.html OUT=results/hulls45 node tools/hull-scale46.mjs
// Follow only the labels and colours actually painted on the public chart.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/hulls46')
const baseline=process.env.BASELINE==='1'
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
  await p.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype
    const original=proto.fillText
    window.chartLabels=[]
    proto.fillText=function(text,x,y,...args){
      const result=original.call(this,text,x,y,...args)
      if(this.canvas.id==='map'&&/^(BERGEN|SABLE)\b/i.test(text)){
        const pt=this.getTransform().transformPoint({x,y})
        if(pt.x>=0&&pt.x<this.canvas.width&&pt.y>=0&&pt.y<this.canvas.height)
          window.chartLabels.push({text,x:Math.round(pt.x),y:Math.round(pt.y)})
      }
      return result
    }
  })
  await p.goto(url)
  const click=key=>p.locator('[data-act='+key+']:visible').last().click()
  const capture=async name=>{
    await p.mouse.move(3,3)
    await p.screenshot({path:resolve(out,name+'.png')})
    assert.match(await p.innerText('#clock'),/^00:00/)
    assert.ok(await p.isVisible('[data-act=pause].active'))
  }
  await p.locator('[data-act=ocean]').evaluate(b=>{
    b.click()
    const pause=document.querySelector('[data-act=pause]')
    if(!pause.classList.contains('active'))pause.click()
  })
  await p.waitForSelector('#sea:visible')
  await click('convoy')
  await p.click('[data-member=G2]:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  assert.match(await p.innerText('#watch'),/WATCHING BERGEN/i)
  await capture('watch-bergen')
  await click('chart')
  await p.waitForSelector('#map:visible')
  assert.ok(await p.isHidden('#sea'))
  await capture('chart')
  async function check(action,name,subject){
    await p.evaluate(()=>{window.chartLabels=[]})
    await click(action)
    await capture(name)
    const state=await p.locator('#map').evaluate(canvas=>{
      // Sample the central 80x80 actual pixels to distinguish the selected
      // merchant planform from the green own ship, independent of HUD text.
      const pixels=canvas.getContext('2d').getImageData(Math.floor(canvas.width/2)-40,Math.floor(canvas.height/2)-40,80,80).data
      const paint={Bergen:0,Sable:0}
      for(let i=0;i<pixels.length;i+=4){
        const rgb=(pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2]
        if(rgb===0x856653)paint.Bergen++
        if(rgb===0x2c6152)paint.Sable++
      }
      return {paint,labels:window.chartLabels}
    })
    frames.push({name,...state})
    await writeFile(resolve(out,'chart.json'),JSON.stringify(frames,null,2)+'\n')
    console.log(name,state)
    assert.ok(state.paint[subject]>100,'Expected '+subject+' hull at chart centre')
    assert.equal(state.paint[subject==='Bergen'?'Sable':'Bergen'],0)
    assert.ok(state.labels.some(l=>l.text.toUpperCase().startsWith(subject.toUpperCase()+' ')),subject+' chart label')
  }
  await check('hulls','hull-scale',baseline?'Sable':'Bergen')
  await check('center','follow-sable','Sable')
  assert.deepEqual(errors,[])
  console.log('PASS',build,out)
}finally{await browser.close()}
