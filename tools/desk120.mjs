// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/desk120')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
import {fixture120} from './fixture120.mjs'
const {state,raw}=fixture120(),seed=60,start=state.time,baseline=process.env.BASELINE==='1'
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

  async function read(name,elapsed){
    await p.mouse.move(1,1)
    await tick()
    const data=await p.evaluate(()=>{
      const q=sel=>document.querySelector(sel)
      const hold=q('.sheetHold')
      const box=hold.getBoundingClientRect()
      return {clock:q('#clock').innerText.slice(0,5),open:q('#panel').open,
        crew:q('.sheetLine').innerText,sheet:q('#damageSheet').innerText,
        hold:hold.innerText,box:box.toJSON(),canRepair:!!q('[data-detail=hull]:enabled'),
        clipped:hold.scrollWidth>hold.clientWidth+1||hold.scrollHeight>hold.clientHeight+1||
          box.left<0||box.top<0||box.right>innerWidth||box.bottom>innerHeight}
    })
    summary.steps.push({name,...data})
    console.log(name,data.clock,data.crew,data.hold,data.clipped)
    await p.screenshot({path:resolve(out,name+'.jpg'),quality:88})
    assert.equal(data.clock,new Date((start+elapsed)*1000).toISOString().slice(14,19))
    assert.ok(data.open&&data.box.width&&data.box.height)
    assert.ok(await paused())
    assert.equal(data.clipped,false)
    assert.match(data.hold,new RegExp('\\b'+(elapsed+5)+'\\s*s credited','i'))
    return data
  }
  await key('d')
  const initial=await read('damage',0)
  if(!baseline){
    assert.ok(initial.canRepair)
    await click(p.locator('#damageSheet [data-detail=hull]'))
    assert.equal(await p.isVisible('#damageSheet'),false)
    await key('d')
    const ordered=await read('ordered',0)
    assert.match(ordered.crew,/Hull repair · 60s/i)
    assert.match(ordered.crew,/1 kit left/i)
    await click(act('sheetClock'))
    summary.credits=[]
    for(let i=1;i<=60;i++){
      await p.clock.fastForward(1000)
      const hold=await p.evaluate(()=>document.querySelector('.sheetHold').textContent)
      const credited=Number(hold.match(/(\d+)\s*s credited/i)?.[1])
      summary.credits.push(credited)
      assert.equal(credited,5+i,'Missing hold credit at repair second '+i+' · '+hold)
    }
    await click(act('sheetClock'))
    const after=await read('complete',60)
    assert.equal(after.canRepair,false)
    assert.match(after.sheet,/Hull\s*(100%|sound|full|intact)/i)
    assert.match(after.crew,/1 kit left/i)
  }
  assert.deepEqual(summary.errors,[])
  summary.passed=true
  console.log('PASS')
}finally{
  await b.close()
  await writeFile(resolve(out,'desk.json'),JSON.stringify(summary,null,2)+'\n')
}
