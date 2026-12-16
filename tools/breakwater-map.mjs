// BUILD=/tmp/break-before.html OUT=/tmp/break-old node tools/breakwater-map.mjs --baseline
// BUILD=/tmp/break-new.html OUT=/tmp/break-new node tools/breakwater-map.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {roster,patrolWindow,validFleet} from '../breakwater.js'
import {clock} from '../operations.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/breakwater-map'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const context=await browser.newContext({viewport:{width:1280,height:720}})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),stages:{},errors:[],losses:[]}
context.on('weberror',e=>report.errors.push(e.error().message))
await context.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
const p=await context.newPage()
const pick=i=>p.locator('button[data-pick="'+i+'"]')
const sail=i=>p.locator('button[data-job="'+i+'"]')
const shot=stage=>p.screenshot({path:out+'/'+stage+'.jpg',quality:90})
const storage=()=>p.evaluate(()=>[localStorage,sessionStorage].map(s=>Object.fromEntries(Object.entries(s).sort())))
const key='abyss.breakwater.1'
async function open(page){
  await page.goto(url)
  await page.click('#campaignMenu')
  await page.click('#home [data-act=theatre]')
  await page.waitForSelector('#panel [data-act=refitTheatre]')
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
}
try{
  await open(p)
  let before=await storage()
  const board=JSON.parse(before[0][key])
  const expected=report.expected=roster.slice(0,3).map(({title,task,effect},i)=>({
    title,task,effect,deadline:clock(patrolWindow(board,i))
  }))
  async function inspect(stage,index){
    const s=report.stages[stage]=await p.evaluate(()=>{
      const buttons=attr=>[...document.querySelectorAll('#panel button['+attr+']')].filter(b=>b.checkVisibility())
      const picks=buttons('data-pick'),f=document.activeElement
      const targets=[...picks.filter(el=>!el.disabled),...buttons('data-job')]
      const reachable=targets.every(el=>{
        const {x,y,width,height}=el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(x+width/2,y+height/2))
      })
      return {reachable,states:picks.map(el=>el.ariaPressed),disabled:picks.filter(el=>el.disabled).map(el=>+el.dataset.pick),
        explicit:!!document.querySelector('#lineBrief button[data-job]'),markers:picks.map(el=>+el.dataset.pick),pressed:picks.filter(el=>el.ariaPressed==='true').map(el=>+el.dataset.pick),
        sail:buttons('data-job').map(el=>+el.dataset.job),focus:f.dataset.pick,ring:f.matches(':focus-visible'),
        brief:document.querySelector('#lineBrief')?.innerText.replace(/\s+/g,' ')}
    })
    if(!stage.startsWith('arrow'))await shot(stage)
    assert.deepEqual(await storage(),before,stage)
    if(!baseline){
      assert.ok(s.reachable,stage+' hidden target')
      assert.deepEqual([...s.markers].sort(),[0,1,2])
      assert.deepEqual(s.disabled,stage.startsWith('cleared')?[1]:[])
      assert.ok(s.explicit)
      index??=s.pressed[0]
      assert.deepEqual(s.pressed,[index])
      assert.deepEqual(s.states,s.markers.map(i=>String(i===index)))
      assert.deepEqual(s.sail,[index])
      const compact=text=>text.toLowerCase().replace(/\s+/g,'')
      for(const value of Object.values(expected[index]))
        assert.ok(compact(s.brief).includes(compact(value)),value+' in '+s.brief)
      if(/^(arrow|cleared-arrow)/.test(stage))assert.ok(s.focus===String(index)&&s.ring)
    }
    return s.pressed[0]
  }
  const initial=await inspect('board')
  if(baseline&&initial==null)report.losses.push('No separate selection, '+report.stages.board.sail.length+' immediate launch buttons')
  else{
    for(let i=0;i<3;i++){
      await pick(i).click()
      await inspect('pointer-'+i,i)
    }
    for(const [dir,i] of [['Left',1],['Left',0],['Right',1]]){
      await p.keyboard.press('Arrow'+dir)
      await inspect('arrow-'+dir+i,i)
    }
    await p.keyboard.press('Tab')
    assert.ok(await sail(1).evaluate(el=>el===document.activeElement&&el.matches(':focus-visible')))
    await shot('sail-focus')
    assert.deepEqual(await storage(),before)
  }
  if(baseline)await sail(1).click()
  else await p.keyboard.press('Enter')
  await p.waitForSelector('#game #clock:visible')
  await shot('sailing')
  const timer=await p.innerText('#clock')
  report.launch={index:1,timer}
  console.log(report.launch)
  assert.ok(timer.endsWith('/ '+expected[1].deadline))
  await open(p)
  if(!baseline)await pick(1).click()
  const other=await context.newPage()
  await open(other)
  await other.click('#panel [data-act=refitTheatre]')
  const newer=await storage()
  assert.notEqual(newer[0][key],before[0][key])
  await p.bringToFront()
  await sail(1).press('Enter')
  await shot('stale')
  report.stale=await p.evaluate(()=>({focus:document.activeElement.dataset.act,home:document.querySelector('#game').hidden}))
  assert.deepEqual(await storage(),newer)
  assert.ok(report.stale.home&&report.stale.focus==='reloadBoard')
  if(!baseline){
    // Separate synthetic day-two fixture with the middle assignment complete.
    const cleared={...board,turn:2,fleet:[0,2,0,0],journal:[{job:1,won:true,time:240}],report:'Second assignment complete.'}
    assert.ok(validFleet(cleared))
    await p.evaluate(({key,cleared})=>localStorage.setItem(key,JSON.stringify(cleared)),{key,cleared})
    await open(p)
    before=await storage()
    await pick(0).click()
    await inspect('cleared',0)
    await p.keyboard.press('ArrowRight')
    await inspect('cleared-arrow-right',2)
    await p.keyboard.press('ArrowLeft')
    await inspect('cleared-arrow-left',0)
  }
  assert.deepEqual(report.errors,[])
  report.passed=report.losses.length===0
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
