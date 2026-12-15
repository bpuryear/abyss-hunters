// Same-origin writer in a second tab. No synthetic storage events or reloads.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {stormDrill,crewDrill,encodeBattle} from '../single-check.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core177'
await mkdir(out,{recursive:true})
const [storm,crew]=[stormDrill(),crewDrill()].map(({state,inputs})=>encodeBattle(state,inputs))
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const viewport={width:1280,height:720}
const log={viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),errors:[]}
try{
  const context=await browser.newContext({viewport})
  const writer=await context.newPage(),p=await context.newPage()
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>log.errors.push(e.message))
  await context.route('**/*',r=>r.fulfill({body:r.request().url()==='http://localhost/play'?body:'<!doctype html>',contentType:'text/html'}))
  await writer.goto('http://localhost/writer')
  await p.goto('http://localhost/play')
  const resume=p.locator('#home [data-act=continueBattle]')
  const set=(value,key='abyss.single.1')=>writer.evaluate(([k,v])=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v),[key,value])
  async function inspect(name,time){
    if(time)await resume.filter({hasText:time}).waitFor()
    else await resume.waitFor({state:'hidden'})
    const row=log[name]=await p.evaluate(()=>({
      focus:document.activeElement.dataset.act||document.activeElement.tagName,preferred:document.querySelector('#home .preferred')?.dataset.act,
      brief:document.querySelector('#home .menuBrief').innerText,
      label:document.querySelector('#home [data-act=continueBattle]:not([hidden])')?.innerText
    }))
    if(time){
      assert.equal(row.focus,'continueBattle')
      assert.equal(row.preferred,'continueBattle')
      assert.ok(row.brief.includes(time))
    }else{
      assert.equal(row.preferred,'ocean')
      assert.equal(row.focus,'ocean')
      assert.equal(row.label,undefined)
    }
  }
  assert.ok(await resume.isHidden())
  await set(storm)
  await resume.waitFor()
  await resume.focus()
  await inspect('added','04:00')
  await set(crew)
  await inspect('replaced','03:03')
  assert.ok(!log.replaced.brief.includes('04:00'))
  await set(null)
  await inspect('removed')
  await set(storm,'abyss.single.1.backup')
  await resume.waitFor()
  await resume.focus()
  await inspect('backup','04:00')
  assert.match(log.backup.label,/recover/i)
  await writer.evaluate(()=>localStorage.clear())
  await inspect('cleared')
  assert.deepEqual(log.errors,[])
  log.passed=true
  console.log('PASS')
}finally{
  await browser.close()
  await writeFile(out+'/slots.json',JSON.stringify(log,null,2)+'\n')
}
