// BASELINE=1 uses the previous standalone. BUILD and OUT override artifact paths.
import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {create,step} from '../sim.js'
import {stormDrill,encodeBattle} from '../single-check.js'
import {decodeDock} from '../save.js'

const old=process.env.BASELINE==='1'
const body=await readFile(process.env.BUILD||(old?'../Abyss-0.125.0.html':'dist/Abyss.html'))
const out=process.env.OUT||'docs/evidence/core126/'+(old?'navOld':'nav')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const viewport={width:Number(process.env.WIDTH||1440),height:Number(process.env.HEIGHT||900)}
const log={viewport,chromium:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),errors:[]}
try{
  const p=await browser.newPage({viewport})
  p.setDefaultTimeout(20000)
  p.on('pageerror',e=>log.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto('http://localhost/play')
  const key=k=>p.keyboard.press(k)
  const focus=()=>p.evaluate(()=>document.activeElement.dataset.act||document.activeElement.tagName)
  const route=a=>p.locator('#home [data-act="'+a+'"]:visible')
  const shot=async name=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.screenshot({path:out+'/'+name+'.jpg',quality:88})
  }
  const survey=async name=>{
    await shot(name)
    if(!old){
      const gap=log[name+'BriefGap']=await p.locator('#home .menuBrief').evaluate(brief=>{
        const bottom=Math.max(...[brief,...brief.querySelectorAll('*')].map(e=>e.getBoundingClientRect().bottom))
        return document.querySelector('#home .menuColumns').getBoundingClientRect().top-bottom
      })
      assert.ok(gap>=0,name+' brief overlaps menu columns by '+(-gap)+' px')
    }
    const data=log[name]=await p.locator('#home button:visible').evaluateAll(list=>list.map(e=>{
      const r=e.getBoundingClientRect()
      return {act:e.dataset.act,label:e.innerText,clipped:r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1,clear:[r.x+3,r.x+r.width/2,r.right-3].every(x=>[r.y+3,r.y+r.height/2,r.bottom-3].every(y=>e.contains(document.elementFromPoint(x,y))))}
    }))
    console.log(name,data.map(x=>x.act),data.filter(x=>x.clipped||!x.clear))
    for(const b of data)assert.ok(!b.clipped&&b.clear,JSON.stringify(b))
    return data
  }
  const checkColumns=async name=>{
    const path=log[name+'Keys']=[]
    for(const [keyName,expected] of [
      ['ArrowDown','start'],['ArrowUp','planner'],['ArrowUp','settings'],['ArrowDown','planner'],
      ['ArrowLeft','ocean'],['ArrowUp','theatre'],['ArrowDown','ocean'],
      ['ArrowDown',name==='saved'?'continueBattle':'quickCrossing'],['ArrowRight','start'],['ArrowDown','brief'],['ArrowLeft',name==='saved'?'quickCrossing':'single']
    ]){
      await key(keyName)
      const actual=await focus()
      path.push({key:keyName,actual})
      assert.equal(actual,expected,name+' '+keyName+' expected '+expected+' after '+(path.at(-2)?.actual||'planner'))
    }
  }
  const fresh=await survey('fresh')
  await key('ArrowRight')
  assert.equal(log.right=await focus(),'planner')
  await key('Enter')
  await p.waitForSelector('#planner:visible')
  await key('Escape')
  await p.waitForSelector('#panel',{state:'hidden'})
  log.plannerBack=await focus()
  assert.equal(log.plannerBack,'planner')
  if(!old)await checkColumns('fresh')
  for(const item of fresh){
    const button=route(item.act)
    await button.hover()
    assert.ok(await button.evaluate(e=>e.matches(':hover')))
    await button.focus()
    assert.equal(await focus(),item.act)
    const hint=await button.getAttribute('data-hint')
    if(hint)assert.equal(await p.innerText('#menuHint'),hint)
  }
  await route('settings').click()
  await p.waitForSelector('#volume')
  await key('Escape')
  await p.waitForSelector('#panel',{state:'hidden'})
  assert.equal(log.settingsBack=await focus(),'settings')
  const dock=create(1746340732)
  Object.assign(dock,{x:2500,y:-1000,time:1980,phase:'escape',hull:63.75,repairs:1,goal:{x:2500,y:-1000,radius:700,name:'Rendezvous'}})
  step(dock)
  assert.ok(decodeDock(JSON.stringify(dock)))
  const {state,inputs}=stormDrill()
  const slots={'abyss.single.1':encodeBattle(state,inputs),'abyss.1':JSON.stringify(create()),'abyss.dock.1':JSON.stringify(dock)}
  await p.evaluate(slots=>{for(const [k,v] of Object.entries(slots))localStorage.setItem(k,v)},slots)
  await p.mouse.move(5,5)
  await p.reload()
  const saved=await survey('saved')
  assert.ok(saved.some(b=>b.act==='continueBattle'&&b.label.includes('04:00')))
  for(const name of ['resume','dock'])assert.ok(saved.some(b=>b.act===name))
  if(!old){
    await route('planner').focus()
    await checkColumns('saved')
    await route('continueBattle').focus()
    await key('ArrowRight')
    assert.equal(log.saveRight=await focus(),'start')
    await key('ArrowLeft')
    assert.equal(log.startLeft=await focus(),'continueBattle')
  }
  await route('continueBattle').click()
  await p.waitForSelector('#clock:visible')
  assert.match(log.restored=await p.innerText('#clock'),/04:00/)
  assert.ok(await p.isVisible('[data-act=pause].active'))
  assert.deepEqual(log.errors,[])
  log.passed=true
  console.log('PASS')
}finally{
  await browser.close()
  await writeFile(out+'/live.json',JSON.stringify(log,null,2)+'\n')
}
