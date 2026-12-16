// BUILD=/tmp/port-before.html OUT=/tmp/port-old node tools/sound-port.mjs --baseline
// BUILD=/tmp/port1.html OUT=/tmp/port-new node tools/sound-port.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {create,step,nextPatrol} from '../sim.js'
import {decodeDock,savePatrol} from '../save.js'
import {clock} from '../operations.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/sound-port'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
// Same damaged Glass Tide arrival as save.test.js. Finish it with a real tick.
const dock=create(1746340732)
Object.assign(dock,{x:2500,y:-1000,time:1980,phase:'escape',hull:63.75,repairs:1,
  goal:{x:2500,y:-1000,radius:700,name:'Rendezvous'}})
step(dock)
assert.equal(dock.result,'win')
const slots={'abyss.dock.1':JSON.stringify(dock)}
assert.deepEqual(decodeDock(slots['abyss.dock.1']),dock)
assert.ok(savePatrol(create(),{getItem:k=>slots[k]??null,setItem:(k,v)=>{slots[k]=v}}))
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
const seconds=text=>text.split(':').reduce((n,v)=>60*n+Number(v),0)
try{
  for(const service of ['rush','yard']){
    const expected=nextPatrol(dock,service),due=expected.operation.gates[0].by
    const scale=service==='rush'?100:120
    slots.options=JSON.stringify({scale})
    const run={service,due:clock(due),scale,stages:{},widths:[]}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width:1280,height:720},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:Object.entries(slots).map(([name,value])=>({name,value}))}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    const shot=stage=>p.screenshot({path:out+'/'+service+'-'+stage+'.jpg',quality:90})
    const storage=()=>p.evaluate(()=>[localStorage,sessionStorage].map(s=>Object.fromEntries(Object.entries(s).sort())))
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await p.mouse.move(1,1)
    const before=await storage()
    async function open(){
      if(await p.isVisible('#campaignMenu'))await p.locator('#campaignMenu').press('Enter')
      for(let i=0;i<8&&!await p.evaluate(()=>document.activeElement.dataset.act==='dock');i++)await press('ArrowDown')
      assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'dock')
      await press('Enter')
      await p.waitForSelector('#panel[open]')
    }
    async function inspect(stage,value){
      const s=run.stages[stage]=await p.evaluate(()=>{
        const panel=document.querySelector('#panel'),f=document.activeElement
        const radios=[...panel.querySelectorAll('input[type=radio][name=service]')]
        return {focus:f.id||f.dataset.act||f.tagName,ring:f.matches(':focus-visible'),title:panel.querySelector('h2').textContent,
          radios:radios.map(el=>el.value),checked:radios.filter(el=>el.checked).map(el=>el.value),
          focusedRadio:radios.includes(f)?f.value:null,confirm:panel.querySelector('#confirmService')?.dataset.act,
          actions:[...panel.querySelectorAll('button[data-act=rush],button[data-act=yard]')].map(b=>b.dataset.act),
          text:panel.innerText}
      })
      await shot(stage)
      assert.deepEqual(await storage(),before,stage+' changed storage')
      assert.equal(s.title,'Sound Passage')
      if(baseline)return s
      assert.deepEqual(s.radios,['rush','yard'])
      assert.deepEqual(s.checked,[value])
      assert.deepEqual(s.actions,[value])
      assert.equal(s.confirm,value)
      if(stage==='open'||stage==='reopen')assert.equal(s.focus,'panelTitle')
      else assert.ok(s.ring&&s.focusedRadio===value)
      return s
    }
    await open()
    const first=await inspect('open','rush')
    if(baseline){
      await p.setViewportSize({width:960,height:600})
      run.small=await p.evaluate(()=>{
        const panel=document.querySelector('#panel')
        return {overflow:panel.scrollHeight-panel.clientHeight,focusY:document.activeElement.getBoundingClientRect().top,
          bottom:panel.getBoundingClientRect().bottom}
      })
      await shot('small')
      await p.setViewportSize({width:1280,height:720})
      if(!first.radios.length)report.losses.push(service+' direct departures, initial focus '+first.focus)
    }else{
      await press('Enter')
      assert.ok(await p.isVisible('#panel[open] #confirmService'))
      await press('Tab')
      await press('ArrowRight')
      await inspect('yard-choice','yard')
      for(const width of [960,1024,1080,1152,1280,1440,1920]){
        const height=width===960?600:720
        await p.setViewportSize({width,height})
        const result=await p.locator('#panel').evaluate(panel=>{
          const controls=[...panel.querySelectorAll('input,button')]
          return {overflow:[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight],
            misses:controls.filter(el=>{
              const rect=el.getBoundingClientRect()
              return !el.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2))
            }).map(el=>el.value||el.dataset.act)}
        })
        run.widths.push({width,height,...result})
        if(width===960)await shot('small')
        assert.deepEqual(result,{overflow:[0,0],misses:[]})
      }
      await p.setViewportSize({width:1280,height:720})
      await press('ArrowLeft')
      await inspect('rush-choice','rush')
      await press('ArrowRight')
    }
    await press('Escape')
    await p.waitForSelector('#panel',{state:'hidden'})
    assert.deepEqual(await storage(),before)
    await open()
    await inspect('reopen','rush')
    if(baseline)await p.locator('#panel [data-act='+service+']').press('Enter')
    else{
      await press('Tab')
      if(service==='yard')await press('ArrowRight')
      const selected=await inspect('selected',service)
      assert.ok(selected.text.includes(run.due))
      await press('Tab')
      assert.equal(await p.evaluate(()=>document.activeElement.id),'confirmService')
      await press('Enter')
    }
    await p.waitForSelector('#game #schedule:visible')
    const actual=run.actual=await p.evaluate(()=>{
      const read=selector=>document.querySelector(selector).innerText
      return {mission:read('#mission'),clock:read('#clock'),schedule:read('#schedule'),hull:read('#hull'),
        repair:read('[data-act=repair]'),integrity:parseFloat(document.querySelector('.damage-panel .integrity div').style.width)}
    })
    await shot('launch')
    console.log(service,actual)
    assert.match(actual.mission,/Sound Passage/i)
    assert.ok(actual.clock.endsWith('/ '+clock(expected.deadline)))
    assert.equal(seconds(actual.clock.split(' ')[0])+seconds(actual.schedule.match(/\d+:\d+/)[0]),due)
    assert.equal(actual.integrity,expected.hull)
    assert.match(actual.hull,service==='rush'?/damaged/i:/sound/i)
    assert.ok(actual.repair.includes(expected.repairs+' left'))
    assert.deepEqual(await storage(),before)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=report.losses.length===0
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
