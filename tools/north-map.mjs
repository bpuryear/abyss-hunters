// BUILD=/tmp/north-before.html OUT=/tmp/north-old node tools/north-map.mjs --baseline
// BUILD=/tmp/north-new.html OUT=/tmp/north-new node tools/north-map.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {plan} from '../sector.js'
import {sectors,standing,outlook} from '../front.js'
import {clock} from '../operations.js'

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/north-map'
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
const sail=i=>p.locator('button[data-sector="'+i+'"]')
const shot=stage=>p.screenshot({path:out+'/'+stage+'.jpg',quality:90})
const storage=()=>p.evaluate(()=>[localStorage,sessionStorage].map(s=>Object.fromEntries(Object.entries(s).sort())))
const signed=n=>n>0?'+'+n:String(n)
async function open(page){
  await page.goto(url)
  await page.click('#campaignMenu')
  await page.click('#home [data-act=campaign]')
  await page.waitForSelector('#panel [data-act=refit]')
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
}
try{
  await open(p)
  const before=await storage(),front=JSON.parse(before[0]['abyss.line.1'])
  const expected=report.expected=sectors.map((name,i)=>{
    const route=plan(front,i),after=outlook(front,i).success
    return {name,duty:route.title,deadline:clock(route.deadline),
      control:signed(front.front[i])+' → '+signed(after.front[i]),balance:signed(standing(front).balance)+' → '+signed(after.balance)}
  })
  async function inspect(stage,index){
    const s=report.stages[stage]=await p.evaluate(()=>{
      const buttons=attr=>[...document.querySelectorAll('#panel button['+attr+']')].filter(b=>b.checkVisibility())
      const picks=buttons('data-pick'),f=document.activeElement
      const targets=[...picks,...buttons('data-sector')]
      const reachable=targets.every(el=>{
        const {x,y,width,height}=el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(x+width/2,y+height/2))
      })
      return {reachable,markers:picks.map(el=>+el.dataset.pick),pressed:picks.filter(el=>el.ariaPressed==='true').map(el=>+el.dataset.pick),
        sail:buttons('data-sector').map(el=>+el.dataset.sector),focus:f.dataset.pick,ring:f.matches(':focus-visible'),
        brief:document.querySelector('#lineBrief')?.innerText.replace(/\s+/g,' ')}
    })
    if(!stage.startsWith('arrow'))await shot(stage)
    assert.deepEqual(await storage(),before,stage)
    if(!baseline){
      assert.ok(s.reachable,stage+' hidden target')
      assert.deepEqual([...s.markers].sort(),[0,1,2,3,4])
      index??=s.pressed[0]
      assert.deepEqual(s.pressed,[index])
      assert.deepEqual(s.sail,[index])
      const {name,duty,deadline,control,balance}=expected[index]
      const compact=text=>text.toLowerCase().replace(/\s+/g,'')
      for(const value of [duty,deadline,'Control '+control,'Balance '+balance,'Sail to '+name])
        assert.ok(compact(s.brief).includes(compact(value)),value+' in '+s.brief)
      if(stage.startsWith('arrow'))assert.ok(s.focus===String(index)&&s.ring)
    }
    return s.pressed[0]
  }
  const initial=await inspect('board')
  if(baseline&&initial==null)report.losses.push('No separate map selection, '+report.stages.board.sail.length+' immediate launch buttons')
  else{
    for(let i=0;i<5;i++){
      await pick(i).click()
      await inspect('pointer-'+i,i)
    }
    await pick(4).press('Enter')
    await inspect('arrow-4',4)
    for(let i=3;i>=0;i--){
      await p.keyboard.press('ArrowLeft')
      await inspect('arrow-'+i,i)
    }
    await p.keyboard.press('ArrowRight')
    await inspect('arrow-right',1)
  }
  const index=initial===3?2:3
  if(!baseline){
    await pick(index).click()
    await inspect('chosen',index)
  }
  await sail(index).click()
  await p.waitForSelector('#game #clock:visible')
  await shot('sailing')
  const timer=await p.innerText('#clock')
  report.launch={index,timer,sector:(await p.innerText('#game')).toLowerCase().includes(sectors[index].toLowerCase())}
  console.log(report.launch)
  assert.ok(timer.endsWith('/ '+expected[index].deadline))
  assert.ok(report.launch.sector)
  await open(p)
  if(!baseline)await pick(1).click()
  const other=await context.newPage()
  await open(other)
  await other.click('#panel [data-act=refit]')
  const newer=await storage()
  assert.notEqual(newer[0]['abyss.line.1'],before[0]['abyss.line.1'])
  await p.bringToFront()
  await sail(1).press('Enter')
  await shot('stale')
  report.stale=await p.evaluate(()=>({focus:document.activeElement.dataset.act,home:document.querySelector('#game').hidden}))
  assert.deepEqual(await storage(),newer)
  assert.ok(report.stale.home&&report.stale.focus==='reloadBoard')
  assert.deepEqual(report.errors,[])
  report.passed=report.losses.length===0
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
