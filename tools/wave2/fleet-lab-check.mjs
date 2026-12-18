// Run from the repository root after building Fleet.html.
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {navalRegister} from '../../naval-register.js'
import hulls from '../../models/naval.json' with {type:'json'}

const output=process.argv[3]??'fleet-review'
await mkdir(output,{recursive:true})
const body=await readFile(process.argv[2]??'Fleet.html')
const url='http://localhost/Fleet.html'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/*',r=>{
    if(r.request().url()===url)return r.fulfill({body,contentType:'text/html'})
    errors.push(r.request().url())
    return r.abort()
  })
  await page.goto(url,{timeout:120000})
  const paint=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  const capture=async name=>{
    await paint()
    await page.screenshot({path:output+'/'+name+'.jpg',quality:94,fullPage:true})
  }
  assert.equal(await page.locator('#list button').count(),navalRegister.length)
  await capture('Kirov')
  await page.selectOption('#rig','5')
  await page.click('#play')
  await page.waitForFunction(()=>+document.querySelector('#clock').value>0)
  await page.click('#play')
  await page.locator('#clock').fill('2.25')
  await capture('Station')
  const before=await page.locator('#view').screenshot()
  await page.click('#bench')
  await page.click('#bench')
  await paint()
  assert.equal(await page.inputValue('#clock'),'2.25')
  assert.equal(await page.inputValue('#rig'),'5')
  assert.equal(await page.isVisible('#save'),false)
  assert.ok(before.equals(await page.locator('#view').screenshot()),'cancel must restore station')
  assert.equal(await page.locator('#equipment option').count(),46)
  await page.selectOption('#equipment','Mk 26')
  assert.equal(await page.locator('#list button').count(),3)
  await page.click('[data-model=kidd]')
  assert.equal(await page.inputValue('#rig'),'1')
  await capture('Kidd')
  await page.selectOption('#equipment','')
  await page.selectOption('#era','1944')
  await page.selectOption('#role','Carrier')
  assert.equal(await page.locator('#list button').count(),2)
  await page.fill('#search','essex')
  assert.equal(await page.locator('#list button').count(),1)
  await page.click('#list button')
  await page.fill('#search','')
  await page.selectOption('#era','')
  await page.selectOption('#role','')
  await page.setViewportSize({width:390,height:844})
  await capture('Essex')
  await page.selectOption('#equipment','Sea Cat')
  assert.equal(await page.locator('#mobile option').count(),3)
  await page.selectOption('#mobile','type21')
  assert.equal(await page.inputValue('#rig'),'1')
  await capture('Amazon')
  await page.selectOption('#equipment','')
  const rows=[]
  for(const u of navalRegister){
    const h=hulls[u.model]
    await page.selectOption('#mobile',u.model)
    const row=await page.evaluate(async()=>{
      const get=id=>document.getElementById(id)
      const geometry=async()=>{
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))
        return get('geometry').value.replaceAll(',','').match(/\d+/g).map(Number)
      }
      const full=await geometry()
      get('far').click()
      const reduced=await geometry()
      return {name:document.querySelector('h1').textContent,full,reduced,
        parts:get('rig').length-1,overflow:document.documentElement.scrollWidth>innerWidth}
    })
    assert.equal(row.name,u.name)
    assert.equal(row.overflow,false,u.model)
    assert.equal(row.parts,(h.batteries?.length??0)+(h.scanners?.length??0)+Number(!!h.lift))
    assert.deepEqual(row.reduced,[h.distant,1],u.model)
    assert.deepEqual(row.full,h.pin?[h.triangles+128,2]:[h.triangles,1],u.model)
    rows.push(row)
  }
  await writeFile(output+'/geometry.json',JSON.stringify(rows,null,2))
  console.log(rows.length,'vessels, both LODs,',rows.reduce((n,r)=>n+r.parts,0),'part links')
  for(const model of ['kirov','essex','oscar','tribal','novara']){
    await page.selectOption('#mobile',model)
    await page.click('#bench')
    await page.waitForSelector('#save:visible',{timeout:90000})
    const download=page.waitForEvent('download')
    await page.click('#save')
    const file=output+'/'+model+'.json'
    await (await download).saveAs(file)
    const result=JSON.parse(await readFile(file))
    assert.equal(result.vessel,model)
    assert.equal(result.device,'software')
    assert.equal(result.gpuValid,false)
    assert.equal(result.samples,24)
    assert.equal(result.passes.length,2)
    for(const [i,p] of result.passes.entries()){
      assert.equal(p.cpuMs.length,24)
      assert.equal(p.gpuP95,null)
      assert.deepEqual(p.gpuMs,[])
      assert.match(p.reason,/software/)
      const row=rows.find(r=>r.name===navalRegister.find(u=>u.model===model).name)
      assert.deepEqual([p.triangles,p.calls],i?row.reduced:row.full)
    }
    console.log(model,result.passes.map(p=>p.triangles),'software only')
  }
  if(process.argv.includes('--plates')){
    const dir=output+'/plates'
    await mkdir(dir,{recursive:true})
    await page.setViewportSize({width:320,height:740})
    await page.addStyleTag({content:`
      #stage{position:fixed;inset:0 auto auto 0;width:320px;height:205px;min-height:0;z-index:100}
      #title,#hints{display:none}`})
    const plates=[]
    for(const id of await page.locator('#mobile option').evaluateAll(oo=>oo.map(o=>o.value).filter(Boolean))){
      await page.selectOption('#mobile',id)
      const options=await page.locator('#rig option').allTextContents()
      for(const [i,label] of options.slice(1).entries()){
        await page.selectOption('#rig',String(i))
        await paint()
        const file=String(plates.length+1).padStart(3,'0')+'-'+id+'-'+(i+1)+'.jpg'
        await page.screenshot({clip:{x:0,y:0,width:320,height:205},path:dir+'/'+file,quality:82})
        plates.push({file,id,label})
      }
    }
    assert.equal(plates.length,rows.reduce((n,r)=>n+r.parts,0))
    assert.ok(plates.every(p=>!p.label.includes('Station')))
    await writeFile(dir+'/index.json',JSON.stringify(plates,null,2))
    console.log(plates.length,'station captures')
  }
  // Navigate as the contact sheet does, including a malformed station link.
  for(const [hash,ship,selection] of [['tribal/5','Tribal','4'],['type21/2','Type 21','1'],['viic/999','Type VIIC','']]){
    await page.evaluate(hash=>{location.hash=hash},hash)
    await page.waitForFunction(ship=>document.querySelector('h1').textContent===ship,ship)
    assert.equal(await page.inputValue('#rig'),selection)
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
