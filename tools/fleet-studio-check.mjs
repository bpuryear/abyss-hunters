// Exercise the bundled HTML with no server, CDN or debug API.
import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const [file,audit,out]=process.argv.slice(2)
const {models}=JSON.parse(await readFile(audit,'utf8'))
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const p=await browser.newPage({offline:true,viewport:{width:1280,height:800},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.on('request',r=>errors.push(r.url()))
  await p.setContent(await readFile(file,'utf8'))
  const draw=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  const ship=p.locator('#ship'),buttons=p.locator('#angles button')
  const options=await ship.locator('option').evaluateAll(rows=>rows.map(o=>o.value))
  assert.deepEqual(options.sort(),Object.keys(models).sort())
  for(const id of options){
    await ship.selectOption(id)
    await draw()
    const labels=await buttons.allTextContents()
    assert.equal(new Set(labels).size,models[id].parts+2,id)
    assert.equal(labels.length,models[id].parts+2,id)
  }
  async function shot(name){
    await draw()
    await p.screenshot({path:out+'/'+name+'.jpg',quality:85})
  }
  await p.locator('#seek').evaluate(e=>{e.value='8.4';e.dispatchEvent(new Event('input'))})
  for(const [id,presets] of Object.entries({ticonderoga:[2,3,4,5,6],perry:[3],udaloy:[4],typhoon:[2,3]})){
    await ship.selectOption(id)
    for(const i of presets){
      await buttons.nth(i).click()
      await shot(id+i)
    }
  }
  await ship.selectOption('ticonderoga')
  await buttons.nth(2).click()
  for(const [level,state] of [['middle','Cloth hidden  /  Rig live'],['far','Cloth hidden  /  Rig at rest'],
    ['near','Cloth live  /  Rig live']]){
    await p.selectOption('#lod',level)
    assert.equal(await p.textContent('#state'),state)
    await shot(level)
  }
  await p.check('#damage')
  assert.match(await p.textContent('#state'),/at rest/)
  await shot('damage')
  await p.uncheck('#damage')
  assert.equal(await p.textContent('#time'),'8.40 s')
  await p.setViewportSize({width:390,height:844})
  await shot('narrow')
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.click('#play')
  await draw()
  assert.notEqual(await p.textContent('#time'),'8.40 s')
  assert.deepEqual(errors,[])
  console.log(browser.version(),options.length,'ships checked')
}finally{
  await browser.close()
}
