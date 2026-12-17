// #385. BUILD=dist/Abyss.html OUT=results/patrol-bank node tools/patrol-bank.mjs [--baseline]
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/patrol-bank'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
const chart='[data-act=chart]',watch='[data-act=watchHistory]',task='#patrolTaskNow'
const systems=baseline?'#stationsToggle':'#ownSystems'
const roots=baseline?[systems,chart,watch]:['#contactToggle','#ownWeapons',chart,watch,systems]
const timeControls=['#clock','[data-act=pause]','[data-act=rate]']
const anchors=['#helm','#headingEdit','#speedEdit','#depthEdit',task,...timeControls,...roots]

async function play(patrol,width,height,scale){
  const run={patrol,width,height,scale,steps:[]}
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.setDefaultTimeout(45000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const use=s=>p.locator(s+':visible').press('Enter'),escape=()=>p.keyboard.press('Escape')
  await use('#newPatrol')
  if(patrol==='ocean')await use('[data-act=ocean]')
  else{
    for(const s of ['[data-act=planner]','[data-mission=drill]','#advancedPlan'])await use(s)
    await p.fill('#encounterNumber','4')
    await use('#advancedPlan')
    await use('[data-act=launchPlan]')
  }
  await p.waitForSelector('#game.patrolShell')
  await p.clock.fastForward(100)
  await p.keyboard.press('Space')
  await p.waitForSelector('[data-act=pause].active')
  if(patrol==='drill'&&!await p.isVisible('#game.exterior #sea'))await p.keyboard.press('v')
  await p.waitForSelector('#game.exterior #sea')
  await p.evaluate(async selectors=>{
    await document.fonts.ready
    window.anchors=selectors.map(s=>document.querySelector(s))
  },anchors)
  async function sample(label,shot=false){
    await p.clock.fastForward(200)
    const state=await p.evaluate(selectors=>{
      const q=s=>document.querySelector(s)
      const box=node=>{
        if(!node?.getClientRects().length)return null
        const {x,y,width,height}=node.getBoundingClientRect()
        return [x,y,width,height]
      }
      const focus=document.activeElement
      const actions=[...document.querySelectorAll('#game button')].filter(box)
      return {boxes:Object.fromEntries(selectors.map(s=>[s,box(q(s))])),
        same:selectors.every((s,i)=>q(s)===window.anchors[i]),
        reachable:selectors.filter(s=>{
          const node=q(s),b=box(node)
          return b&&node.contains(document.elementFromPoint(b[0]+b[2]/2,b[1]+b[3]/2))
        }),
        actions:actions.map(b=>b.id||b.dataset.act||b.innerText),
        focus:focus.id||focus.dataset.act||focus.dataset.listen||focus.tagName,visible:!!box(focus),
        exterior:q('#game').classList.contains('exterior'),
        page:q('#patrolDesk').hidden?null:q('#patrolDesk').dataset.page,
        dialog:q('#panel').open?q('#panelTitle').innerText:null,listening:!!box(q('#listening')),
        paused:!!q('[data-act=pause].active'),clock:q('#clock').innerText,
        orders:['heading','speed','depth'].map(k=>q('#'+k).value)}
    },anchors)
    run.steps.push({label,...state})
    console.log(width,patrol,label,state.focus,state.page,state.dialog,state.clock)
    if(shot)await p.screenshot({path:out+'/'+patrol+'-'+width+'-'+label+'.png'})
    return state
  }
  await sample('paused',true)
  const desks=baseline?[[systems,'Stations']]:[['#contactToggle','Contacts'],['#ownWeapons','Weapons'],[systems,'Systems']]
  for(const [selector,name] of [...desks,[task,'Orders']]){
    await p.click(selector)
    const open=await sample(name,true)
    assert.equal(open.page,name)
    await p.click(selector)
    const closed=await sample(name+'-toggle')
    assert.equal(closed.page,null)
    await use(selector)
    await escape()
    const back=await sample(name+'-escape')
    assert.equal(back.page,null)
    assert.equal(back.focus,selector.slice(1))
  }
  for(const action of ['damage','listen','combat']){
    if(!await p.isVisible('#patrolDesk'))await use(systems)
    const button='#deskBody [data-act='+action+']'
    if(!await p.isVisible(button)){
      run.steps.push({label:action,unavailable:true})
      continue
    }
    await use(button)
    const open=await sample(action,action==='combat')
    if(action==='damage')assert.ok(open.dialog)
    if(action==='listen')assert.ok(open.listening)
    if(action==='combat')assert.equal(open.page,'Combat')
    await escape()
    let back=await sample(action+'-escape')
    if(!baseline&&action==='listen'){
      assert.equal(back.page,'Systems')
      assert.equal(back.focus,'listen')
    }
    if(baseline&&back.listening){
      await escape()
      back=await sample(action+'-second-escape')
    }
    assert.ok(!back.dialog&&!back.listening&&back.page!=='Combat')
  }
  if(await p.isVisible('#patrolDesk'))await escape()
  await use(watch)
  assert.ok((await sample('watch')).dialog)
  await escape()
  const dismissed=await sample('watch-escape')
  assert.equal(dismissed.dialog,null)
  assert.equal(dismissed.focus,'watchHistory')
  if(!baseline){
    await p.click('#cameraToggle')
    assert.equal((await sample('camera')).page,'Camera')
    await escape()
    assert.equal((await sample('camera-escape')).focus,'cameraToggle')
  }
  await use(chart)
  assert.equal((await sample('chart')).exterior,false)
  if(!baseline){
    await p.click('#chartTools')
    assert.equal((await sample('tools',true)).page,'Tools')
    await escape()
    assert.equal((await sample('tools-escape')).focus,'chartTools')
  }
  await use('[data-act=external]')
  await p.waitForSelector('#game.exterior #sea')
  const returned=await sample('return',true)
  assert.ok(returned.exterior)
  assert.equal(returned.focus,'chart')
  await p.close()
}
try{
  for(const patrol of ['ocean','drill']){
    await play(patrol,1440,900,120)
    await play(patrol,1920,1080,100)
  }
  assert.deepEqual(report.errors,[])
  for(const {patrol,width,steps} of report.runs){
    const first=steps[0]
    for(const step of steps){
      const context=[patrol,width,step.label].join(' ')
      if(step.unavailable){
        assert.ok(step.label==='listen'&&patrol==='drill',context)
        continue
      }
      assert.ok(step.paused,context)
      assert.equal(step.clock,first.clock,context)
      assert.deepEqual(step.orders,first.orders,context)
      if(!step.exterior||baseline)continue
      assert.ok(step.same&&step.visible,context)
      for(const s of anchors){
        // Watch takes over the clock and hides Pause until dismissed.
        if(step.label==='watch'&&timeControls.includes(s))continue
        const current=step.boxes[s]
        assert.ok(current&&first.boxes[s]?.every((v,i)=>Math.abs(v-current[i])<=1),context+' '+s)
      }
      if(!step.dialog)for(const s of roots)assert.ok(step.reachable.includes(s),context+' '+s)
    }
  }
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
