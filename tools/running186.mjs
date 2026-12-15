import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const viewport={width:1152,height:720}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'
    ?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto('http://localhost/play')
  const measure=p.locator('[data-act=measure]'),clear=p.locator('[data-act=clearMeasure]')
  const length=p.locator('#measureLength'),clock=p.locator('#clock')
  const paused=p.locator('[data-act=pause].active')
  const orders=()=>p.locator('#heading,#speed,#depth').evaluateAll(els=>els.map(e=>e.value))
  async function check(){
    assert.equal(await paused.isVisible(),false)
    assert.deepEqual(await orders(),initial)
    assert.match(await p.textContent('#helmMode'),/Manual helm/i)
  }
  async function controls(){
    const problems=await p.locator('#plotTools > :visible, #zoom > :visible').evaluateAll(els=>{
      const issues=[]
      for(const el of els){
        const {left,right,top,bottom}=el.getBoundingClientRect()
        if(left<0||right>innerWidth||top<0||bottom>innerHeight)issues.push(el.textContent+' clipped')
        for(const other of els){
          if(el===other)continue
          const b=other.getBoundingClientRect()
          if(b.left<right&&b.right>left&&b.top<bottom&&b.bottom>top)issues.push([el.textContent,other.textContent])
        }
      }
      return issues
    })
    assert.deepEqual(problems,[])
  }
  await p.click('[data-act=ocean]')
  await p.waitForSelector('#sea:visible')
  await p.keyboard.press('v')
  await measure.waitFor()
  if(await paused.isVisible())await p.click('[data-act=pause]')
  const initial=await orders()
  assert.equal(initial.length,3)
  await measure.click()
  await controls()
  const map=p.locator('#map')
  const box=await map.boundingBox()
  const point=(x,y)=>map.click({position:{x:Math.round(box.width*x),y:Math.round(box.height*y)}})
  await point(.22,.32)
  assert.equal(await length.innerText(),'Choose end')
  await check()
  const start=await clock.innerText()
  await p.waitForFunction(t=>document.querySelector('#clock').innerText!==t,start)
  await point(.65,.59)
  const distance=await length.innerText()
  assert.match(distance,/^\d+(\.\d+)? k?m$/)
  assert.equal(await measure.getAttribute('aria-pressed'),'true')
  await check()
  await controls()
  const end=await clock.innerText()
  assert.notEqual(start,end)
  await p.keyboard.press('v')
  await p.waitForSelector('#game.exterior')
  assert.ok(await measure.isHidden())
  await check()
  await p.keyboard.press('v')
  await measure.waitFor()
  assert.equal(await measure.getAttribute('aria-pressed'),'false')
  assert.equal(await length.innerText(),distance)
  await check()
  await controls()
  await p.screenshot({path:'/tmp/running186.jpg',quality:88})
  await p.click('[data-act=coast]')
  for(const el of [measure,length,clear])assert.ok(await el.isHidden())
  await check()
  await p.click('[data-act=local]')
  await measure.waitFor()
  assert.equal(await length.innerText(),distance)
  await clear.click()
  assert.ok(await clear.isHidden()&&await length.isHidden())
  assert.equal(await measure.getAttribute('aria-pressed'),'false')
  await check()
  assert.deepEqual(errors,[])
  console.log({sha256:createHash('sha256').update(body).digest('hex'),viewport,initial,start,end,distance,finished:await clock.innerText(),errors})
}finally{
  await browser.close()
}
