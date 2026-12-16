// Run against the built standalone with WIDTH, HEIGHT, BUILD, OUT or CHROME overrides.
import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {create,step,sortie} from '../sim.js'
import {newFront} from '../front.js'
import {stormDrill,encodeBattle} from '../single-check.js'
import {decodeDock} from '../save.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'/tmp/saves139'
await mkdir(out,{recursive:true})
const viewport={width:Number(process.env.WIDTH||1280),height:Number(process.env.HEIGHT||720)}
const dock=create(1746340732)
Object.assign(dock,{x:2500,y:-1000,time:1980,phase:'escape',hull:63.75,repairs:1,goal:{x:2500,y:-1000,radius:700,name:'Rendezvous'}})
step(dock)
assert.ok(decodeDock(JSON.stringify(dock)))
const {state,inputs}=stormDrill()
const battle=encodeBattle(state,inputs)
const slots={'abyss.single.1':battle,'abyss.1':JSON.stringify(create()),'abyss.dock.1':JSON.stringify(dock)}
const older={...slots,'abyss.1':JSON.stringify(sortie(newFront(47),0)),'abyss.single.1':'bad'}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const log={viewport,chromium:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),errors:[]}
async function check(name,fixture,label,action){
  const page=await browser.newPage({viewport})
  page.setDefaultTimeout(15000)
  page.on('pageerror',e=>log.errors.push({name,error:e.message}))
  await page.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await page.addInitScript(data=>{for(const [k,v] of Object.entries(data))localStorage.setItem(k,v)},fixture)
  await page.goto('http://localhost/play')
  const route=a=>page.locator('#home [data-act="'+a+'"]:visible')
  const report=log[name]={dialogs:[]}
  const unchanged=async()=>{
    const changed=await page.evaluate(data=>Object.keys(data).filter(k=>localStorage.getItem(k)!==data[k]),fixture)
    assert.deepEqual(changed,[],name+' modified a save')
  }
  const dialog=async(a,title)=>{
    await route(a).click()
    const actual=await page.innerText('#panel[open] > h2')
    report.dialogs.push(actual)
    assert.equal(actual,title)
    await page.locator('#panel [data-act=close]').click()
    await page.waitForSelector('#panel',{state:'hidden'})
    await route(a).waitFor()
    await unchanged()
  }
  const grouped=await page.isVisible('#chooseSave')
  if(grouped)await page.click('#chooseSave')
  await route('continueBattle').waitFor()
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  await route('resume').focus()
  await page.screenshot({path:out+'/'+name+'.jpg',quality:90})
  report.layout=await page.locator('#home button:visible').evaluateAll(list=>{
    const rect=e=>e.getBoundingClientRect()
    const brief=document.querySelector('#home .menuBrief')
    const choices=document.querySelector('#home .titleChoices')
    const gap=choices?rect(brief).top-rect(choices).bottom:
      rect(document.querySelector('#home .menuColumns')).top-Math.max(...[brief,...brief.querySelectorAll('*')].map(e=>rect(e).bottom))
    const buttons=list.map(e=>{
      const r=rect(e)
      const clipped=r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1
      const clear=[r.left+3,r.x+r.width/2,r.right-3].every(x=>[r.top+3,r.y+r.height/2,r.bottom-3].every(y=>e.contains(document.elementFromPoint(x,y))))
      return {act:e.dataset.act,label:e.innerText,clipped,clear}
    })
    const overlaps=[]
    const nodes=[...list,...document.querySelectorAll('#home h2,#home .menuBrief p,#home footer span:first-child')]
    for(const [i,a] of nodes.entries())for(const b of nodes.slice(i+1)){
      const x=rect(a),y=rect(b)
      if(Math.min(x.right,y.right)>Math.max(x.left,y.left)&&Math.min(x.bottom,y.bottom)>Math.max(x.top,y.top))
        overlaps.push([a.dataset.act||a.innerText,b.dataset.act||b.innerText])
    }
    return {gap,buttons,overlaps}
  })
  const {gap,buttons,overlaps}=report.layout
  assert.ok(gap>=0,name+' brief overlaps menu by '+(-gap)+'px')
  assert.deepEqual(overlaps,[],name+' overlapping menu elements')
  assert.deepEqual(buttons.filter(b=>b.clipped||!b.clear),[],name+' clipped or obscured buttons')
  const acts=buttons.map(b=>b.act)
  for(const a of ['continueBattle','resume'])assert.ok(acts.includes(a),a)
  if(grouped){
    await page.click('#titleBack')
    await page.click('#campaignMenu')
    for(const a of ['campaign','dock'])await route(a).click({trial:true})
    if(name==='recovered')await dialog('dock','Sound Passage')
    await page.click('#titleBack')
    await page.click('#chooseSave')
    label=label.replace('Recover battle','Backup').replace('Continue battle','Manual save')
  }else{
    for(const a of ['dock','campaign'])assert.ok(acts.includes(a),a)
    assert.equal(acts.indexOf('resume')<acts.indexOf('campaign'),fixture===slots)
  }
  assert.equal(await route('resume').textContent(),fixture===slots?'Continue patrol':'Earlier patrol checkpoint')
  assert.equal(await route('continueBattle').textContent(),label)
  if(name==='unavailable')await dialog('continueBattle','Battle save unavailable')
  if(name==='recovered'){
    await dialog('resume','Older campaign')
    if(!grouped)await dialog('dock','Sound Passage')
  }
  await route(action).click()
  if(name==='unavailable')await page.locator('#panel [data-act=restoreWar]').click()
  await page.waitForSelector('#clock:visible')
  report.title=await page.title()
  report.clock=await page.innerText('#clock')
  report.paused=await page.isVisible('[data-act=pause].active')
  assert.equal(report.paused,action==='continueBattle')
  if(report.paused){
    assert.match(report.clock,/04:00/)
    assert.ok(await page.isVisible('#map'))
    assert.match(report.title,/Norwegian Sea/)
  }else assert.match(report.title,name==='unavailable'?/ Sound$/:/Glass Tide$/)
  await unchanged()
  await page.close()
  console.log(name,report.title,report.clock,'brief gap',gap)
}
try{
  await check('unavailable',older,'Battle save unavailable','resume')
  await check('recovered',{...older,'abyss.single.1.backup':battle},'Recover battle · 04:00','continueBattle')
  await check('current',slots,'Continue battle · 04:00','resume')
  await check('battle',slots,'Continue battle · 04:00','continueBattle')
  assert.deepEqual(log.errors,[])
  log.passed=true
  console.log('PASS')
}finally{
  await browser.close()
  await writeFile(out+'/live.json',JSON.stringify(log,null,2)+'\n')
}
