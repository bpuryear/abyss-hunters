// Exercise the full cost of refit from a new operation, with no seeded turns.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {nextDay} from '../breakwater.js'

const out=process.env.OUT||'results/breakwater-refit'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.breakwater.1'
const log={sha256:createHash('sha256').update(body).digest('hex'),errors:[],stages:{}}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const p=await browser.newPage({viewport:{width:960,height:600},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:'{"scale":120}'}]}
  ]}})
  p.on('pageerror',e=>log.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const act=id=>p.locator('#panel [data-act='+id+']').press('Enter')
  const read=()=>p.evaluate(key=>localStorage.getItem(key),key)
  async function capture(name){
    const state=log.stages[name]=await p.evaluate(()=>{
      const q=sel=>document.querySelector('#panel '+sel),f=document.activeElement
      return {heading:q('h2').innerText,focus:f.dataset.act??f.dataset.pick??f.id,
        selection:q('[aria-pressed=true]')?.dataset.pick,sail:q('[data-job]')?.innerText,
        refit:q('[data-act=refitTheatre]')?.innerText,reason:q('#lineBrief p')?.innerText}
    })
    await p.screenshot({path:out+'/'+name+'.jpg',quality:90})
    return state
  }
  await p.goto(url)
  await p.click('#campaignMenu')
  await p.click('#home [data-act=theatre]')
  const marker=p.locator('[data-pick="0"]')
  await marker.hover()
  const background=()=>marker.evaluate(el=>getComputedStyle(el,'::before').backgroundImage)
  const hover=await background()
  await capture('hover')
  await p.mouse.move(0,0)
  assert.equal(hover,await background())
  assert.notEqual(hover,'none')
  await marker.press('End')
  for(const day of [2,3]){
    const before=JSON.parse(await read())
    await act('refitTheatre')
    const state=await capture('day'+day)
    assert.equal(state.selection,'2')
    assert.match(state.sail,/Dark coast/)
    assert.deepEqual(JSON.parse(await read()),nextDay(before,null))
    if(day===3)assert.match(state.refit,/Defeat/)
  }
  const original=await read()
  for(const key of ['Escape','Enter']){
    await act('refitTheatre')
    assert.equal((await capture('warning'+key)).focus,'theatre')
    await p.keyboard.press(key)
    const state=await capture('cancel'+key)
    assert.equal(state.focus,'refitTheatre')
    assert.equal(state.selection,'2')
    assert.equal(await read(),original)
  }
  await act('refitTheatre')
  await act('endTheatre')
  const end=await capture('loss')
  const expected=nextDay(JSON.parse(original),null)
  assert.equal(expected.result,'loss')
  assert.deepEqual(JSON.parse(await read()),expected)
  assert.equal(end.reason,expected.reason)
  assert.ok(!end.refit&&!end.sail)
  await act('resetTheatre')
  await p.keyboard.press('Escape')
  assert.equal(await read(),JSON.stringify(expected))
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
  await browser.close()
}
