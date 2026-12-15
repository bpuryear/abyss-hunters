// Run from repository root with BUILD=dist/Abyss.html OUT=results/coast41 node tools/coast41.mjs
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const build=resolve(process.env.BUILD||'dist/Abyss.html')
const out=resolve(process.env.OUT||'results/coast41')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(60000)
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:build,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const click=a=>p.locator('[data-act='+a+']:visible').last().click()
  const snap=async name=>{await p.mouse.move(6,10);await p.waitForTimeout(500);await p.screenshot({path:resolve(out,name+'.png')})}
  await p.locator('[data-act=ocean]').evaluate(b=>{b.click();document.querySelector('[data-act=pause]').click()})
  await p.waitForSelector('#sea:visible')
  await click('chart')
  const map=p.locator('#map')
  const stamp=await p.innerText('#clock'),heading=await p.inputValue('#heading')
  await click('waypoint')
  await map.evaluate(map=>{
    const c=map.getContext('2d'),old=c.arc.bind(c)
    c.arc=(x,y,r,...args)=>{
      if(map.classList.contains('overview')&&r===13){
        const q=c.getTransform().transformPoint({x,y})
        window.convoyCenter={x:q.x,y:q.y}
      }
      return old(x,y,r,...args)
    }
  })
  const box=await map.boundingBox()
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2)
  for(let i=0;i<4;i++){
    await p.mouse.wheel(0,100)
    await p.waitForTimeout(170)
  }
  await p.waitForSelector('#map.overview',{timeout:3000})
  await snap('overview')
  assert.ok(await p.isHidden('#hint'))
  const center=await p.evaluate(()=>window.convoyCenter)
  console.log(stamp,heading,center)
  assert.ok(center)
  const plotting=()=>p.getAttribute('[data-act=waypoint]','aria-pressed')
  assert.equal(await plotting(),'true')
  await p.mouse.click(box.x+center.x,box.y+center.y)
  await p.waitForSelector('#map:not(.overview):visible',{timeout:3500})
  assert.equal(await plotting(),'true')
  assert.equal(await p.inputValue('#heading'),heading)
  await p.keyboard.press('Escape')
  assert.equal(await plotting(),'false')
  assert.equal(await p.innerText('[data-act=waypoint]'),'Add waypoint')
  assert.ok(await p.isHidden('[data-act=direct]'))
  await snap('returned')
  await map.click({position:{x:675,y:300}})
  assert.equal(await p.inputValue('#heading'),heading)
  await click('confirmHeading')
  const after=await p.inputValue('#heading')
  assert.notEqual(after,heading)
  assert.equal(await p.innerText('#clock'),stamp)
  assert.ok(await p.isVisible('[data-act=pause].active'))
  assert.deepEqual(errors,[])
  console.log('PASS',after,await p.innerText('#clock'))
}finally{await browser.close()}
