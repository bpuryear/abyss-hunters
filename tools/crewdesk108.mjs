// Run from repo root. BASE=1 selects the archived HTML. BUILD, OUT and WIDTH override defaults.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const baseline=process.env.BASE==='1'
const out=resolve(process.env.OUT||(baseline?'/tmp/oldcrew108':'/tmp/newcrew108'))
const body=await readFile(process.env.BUILD||(baseline?'../Abyss-0.107.0.html':'dist/Abyss.html'))
const width=Number(process.env.WIDTH||1280),height=Math.round(width*9/16)
// Legacy v2 journal. Workshop at 05:52, suspended 05:55, pump order at 05:59.
const raw='[2,0,359,[[0,"ocean",0],[352,"support",0],[359,"pump",null]],4097739365]'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const report={baseline,raw,width,height,sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),captures:[],errors:[]}
try{
  const p=await browser.newPage({viewport:{width,height}})
  p.setDefaultTimeout(90000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.evaluate(value=>localStorage.setItem('abyss.single.1',value),raw)
  await p.reload()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+start+120000))
  const tick=ms=>p.clock.fastForward(ms)
  const key=k=>p.keyboard.press(k)
  async function click(selector){
    const el=p.locator(selector+':visible').last()
    const {x,y}=await el.evaluate(b=>{
      b.scrollIntoView({block:'nearest'})
      const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
      if(b.disabled||!b.contains(document.elementFromPoint(x,y)))throw Error('Covered or disabled '+b.innerText)
      return {x,y}
    })
    await p.mouse.click(x,y)
  }
  async function shot(name,clock,cursor){
    await p.mouse.move(1,1)
    await tick(80)
    const data=await p.evaluate(()=>{
      const by=id=>document.getElementById(id)
      const panel=by('panel')
      const ui=['#top','[data-act=supportDeck]','#mainStatus','#supportStatus','#panel','#crewRecord','#watchHistory']
      const clipped=[...document.querySelectorAll(ui.join(','))].filter(el=>{
        if(!el.getClientRects().length)return false
        const r=el.getBoundingClientRect()
        return el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1||r.x< -1||r.y< -1||r.right>innerWidth+1||r.bottom>innerHeight+1
      }).map(el=>el.id||el.innerText)
      return {time:by('clock').innerText.slice(0,5),title:by('supportTitle').textContent,detail:by('supportStatus').textContent,
        main:by('mainStatus').textContent,paused:!!document.querySelector('[data-act=pause].active'),
        log:panel.open?panel.innerText:null,crew:panel.open?by('crewRecord')?.innerText:null,
        cursor:panel.open?Number(by('logClock')?.value):null,clipped}
    })
    report.captures.push({name,...data})
    console.log(name,data.time,data.title,data.detail,data.crew,data.clipped)
    await p.screenshot({quality:86,path:resolve(out,name+'.jpg')})
    assert.equal(data.time,clock)
    assert.equal(data.cursor,cursor)
    assert.ok(data.paused)
    return data
  }
  await click('[data-act=continueBattle]')
  const held=await shot('held','05:59',null)
  await key('k')
  await shot('held-log','05:59',359)
  await click('#panel [data-act=close]')
  await key('n')
  for(let n=0;n<10&&!await p.isVisible('[data-act=pause].active');n++)await tick(1000)
  await shot('resumed','06:02',null)
  await key('k')
  const resumed=await shot('resumed-log','06:02',362)
  await p.locator('#logClock').fill('355')
  const past=await shot('inspect','06:02',355)
  await click('#panel [data-act=close]')
  if(!baseline){
    assert.match(held.title,/Water hold/i)
    assert.match(past.crew,/Workshop/i)
    assert.match(past.crew,/Held/i)
    assert.match(past.crew,/50\s*%/)
    assert.match(resumed.crew,/Workshop/i)
    assert.deepEqual(report.captures.flatMap(c=>c.clipped),[])
  }
  assert.deepEqual(report.errors,[])
  console.log('PASS')
}finally{
  await writeFile(resolve(out,'review.json'),JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
