// Run against a generated offline guide and its matching packed inventory.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const [file,audit]=process.argv.slice(2)
const {models}=JSON.parse(await readFile(audit,'utf8'))
const html=await readFile(file,'utf8')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  for(const width of [1370,390]){
    const p=await browser.newPage({offline:true,viewport:{width,height:860}})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('request',r=>errors.push(r.url()))
    await p.setContent(html)
    const cards=p.locator('main button'),pins=p.locator('#pins button')
    assert.equal(await cards.count(),63)
    assert.ok(await p.evaluate(()=>[...document.images].every(i=>i.naturalWidth===1332)))
    // Every registered display name must find its own plate.
    const missing=await p.evaluate(names=>{
      const q=document.querySelector('#q')
      return names.filter(name=>{
        q.value=name
        q.dispatchEvent(new Event('input'))
        return ![...document.querySelectorAll('main button')].some(b=>
          b.getAttribute('aria-label').startsWith('Compare '+name+' ·'))
      })
    },Object.values(models).map(m=>m.name))
    assert.deepEqual(missing,[])
    await p.fill('#q','')
    await p.selectOption('#era','1943')
    await p.fill('#q','UK White Ensign searchlight 20 mm Oerlikon')
    assert.equal(await cards.count(),2)
    await p.fill('#q','searchlight')
    assert.equal(await cards.count(),4)
    for(const [term,id,count,lights] of [
      ['Germany U-569 8.8 cm 20 mm C/38 naval cross','viic',3],
      ['UK HMS Tally-Ho P317 open 4-inch White Ensign','tclass',1],
      ['Eskimo Two funnels Type 285 twin 4.7-inch','tribal',6,'1 searchlight'],
      ['Tay K232 One funnel Type 271 single 4-inch','river',4,'1 searchlight'],
      ['Canada HMCS Snowberry K166 Oerlikon pom-pom White Ensign','flower',4,'2 searchlights'],
      ['Germany Type 1936A Z25 twin 15 cm 37 mm naval cross','z36',6,'1 searchlight']
    ]){
      await p.fill('#q',term)
      assert.equal(await cards.count(),1,term)
      const label=await cards.first().getAttribute('aria-label')
      assert.ok(label.startsWith('Compare '+models[id].name+' ·'),term)
      const mounts=count===1?'1 mount':count+' mounts'
      assert.ok(label.includes([mounts,lights,'Flag'].filter(Boolean).join(' · ')),term)
    }
    await p.fill('#q','')
    await p.selectOption('#era','1944')
    assert.equal(await cards.count(),6)
    for(const [term,id,count] of [
      ['US Essex USS Hornet CV-12 port lift twin 5-inch quad 40 mm 48-star','essex',16],
      ['US Casablanca CVE-55 32/12A single 5-inch twin 40 mm 48-star','casablanca',5],
      ['US Gato USS Pargo SS-264 4-inch/50 20 mm 48-star','gato',3],
      ['Japan Type B1 IJN I-36 empty catapult rail closed hangar twin 25 mm 14 cm','b1',2]
    ]){
      await p.fill('#q',term)
      assert.equal(await cards.count(),1,term)
      const label=await cards.first().getAttribute('aria-label')
      assert.ok(label.startsWith('Compare '+models[id].name+' ·'),term)
      assert.ok(label.includes(count+' mounts · Flag'),term)
    }
    await p.fill('#q','')
    await p.selectOption('#era','1987')
    assert.equal(await cards.count(),45)
    for(const [term,count] of [['Mk 42',3],['Mk42',3],['Mk 10',2],['Mk10',2],['rotating radar',5],['US tender crane',2],['AS39',1],['AD41',1],['AK-725',4],['Kresta',2],['Volna',2],['Shtorm',1],['AK-726',2],['144.8',1]]){
      await p.fill('#q',term)
      assert.equal(await cards.count(),count,term)
    }
    for(const [term,id,count] of [
      ['Vice-Admiral Drozd 097 Volna AK-725','kresta1',4],['Admiral Yumashev 688 Shtorm AK-725','kresta2',4],
      ['USS Belknap CG-26 Mk 42 Phalanx','belknap',4],['USS Leahy CG-16 Mk 10 Phalanx','leahy',4],
      ['Ariadne F72 Mk 6 Sea Cat','leander',4],['Smetlivy 717 Volna AK-726','kashin',4],
      ['Amazon F169 Sea Cat','type21',4],['Type 82 D23 Sea Dart','bristol',6],
      ['MPK-143 347 Osa-M AK-630','grisha',3],['Petya II SKR-87 421 AK-726','petya',2]
    ]){
      await p.fill('#q',term)
      assert.equal(await cards.count(),1,term)
      const label=await cards.first().getAttribute('aria-label')
      assert.ok(label.startsWith('Compare '+models[id].name+' ·'),term)
      assert.ok(label.includes(count+' mounts · Flag'),term)
    }
    for(const [term,id] of [['USS Emory S. Land AS-39 lattice','emory'],['USS Yellowstone AD-41 solid','yellowstone']]){
      await p.fill('#q',term)
      assert.equal(await cards.count(),1,term)
      const label=await cards.first().getAttribute('aria-label')
      assert.ok(label.startsWith('Compare '+models[id].name+' ·'),term)
      assert.ok(label.includes('1 rotating radar · Flag'),term)
      assert.ok(!label.includes('mounts'),term)
    }
    for(const name of ['Ugra','Knox','Kidd']){
      await p.fill('#q',name)
      assert.equal(await cards.count(),1)
      await cards.first().press('Enter')
    }
    assert.equal(await pins.count(),2)
    assert.match(await pins.first().getAttribute('aria-label'),/^Remove Knox /)
    assert.match(await pins.last().getAttribute('aria-label'),/^Remove Kidd /)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
    await p.click('#clear')
    assert.equal(await pins.count(),0)
    assert.equal(await cards.count(),1)
    await p.click('#reset')
    assert.equal(await cards.count(),63)
    for(const term of ['gaa','huszar','U27','Hornet CV-12','CVE-55']){
      await p.fill('#q',term)
      assert.equal(await cards.count(),1,term)
    }
    assert.deepEqual(errors,[])
    console.log(width,'offline name, fitting, comparison and reset checks passed')
    await p.close()
  }
}finally{await browser.close()}
