// node tools/wave2/ak630-inspect.mjs Inspect.html output-folder [--ak725 | --bofors]
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const [file,out]=process.argv.slice(2)
const body=await readFile(file),url='http://localhost/Inspect.html'
const bofors=process.argv.includes('--bofors')
const counts=bofors?{essex:8,casablanca:4,cimarron:4,lst:2}:
  process.argv.includes('--ak725')?{grisha:1,kresta1:2,kresta2:2}:
  {kirov:8,kiev:8,kynda:4,kresta1:2,kresta2:4,grisha:1}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const p=await browser.newPage({offline:true,viewport:{width:870,height:690}})
  const errors=[]
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto(url)
  const tick=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  await tick()
  assert.deepEqual(errors,[])
  const names=await p.locator('#ship option').evaluateAll(ops=>ops.map(o=>o.value))
  assert.deepEqual(names.slice().sort(),Object.keys(counts).sort())
  if(bofors){
    await p.locator('#clock').fill('3')
    await tick()
    assert.equal(await p.textContent('#read'),'3.00 s')
  }
  const seen=new Set()
  for(const name of names){
    await p.selectOption('#ship',name)
    const labels=await p.locator('#station option').allTextContents()
    assert.equal(labels.length,counts[name])
    assert.equal(new Set(labels).size,counts[name])
    for(let i=labels.length-1;i>=0;i--){
      await p.selectOption('#station',String(i))
      await tick()
      // Exclude the labels and clock so a stuck 3D camera fails the check.
      const canvas=await p.locator('#view').screenshot({type:'jpeg',quality:85})
      const hash=createHash('sha256').update(canvas).digest('hex')
      assert.ok(!seen.has(hash),name+' repeated '+labels[i])
      seen.add(hash)
      const image=await p.screenshot({type:'jpeg',quality:86})
      await writeFile(join(out,name+i+'.jpg'),image)
    }
    console.log(name,labels.length)
  }
  if(bofors)await p.locator('#clock').press('Home')
  await p.click('#play')
  await p.waitForFunction(()=>Number(document.querySelector('#clock').value)>.35)
  await p.click('#play')
  assert.equal(await p.textContent('#play'),'Play')
  await p.locator('#clock').press('End')
  assert.equal(await p.inputValue('#clock'),'12')
  await p.setViewportSize({width:390,height:730})
  await p.click('#home')
  await tick()
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390)
  assert.deepEqual(errors,[])
  console.log(seen.size,'unique camera views, play, pause, seek, recenter, mobile width, zero errors')
}finally{
  await browser.close()
}
