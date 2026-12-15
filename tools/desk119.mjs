// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/desk119')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {fixture119} from './fixture119.mjs'
const {state,raw}=fixture119(),seed=41,start=state.time,baseline=process.env.BASELINE==='1'
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),seed,time:start,raw,baseline,steps:[],errors:[]}
try{
  const width=Number(process.env.WIDTH||1280),height=Number(process.env.HEIGHT||720)
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1})
  p.setDefaultTimeout(300000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(value=>localStorage.setItem('abyss.single.1',value),raw)
  await p.reload()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=()=>p.clock.fastForward(150)
  const act=name=>p.locator('[data-act="'+name+'"]:visible').last()
  async function click(el){
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,'Control clipped: '+el)
    assert.ok(await el.evaluate(e=>{
      const r=e.getBoundingClientRect()
      return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),'Control obscured: '+el)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await tick()
  }
  const paused=()=>p.isVisible('[data-act=pause].active')
  const key=async k=>{await p.keyboard.press(k);await tick()}
  summary.viewport={width,height}
  await click(act('continueBattle'))
  await tick()
  await p.mouse.move(1,1)

  async function read(name,sheet=false){
    await p.mouse.move(1,1)
    await tick()
    const data=await p.evaluate(sheet=>{
      const q=sel=>document.querySelector(sel)
      const hold=q(sheet?'.sheetHold':'#holdClock')
      const box=hold?.getBoundingClientRect()
      const panel=q('#panel')
      return {clock:q('#clock').innerText.slice(0,5),open:panel.open,
        crew:sheet?q('.sheetLine')?.innerText:q('#mainStatus').textContent,
        hold:hold?.innerText,box:box?.toJSON(),
        clipped:hold&&(hold.scrollWidth>hold.clientWidth+1||hold.scrollHeight>hold.clientHeight+1||
          box.left<0||box.top<0||box.right>innerWidth||box.bottom>innerHeight)}
    },sheet)
    summary.steps.push({name,...data})
    console.log(name,data.clock,data.crew,data.hold,data.clipped)
    await p.screenshot({path:resolve(out,name+'.jpg'),quality:88})
    assert.equal(data.clock,'19:10')
    assert.equal(data.open,sheet)
    assert.ok(await paused())
    if(!baseline){
      assert.ok(data.box?.width&&data.box.height)
      assert.equal(data.clipped,false)
      if(name==='chart'||name==='damage')assert.match(data.hold,/40\s*s/i)
    }
    return data
  }
  await read('chart')
  await key('d')
  await read('damage',true)
  const repair=p.locator('#damageSheet [data-detail="1"]')
  assert.match(await repair.innerText(),/Repair Helm/i)
  await repair.evaluate(e=>e.scrollIntoView({block:'nearest'}))
  await click(repair)
  await read('ordered')
  await key('d')
  const after=await read('repair',true)
  assert.match(after.crew,/Helm repair · 60s/i)
  assert.match(after.crew,/0 kits left/i)
  assert.deepEqual(summary.errors,[])
  summary.passed=true
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'desk.json'),JSON.stringify(summary,null,2)+'\n')
}
