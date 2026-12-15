// node tools/study109.mjs [offline study path]
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
const p=await browser.newPage({viewport:{width:1280,height:720}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected external request')})
try{
  await p.setContent(await readFile(resolve(process.argv[2]||'../Abyss-Study-0.142.html'),'utf8'),{timeout:120000})
  const summary=await p.evaluate(()=>({
    chapters:document.querySelectorAll('article').length,
    captures:document.querySelectorAll('figure').length,
    downloads:document.querySelectorAll('[download]').length,
    overflow:document.body.scrollWidth-innerWidth,
    bad:[...document.querySelectorAll('a[href^="#"]')].filter(a=>!document.getElementById(a.hash.slice(1))).length
  }))
  console.log(summary)
  await p.waitForFunction(()=>document.querySelector('#drift video').duration===3&&document.querySelector('#drift audio').duration===12)
  assert.equal(summary.bad,0)
  assert.equal(summary.overflow,0)
  assert.ok(summary.downloads>=50)
  await p.screenshot({path:'/tmp/study109.jpg',quality:88})
  await p.click('#brief a[href^="#frame"]')
  await p.waitForFunction(()=>document.querySelector('dialog[open] img')?.naturalWidth>0)
  await p.keyboard.press('Escape')
  await p.locator('dialog').waitFor({state:'hidden'})
  for(const id of ['cold-waters','sea-power','reset','speed','boarding','launch-menu','drift','fresh-watches','pilot-choice','crew-window','gale-dispatch','appointment','cost','prior','sable','framing','inspect-routes','traffic-time','launch','steady-helm','shore','helm-choice','command','gale','repair','scale','choice','consequence','inspection','watch','return','sailing','after','brief']){
    await p.click('nav a[href="#'+id+'"]')
    await p.waitForFunction(key=>document.querySelector('nav a[aria-current]')?.hash==='#'+key,id)
  }
  await p.click('nav a[href="#scale"]')
  for(const version of ['old','desktop','G2','G3'])for(const second of ['0','10']){
    await p.selectOption('#edition',version)
    await p.selectOption('#second',second)
    await p.locator('#comparison img').evaluate(e=>e.decode())
    assert.ok(await p.locator('#comparison img').evaluate((e,path)=>e.naturalWidth>0&&e.src===document.querySelector('figure img[alt="'+path+'"]').src,'../evidence/'+(version.startsWith('G')?'core118/'+version+'/sea-':'core117/'+version+'/view-')+second+'.jpg'))
  }
  await p.click('nav a[href="#brief"]')
  const download=p.waitForEvent('download')
  await p.click('#brief [download="openings.json"]')
  assert.equal((await download).suggestedFilename(),'openings.json')
  assert.deepEqual(errors,[])
  console.log('PASS')
}finally{await browser.close()}
