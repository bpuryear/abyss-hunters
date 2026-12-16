// node tools/fleet-viewer/check-deck.mjs [output folder from power-cycle.mjs]
import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import sites from '../../models/anchors.json' with {type:'json'}

const dir=process.argv[2]??'results/deck'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const p=await b.newPage({offline:true,viewport:{width:1360,height:940}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.setContent(readFileSync(dir+'/Deck.html','utf8'))
  const photos=p.locator('article img')
  const loaded=async n=>{
    assert.equal(await photos.count(),n)
    await p.evaluate(()=>Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()})))
    assert.ok(await p.evaluate(()=>[...document.images].every(img=>img.naturalWidth===512&&img.naturalHeight===320)))
    assert.ok(await p.evaluate(()=>innerWidth>=document.documentElement.scrollWidth))
  }
  const count=mode=>Object.values(sites).filter(v=>v[mode]).length
  await loaded(count('lamp'))
  await p.screenshot({path:dir+'/page.jpg',quality:91})
  for(const mode of ['lamp','mount']){
    await p.selectOption('#part',mode)
    for(const state of ['night','dim','off','day']){
      await p.click('[data-light='+state+']')
      await loaded(count(mode))
      assert.equal(await p.getAttribute('[data-light='+state+']','aria-pressed'),'true')
      const frames=await photos.evaluateAll(images=>images.map(img=>img.src))
      const expected=Object.keys(sites).filter(id=>sites[id][mode]).map(id=>
        'data:image/webp;base64,'+readFileSync(dir+'/'+id+'-'+mode+'-'+state+'.webp','base64'))
      frames.sort()
      expected.sort()
      assert.ok(frames.every((src,i)=>src===expected[i]),mode+' '+state+' has a wrong image')
    }
  }
  await p.setViewportSize({width:360,height:800})
  await p.fill('#q','annapolis')
  await loaded(1)
  assert.equal(await p.textContent('h2'),'Annapolis')
  await p.screenshot({path:dir+'/narrow.jpg',quality:90})
  await p.selectOption('#year','1917')
  await loaded(0)
  await p.click('button[type=reset]')
  await p.waitForFunction(n=>document.images.length===n,count('lamp'))
  await loaded(count('lamp'))
  await p.setViewportSize({width:320,height:650})
  await loaded(count('lamp'))
  assert.deepEqual(errors,[])
  console.log('Verified four states per fitting, search, year, reset and compact layout')
}finally{await b.close()}
