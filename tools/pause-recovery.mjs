// BUILD=/tmp/pause-before.html OUT=/tmp/pause-old node tools/pause-recovery.mjs --baseline
// OUT=results/pause-recovery node tools/pause-recovery.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/pause-recovery'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Paused manual save with one unsaved speed order. Another tab replaces the manual slot during load confirmation.',
  stages:{},losses:[],errors:[]}

const alternate='[103,7,246,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],2225375102]'
const actions=['close','saveLoad','settings','quit']
try{
  const context=await browser.newContext({viewport:{width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:key,value:fixture}]}
  ]}})
  const p=await context.newPage()
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const press=k=>p.keyboard.press(k)
  const button=act=>p.locator('#panel[open] [data-act='+act+']:visible')
  async function capture(stage,speed=1,save=fixture){
    const s=report.stages[stage]=await p.evaluate(key=>{
      const q=sel=>document.querySelector(sel),f=document.activeElement,panel=q('#panel')
      return {focus:f.dataset.act||f.id||f.tagName,modal:panel.open,text:panel.open?panel.innerText:'',
        actions:[...document.querySelectorAll('#panel[open] button')].filter(b=>b.checkVisibility()).map(b=>b.dataset.act),
        orders:['heading','speed','depth'].map(id=>+q('#'+id).value),clock:q('#clock').innerText,
        paused:!!q('[data-act=pause].active'),rate:q('[data-rate].active').dataset.rate,
        slots:[localStorage.getItem(key),localStorage.getItem(key+'.backup')]}
    },key)
    await p.screenshot({path:out+'/'+stage+'.jpg',quality:88})
    console.log(stage,s.focus,s.actions)
    assert.equal(s.clock,'03:24',stage)
    assert.deepEqual(s.orders,[36,speed,38],stage)
    assert.ok(s.paused&&s.rate==='1',stage)
    assert.deepEqual(s.slots,[save,null],stage)
    return s
  }
  await p.goto(url)
  await p.click('[data-act=continueBattle]:visible')
  await p.waitForSelector('#game.patrolShell #map:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await capture('restored',0)
  await p.click('[data-helm-edit=speed]')
  await press('ArrowRight')
  await press('Escape')
  assert.ok(!(await capture('changed')).modal)
  await press('Escape')
  await p.waitForSelector('#panel[open]')
  const menu=await capture('pause')
  if(menu.actions.join()!==actions.join())report.losses.push('Pause actions: '+menu.actions.join(', '))
  await button('quit').click()
  const warning=await capture('quit')
  if(!/unsaved/i.test(warning.text))report.losses.push('Missing unsaved warning')
  if(warning.focus!=='menu')report.losses.push('Quit focus: '+warning.focus)
  await press('Enter')
  const canceled=await capture('quit-cancel')
  if(!baseline){
    assert.deepEqual(report.losses,[])
    assert.deepEqual(canceled.actions,actions)
    await button('settings').click()
    await press('Escape')
    const settingsBack=await capture('settings-back')
    assert.deepEqual(settingsBack.actions,actions)
    assert.equal(settingsBack.focus,'settings')
    await button('saveLoad').click()
    const saves=await capture('save-load')
    assert.ok(saves.actions.includes('loadBattle'))
    await button('loadBattle').click()
    const compare=await capture('comparison')
    assert.ok(compare.actions.includes('confirmLoad'))
    assert.match(compare.text,/\b1\s*kn/i)
    assert.match(compare.text,/\b0\s*kn/i)
    assert.equal(compare.focus,'menu')
    assert.match(compare.text,/Manual save[\s\S]*Speed 0\s+kn[\s\S]*Current battle[\s\S]*Speed 1\s+kn/i)
    await p.getByRole('button',{name:'Cancel',exact:true}).click()
    const cancel=await capture('load-cancel')
    assert.ok(!cancel.actions.includes('confirmLoad'))
    if(!cancel.modal)await press('Escape')
    if(await button('saveLoad').count())await button('saveLoad').click()
    await button('loadBattle').click()
    await button('confirmLoad').waitFor()
    const other=await p.context().newPage()
    await other.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
    await other.goto(url)
    const replace=value=>other.evaluate(({key,value})=>localStorage.setItem(key,value),{key,value})
    await replace(alternate)
    await button('confirmLoad').click()
    const stale=await capture('stale',1,alternate)
    assert.match(stale.text,/changed|updated|again/i)
    await replace(fixture)
    await other.close()
    await press('Escape')
    await button('saveLoad').click()
    await button('loadBattle').click()
    await button('confirmLoad').click()
    await p.waitForSelector('#panel',{state:'hidden'})
    assert.ok(!(await capture('loaded',0)).modal)
  }
  assert.deepEqual(report.errors,[])
  report.passed=report.losses.length===0
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
