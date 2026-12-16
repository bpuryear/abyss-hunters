// BEFORE=1 BUILD=/tmp/storm-old.html OUT=/tmp/storm-before node tools/storm-preview.mjs
// OUT=/tmp/storm-after node tools/storm-preview.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const before=process.env.BEFORE==='1',out=process.env.OUT||'results/storm-preview'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const fixture='[103,2,380,[[0,"ocean207-2",0,"manual"],[0,"depth",0],[0,"speed",0]],3456697376]'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={before,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),fixture,runs:[],errors:[]}
async function check(viewport){
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>report.errors.push(e.message))
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),fixture)
  await p.goto(url)
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const controls=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').innerText,
    paused:!!document.querySelector('[data-act=pause].active'),
    orders:['heading','speed','depth'].map(id=>Number(document.getElementById(id).value))
  }))
  const start=await controls()
  assert.deepEqual(start,{clock:'06:20 / 120:00',paused:true,orders:[36,0,0]})
  await p.click('[data-act=damage]:visible')
  await p.waitForSelector('#damageSheet[data-ready=true][data-deck=main]')
  const row=await p.locator('#damageSheet .detailRow:has([data-detail=hull])').evaluate(el=>{
    const cells=[...el.children]
    const visible=cells.every(cell=>{
      const r=cell.getBoundingClientRect()
      return r.width>0&&r.height>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
        cell.scrollWidth<=cell.clientWidth+1&&cell.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
    })
    return {label:cells[0].innerText,cost:cells[1].innerText,forecast:cells[2].innerText,visible}
  })
  const shot=viewport.width+'-damage.jpg'
  await p.screenshot({path:out+'/'+shot,quality:84})
  report.runs.push({viewport,start,row,shot})
  console.log(viewport.width,row)
  assert.ok(row.visible)
  assert.equal(row.label,'Repair hull')
  assert.match(row.cost,/60s.*1 kit/)
  if(before)assert.match(row.forecast,/Hull 35%/)
  else assert.equal(row.forecast,'Hull failure at +00:43')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#damageSheet',{state:'hidden'})
  assert.deepEqual(await controls(),start)
  await p.context().close()
}
try{
  for(const viewport of [{width:1152,height:720},{width:1440,height:900}])await check(viewport)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
