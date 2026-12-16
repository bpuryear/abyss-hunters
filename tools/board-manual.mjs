// A title refresh or a cancelled load preview must not authorize a stale turn.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {newFront,advance} from '../front.js'
import {newTheatre,nextDay} from '../breakwater.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  for(const [key,action,refit,first,next] of [
    ['abyss.line.1','campaign','refit',newFront(),c=>advance(c,0,null)],
    ['abyss.breakwater.1','theatre','refitTheatre',newTheatre(),c=>nextDay(c,null)]
  ]){
    const context=await browser.newContext({storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:JSON.stringify(first)}]}
    ]}})
    const errors=[]
    context.on('weberror',e=>errors.push(e.error().message))
    await context.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const a=await context.newPage(),b=await context.newPage()
    await Promise.all([a.goto(url),b.goto(url)])
    const press=id=>a.locator('#panel [data-act='+id+']').press('Enter')
    const update=turn=>b.evaluate(([key,turn])=>localStorage.setItem(key,JSON.stringify(turn)),[key,turn])
    const second=next(first),third=next(second)
    await a.click('#campaignMenu')
    await a.click('#home [data-act='+action+']')
    if(action==='campaign'){
      await a.click('button[data-pick="0"]')
      await a.click('button[data-sector="0"]')
    }else{
      await a.click('[data-pick="0"]')
      await a.click('[data-job="0"]')
    }
    await a.waitForSelector('#game:visible')
    await a.keyboard.press('Escape')
    await press('saveLoad')
    await press('save')
    await a.waitForSelector('#panel [data-act=close]')
    const manual=await a.evaluate(()=>localStorage.getItem('abyss.1'))
    assert.ok(JSON.parse(manual).battle)
    await a.reload()
    await a.click('#campaignMenu')
    await a.click('#home [data-act='+action+']')
    await update(second)
    // This storage event refreshes the hidden title and its manual patrol label.
    await b.evaluate(()=>localStorage.setItem('abyss.single.1','broken'))
    await a.waitForFunction(()=>document.querySelector('#home [data-act=resume]').textContent.includes('Earlier'))
    await press(refit)
    assert.equal(await a.evaluate(()=>document.activeElement.dataset.act),'reloadBoard')
    await a.keyboard.press('Enter')
    await a.reload()
    if(await a.isVisible('#chooseSave'))await a.click('#chooseSave')
    await a.click('#home [data-act=resume]')
    await a.waitForSelector('#panel [data-act=restoreWar]')
    await update(third)
    await press('restoreWar')
    assert.equal(await a.innerText('#panelTitle'),'Save changed')
    assert.equal(await a.evaluate(k=>localStorage.getItem(k),key),JSON.stringify(third))
    assert.equal(await a.evaluate(()=>localStorage.getItem('abyss.1')),manual)
    assert.deepEqual(errors,[])
    console.log(action,'kept newer turn through title refresh and stale manual resume')
    await context.close()
  }
}finally{await browser.close()}
