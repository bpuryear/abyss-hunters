// #385. OUT=results/combat-layout node tools/combat-layout.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const out=process.env.OUT||'results/combat-layout'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const report={sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
async function play(width,height,scale){
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const run={width,height,scale}
  report.runs.push(run)
  const use=s=>p.locator(s+':visible').press('Enter'),press=k=>p.keyboard.press(k)
  const tick=ms=>p.clock.fastForward(ms)
  for(const s of ['#newPatrol','[data-act=planner]','[data-mission=drill]','#advancedPlan'])await use(s)
  assert.equal(await p.inputValue('#transitHull'),'')
  await p.fill('#encounterNumber','4')
  await use('#advancedPlan')
  await use('[data-act=launchPlan]')
  await p.waitForSelector('#game.patrolShell')
  await tick(100)
  await press('Space')
  await p.waitForSelector('[data-act=pause].active')
  if(!await p.isVisible('#game.exterior #sea'))await press('v')
  const anchors=['#helm','#headingEdit','#speedEdit','#depthEdit','#patrolTaskNow','#clock',
    '[data-act=pause]','[data-act=rate]','[data-act=chart]','[data-act=watchHistory]','#stationsToggle']
  await p.evaluate(async selectors=>{
    await document.fonts.ready
    window.anchors=selectors.map(sel=>document.querySelector(sel))
  },anchors)
  run.steps=[]
  async function sample(label){
    const snap=await p.evaluate(selectors=>{
      const q=sel=>document.querySelector(sel)
      const box=node=>{
        if(!node?.getClientRects().length)return null
        const {x,y,width,height}=node.getBoundingClientRect()
        return [x,y,width,height]
      }
      const id=node=>node.id||node.dataset.act||node.tagName
      return {boxes:Object.fromEntries(selectors.map(sel=>[sel,box(q(sel))])),
        same:selectors.every((sel,i)=>q(sel)===window.anchors[i]),
        actions:[...document.querySelectorAll('#game button')].filter(box).map(id),
        focus:id(document.activeElement),visible:!!box(document.activeElement),
        page:q('#patrolDesk').hidden?null:q('#patrolDesk').dataset.page,
        paused:q('[data-act=pause]').classList.contains('active'),clock:q('#clock').innerText,
        orders:['heading','speed','depth'].map(k=>q('#'+k).value),
        save:localStorage.getItem('abyss.single.1')}
    },anchors)
    snap.save=snap.save&&createHash('sha256').update(snap.save).digest('hex')
    run.steps.push({label,...snap})
    console.log(width,label,snap.boxes['#helm'],snap.focus,snap.page)
  }
  await p.locator('#stationsToggle').focus()
  await sample('paused')
  await press('c')
  await sample('combat')
  await press('c')
  await sample('return')
  if(run.steps[1].page==='Combat'){
    await press('c')
    await press('Escape')
    await sample('escape')
    await p.click('#stationsToggle')
    await p.click('#deskBody [data-act=combat]')
    await sample('pointer')
    await p.mouse.click(width/2,height/2)
    await sample('outside')
  }
  await p.close()
}
try{
  await play(1440,900,120)
  await play(1920,1080,100)
  await play(1280,720,100)
  assert.deepEqual(report.errors,[])
  for(const {width,steps} of report.runs){
    const first=steps[0]
    for(const step of steps){
      const open=['combat','pointer'].includes(step.label)
      assert.ok(step.same&&step.visible)
      for(const [sel,box] of Object.entries(first.boxes)){
        const current=step.boxes[sel]
        assert.ok(box&&current&&box.every((v,i)=>Math.abs(v-current[i])<=1),width+' '+step.label+' '+sel+' moved or hidden')
      }
      assert.equal(step.page,open?'Combat':null)
      assert.equal(step.paused,true)
      assert.equal(step.clock,first.clock)
      assert.deepEqual(step.orders,first.orders)
      assert.equal(step.save,first.save)
      if(open){
        assert.equal(step.focus,'deskClose')
        for(const act of ['standhold','standpump','standpatch','director'])assert.equal(step.actions.filter(k=>k===act).length,1)
      }else if(step.label!=='outside')assert.equal(step.focus,'stationsToggle')
    }
    assert.equal(steps.length,6)
  }
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
