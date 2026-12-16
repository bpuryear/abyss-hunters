// BUILD=/tmp/pt-old.html OUT=/tmp/pt-replay-old node tools/pilot-setup.mjs --baseline
// OUT=/tmp/pt-replay-one node tools/pilot-setup.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/pilot-setup'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const [width,height,scale] of [[900,600,120],[960,540,120],[1280,720,100]]){
    const run={width,height,scale}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k),shot=stage=>p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:90})
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
    const training='#trainingChoices [data-act=dispatchDrill]'
    const first='pilotFirst',second='pilotSecond',watch=width===900?second:first
    const button=id=>'#panel [data-act='+id+']'
    async function tab(selector){
      for(let n=0;n<18;n++){
        if(await p.locator(selector+':focus-visible').count())return n
        await press('Tab')
      }
      assert.fail('Tab did not reach '+selector)
    }
    async function enter(selector){
      await tab(selector)
      await press('Enter')
    }
    async function check(stage,choice){
      const data=run[stage]=await p.locator('#pilotDesk').evaluate(desk=>{
        const panel=desk.closest('#panel'),f=document.activeElement
        const start=document.getElementById('pilotStart'),label=b=>b.id||b.dataset.act
        const buttons=[...desk.querySelectorAll('button')]
        const clipped=buttons.filter(b=>{
          const r=b.getBoundingClientRect(),x=r.x+r.width/2
          return !b.checkVisibility()||r.x<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||
            ![r.top+2,r.bottom-2].every(y=>b.contains(document.elementFromPoint(x,y)))||
            b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1
        }).map(label)
        return {text:panel.innerText,focus:label(f),ring:f.matches(':focus-visible'),
          clipped,controls:buttons.map(label),disabled:start?.disabled,
          selected:Object.fromEntries(buttons.filter(b=>b.matches('[data-act=pilotFirst],[data-act=pilotSecond]'))
            .map(b=>[b.dataset.act,b.getAttribute('aria-pressed')])),
          overflow:[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight]}
      })
      if(/#\s*\d+|512345(145|241)/.test(data.text))report.losses.push(width+' '+stage+' visible seed')
      if(data.clipped.length||data.overflow.some(v=>v>1))report.losses.push(width+' '+stage+' clipped '+data.clipped+' overflow '+data.overflow)
      if(data.disabled!==!choice)report.losses.push(width+' '+stage+' Start state')
      if(!data.ring)report.losses.push(width+' '+stage+' no focus ring')
      for(const id of [first,second])if(data.selected[id]!==String(choice===id))report.losses.push(width+' '+stage+' '+id+' pressed state')
      assert.ok(await p.locator('#game #clock').isHidden())
      assert.deepEqual(await storage(),before)
      await shot(stage)
      return data
    }
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const before=await storage()
    if(baseline&&!await p.isVisible('#training'))await p.locator('#newPatrol').press('Enter')
    await enter('#training')
    await enter(training)
    async function pilot(){
      await p.waitForSelector('#dispatchDesk')
      await enter(button('pilotDesk'))
      await p.waitForSelector('#pilotDesk')
      assert.ok(await p.locator(button('dispatchDrill')+':focus-visible').count())
    }
    await pilot()
    await check('opening')
    if(!baseline){
      await enter(button(first))
      await check('beforeBack',first)
      await tab(button('dispatchDrill'))
    }
    await press('Enter')
    await p.waitForSelector('#dispatchDesk')
    await shot('back')
    await pilot()
    if(!baseline){
      await check('reopened')
      await enter(button(second))
      await check('beforeEscape',second)
    }
    await press('Escape')
    await p.waitForSelector('#panel',{state:'hidden'})
    assert.ok(await p.locator(training+':focus-visible').count())
    await shot('escape')
    await press('Enter')
    await pilot()
    if(!baseline)await check('afterEscape')
    await enter(button(baseline?watch:watch===first?second:first))
    if(await p.locator('#pilotDesk').isVisible()){
      const initial=await check('chosen',watch===first?second:first)
      assert.equal(initial.focus,watch===first?second:first)
      await tab(button(watch))
      await press('Space')
      const switched=await check('switched',watch)
      assert.equal(switched.focus,watch)
      run.tabsToStart=await tab('#pilotStart')
      assert.equal(run.tabsToStart,watch===first?2:1)
      await check('ready',watch)
      await press('Enter')
    }else report.losses.push(width+' launched on selection')
    await p.waitForSelector('#game [data-act=pause].active')
    run.launch=await p.evaluate(()=>({clock:document.querySelector('#clock').innerText,
      forecast:document.querySelector('#nextChange').innerText,
      orders:['heading','speed','depth'].map(id=>document.getElementById(id).value)}))
    console.log(width,watch,run.launch)
    assert.equal(run.launch.clock,'10:43')
    assert.deepEqual(run.launch.orders,[watch===first?'17':'33','16','38'])
    assert.match(run.launch.forecast,watch===first?/21:44/:/No hold by 22:00/)
    await shot('launch')
    assert.deepEqual(await storage(),before)
    run.storageUnchanged=true
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=!report.losses.length
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
