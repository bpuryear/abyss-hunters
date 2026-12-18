// Exercise the bundled HTML with no server, CDN or debug API.
import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const [file,audit,out,profiles]=process.argv.slice(2)
const {models}=JSON.parse(await readFile(audit,'utf8'))
await mkdir(out,{recursive:true})
if(profiles)await mkdir(profiles,{recursive:true})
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
    const carrier=id==='essex'||id==='casablanca'
    const expected=models[id].parts+(carrier?4:id==='b1'?3:2)
    if(carrier)assert.deepEqual(labels.slice(-2),['Flight deck','Island'])
    assert.equal(new Set(labels).size,expected,id)
    assert.equal(labels.length,expected,id)
    if(id==='b1')assert.equal(labels[2],'Catapult')
    assert.equal(await buttons.first().getAttribute('aria-pressed'),'true')
    assert.equal(labels[0],'Profile')
    if(profiles){
      const clip=await p.locator('canvas').boundingBox()
      await p.screenshot({path:profiles+'/'+id+'.jpg',quality:90,clip})
    }
  }
  async function shot(name){
    await draw()
    await p.screenshot({path:out+'/'+name+'.jpg',quality:85})
  }
  const seek=t=>p.locator('#seek').evaluate((e,t)=>{e.value=t;e.dispatchEvent(new Event('input'))},t)
  await seek(8.4)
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
  const stations={
    essex:['Twin 5 in · Aft low','Twin 5 in · Aft high','Twin 5 in · Fwd high','Twin 5 in · Fwd low',
      '5 in · Port aft 1','5 in · Port aft 2','5 in · Port fwd 1','5 in · Port fwd 2',
      'Quad 40 mm · Port aft','Quad 40 mm · Stbd aft','Quad 40 mm · Port fwd','Quad 40 mm · Stbd fwd',
      'Quad 40 mm · Island 1','Quad 40 mm · Island 2','Quad 40 mm · Island 3','Quad 40 mm · Island 4','48-star ensign'],
    casablanca:['5 in · Stern','Twin 40 mm · Port aft','Twin 40 mm · Port fwd',
      'Twin 40 mm · Stbd aft','Twin 40 mm · Stbd fwd','48-star ensign'],
    viic:['8.8 cm · Bow','20 mm · Upper','20 mm · Lower','Naval cross'],
    tclass:['4 in · Bow','White Ensign'],
    gato:['4 in/50 · Bow','20 mm · Forward','20 mm · Aft','48-star ensign'],
    b1:['14 cm · Aft','Twin 25 mm','Japanese naval ensign'],
    flower:['4 in · Bow','20 mm · Port','20 mm · Stbd','Pom-pom · Aft',
      'Searchlight · Port','Searchlight · Stbd','White Ensign'],
    z36:['Twin 15 cm · Bow','15 cm · Aft 1','15 cm · Aft 2','15 cm · Aft 3',
      'Twin 37 mm · Port','Twin 37 mm · Stbd','Searchlight','Naval cross'],
    tribal:['A · Twin 4.7 in','B · Twin 4.7 in','X · Twin 4 in','Y · Twin 4.7 in',
      '20 mm · Port','20 mm · Stbd','Searchlight','White Ensign'],
    river:['4 in · Bow','4 in · Aft','20 mm · Port','20 mm · Stbd','Searchlight','White Ensign'],
    kresta1:['M-1 Volna · Bow','M-1 Volna · Aft','AK-725 · Port','AK-725 · Stbd','Soviet ensign'],
    kresta2:['M-11 Shtorm · Bow','M-11 Shtorm · Aft','AK-725 · Port','AK-725 · Stbd','Soviet ensign'],
    belknap:['Mk 10 · Bow','Mk 42 · Aft','Phalanx · Port','Phalanx · Stbd','U.S. ensign'],
    leahy:['Mk 10 · Bow','Mk 10 · Aft','Phalanx · Port','Phalanx · Stbd','U.S. ensign'],
    leander:['Twin Mk 6','Sea Cat','20 mm · Port','20 mm · Stbd','White Ensign'],
    kashin:['AK-726 · Bow','M-1 Volna · Bow','M-1 Volna · Aft','AK-726 · Aft','Soviet ensign'],
    type21:['Mk 8','Sea Cat','20 mm · Port','20 mm · Stbd','White Ensign'],
    bristol:['Mk 8','Sea Dart','Twin 30 mm · Port','Twin 30 mm · Stbd','20 mm · Port','20 mm · Stbd','White Ensign'],
    nimitz:['Phalanx · Port fwd','Sea Sparrow · Port fwd','Phalanx · Port aft',
      'Sea Sparrow · Stbd fwd','Sea Sparrow · Stbd aft','Phalanx · Stbd aft','U.S. ensign'],
    perry:['Air search','Surface search'],
    spruance:['Surface search','Air search'],
    kidd:['Mk 45 · Bow','Mk 26 · Bow','Mk 26 · Aft','Mk 45 · Aft','Phalanx · Stbd','Phalanx · Port','U.S. ensign'],
    adams:['Mk 42 · Bow','Mk 42 · Aft','Mk 11','U.S. ensign'],
    knox:['Mk 42','Mk 25','U.S. ensign'],
    brooke:['Mk 30','Mk 13','U.S. ensign'],
    garcia:['Mk 30 · Bow','Mk 30 · Aft','U.S. ensign'],
    grisha:['Osa-M','AK-725','AK-630','Soviet ensign'],
    petya:['AK-726 · Bow','AK-726 · Aft','Soviet ensign'],
    emory:['U.S. ensign','Radar'],
    yellowstone:['U.S. ensign','Radar'],
    ugra:['AK-725 · Bow','AK-725 · Upper','AK-725 · Port','AK-725 · Stbd','Radar']
  }
  // Compare the centre of the inspection view, excluding the clock and control overlays.
  const {x,y,width,height}=await p.locator('canvas').boundingBox()
  const centre=()=>p.screenshot({clip:{x:x+width/2-160,y:y+height/2-120,width:320,height:240}})
  // A moving flag made the old starboard view pass the motion check even
  // when it hid the carriage. Only the ensign has saturated red here.
  async function clearCarriage(frame){
    const fraction=await p.evaluate(async png=>{
      const img=new Image()
      img.src='data:image/png;base64,'+png
      await img.decode()
      const ctx=new OffscreenCanvas(img.width,img.height).getContext('2d')
      ctx.drawImage(img,0,0)
      const {data}=ctx.getImageData(0,0,img.width,img.height)
      let red=0
      for(let i=0;i<data.length;i+=4)
        if(data[i]>70&&data[i]>2*data[i+1]&&data[i]>1.6*data[i+2])red++
      return red/(img.width*img.height)
    },frame.toString('base64'))
    assert.ok(fraction<.01,'I-36 ensign obscures the twin 25 mm view')
  }
  async function inspect(narrow){
    for(const [id,labels] of Object.entries(stations)){
      await ship.selectOption(id)
      if(id==='b1'){
        await buttons.nth(2).click()
        await shot('b1-catapult'+(narrow?'-narrow':''))
      }
      const views=await buttons.allTextContents()
      if(id==='essex'||id==='casablanca'){
        for(const angle of ['Flight deck','Island']){
          await buttons.nth(views.indexOf(angle)).click()
          await shot(id+'-'+angle.split(' ')[0].toLowerCase()+(narrow?'-narrow':''))
        }
        assert.deepEqual(views.slice(2,-2),labels,id)
      }else assert.deepEqual(views.slice(-labels.length),labels,id)
      for(const label of labels){
        const index=views.indexOf(label),button=buttons.nth(index)
        if(!narrow)await seek(0)
        await button.click()
        assert.equal(await button.getAttribute('aria-pressed'),'true',label)
        if(narrow){
          assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
            document.documentElement.scrollHeight<=innerHeight),id)
          await shot(id+index+'-narrow')
          continue
        }
        await shot(id+index+'-zero')
        const rest=await centre()
        await seek(8.4)
        await shot(id+index)
        const moved=await centre()
        assert.ok(!rest.equals(moved),id+' '+label+' unchanged at 8.40 s')
        if(id==='b1'&&label==='Twin 25 mm'){
          await clearCarriage(rest)
          await clearCarriage(moved)
        }
        if(label==='Air search'||label==='Radar'){
          await button.click()
          await shot(id+index+'-facing')
          assert.equal(await p.textContent('#time'),'8.40 s')
          assert.ok(!moved.equals(await centre()),id+' reflector did not reframe')
        }
      }
    }
  }
  async function scaleTrial(suffix){
    await p.check('#scale')
    let pixels
    for(const id of ['nimitz','essex','casablanca','perry','kresta1','kresta2','belknap','leahy','emory','yellowstone','ugra','grisha','petya','kashin','leander','type21','bristol','tribal','river','flower','z36','viic','tclass','gato','b1','typhoon','u27']){
      await ship.selectOption(id)
      await shot(id+'-scale'+suffix)
      const bar=await p.locator('#bar').boundingBox()
      assert.ok(bar.width>0)
      pixels??=bar.width
      assert.equal(bar.width,pixels)
      assert.equal(await buttons.first().getAttribute('aria-pressed'),'true')
    }
    await buttons.nth(1).click()
    assert.ok(!await p.isChecked('#scale')&&!await p.isVisible('#ruler'))
  }
  await scaleTrial('')
  await inspect(false)
  await ship.selectOption('ticonderoga')
  await buttons.nth(2).click()
  await p.setViewportSize({width:390,height:844})
  await shot('narrow')
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await scaleTrial('-narrow')
  await inspect(true)
  await ship.selectOption('ticonderoga')
  await buttons.nth(2).click()
  await p.click('#play')
  await draw()
  assert.notEqual(await p.textContent('#time'),'8.40 s')
  assert.deepEqual(errors,[])
  console.log(browser.version(),options.length,'ships checked')
}finally{
  await browser.close()
}
