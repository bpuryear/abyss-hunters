// BASELINE=1 for 0.128. Inspect the two JPGs for hull and HUD separation.
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const old=process.env.BASELINE==='1'
const out=process.env.OUT||'docs/evidence/core129/'+(old?'wideOld':'wide')
const body=await readFile(process.env.BUILD||(old?'../Abyss-0.128.0.html':'dist/Abyss.html'))
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const report={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),frames:[],errors:[]}
try{
 for(const [width,height] of [[1024,600],[1920,1080]]){
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const key=async k=>{await p.keyboard.press(k);await p.clock.fastForward(150)}
  await key('Enter')
  assert.ok(!await p.isVisible('[data-act=pause].active'))
  await key('Space')
  await p.waitForSelector('#sea:visible')
  await p.clock.fastForward(1800)
  assert.ok(await p.isVisible('[data-act=pause].active'))
  const clock=await p.innerText('#clock')
  assert.match(clock,/^00:00/)
  const boxes=await p.evaluate(()=>Object.fromEntries(['sea','map','battle','watchLine','helm'].map(id=>{
   const {x,y,width,height}=document.getElementById(id).getBoundingClientRect()
   return [id,{x,y,width,height}]
  })))
  report.frames.push({width,height,clock,boxes})
  console.log(width,boxes)
  await p.screenshot({path:out+'/'+width+'.jpg',quality:90})
  await p.close()
 }
 assert.deepEqual(report.errors,[])
}finally{
 await b.close()
 await writeFile(out+'/live.json',JSON.stringify(report,null,2)+'\n')
}
