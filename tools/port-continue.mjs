// #6 #352 #413. Resume existing port journals without committing a departure.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const control=process.argv.includes('--control')
const out=process.env.OUT||'results/port-continue',url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=v=>createHash('sha256').update(v).digest('hex')
const report={control,sha256:hash(body),runs:[],passed:false}
const fixture=async name=>JSON.parse(await readFile('docs/evidence/'+name+'.json','utf8'))
const cases=[
  ['first',(await fixture('port-relief/after')).runs[0].raw,'reviewOrders'],
  ['late',(await fixture('late-return/report')).fixtures[86401],'waitAccord'],
  ['second',(await fixture('reid-accord/report')).checkpoints.port,'waitAccord']
]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
async function play(width,height,scale,name,raw,focus){
  const slot=loadCaptain({getItem:()=>raw})
  assert.ok(slot.inPort&&slot.career.version===1)
  const id=width+'-'+name,row={id,scale,initial:hash(raw),errors:[]}
  report.runs.push(row)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>row.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const saved=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const active=()=>p.evaluate(()=>document.activeElement.id)
  const resume=async()=>{
    await use('#continueCareer')
    await p.screenshot({path:out+'/'+id+'.jpg',quality:88})
    assert.equal(await saved(),raw)
    row.open=await p.isVisible('#portReport')
    console.log(id,row.open,row.errors)
    if(control){
      assert.deepEqual(row.errors,['standby is not defined'])
      assert.equal(row.open,false)
      return
    }
    assert.deepEqual(row.errors,[])
    assert.ok(row.open)
    assert.equal(await active(),focus)
    const text=await p.innerText('#portNext')
    assert.match(text,name==='first'?/Next departure/i:name==='late'?/Still at sea/:/Reykjavík/)
    assert.equal(await p.isVisible('#reviewOrders'),name==='first')
    return text
  }
  try{
    await p.goto(url)
    row.next=await resume()
    if(control)return
    await use('#serviceRecord')
    await use('#portBack')
    assert.equal(await active(),'serviceRecord')
    if(name==='first'){
      await use('#reviewOrders')
      await use('#backToPort')
      assert.equal(await active(),'reviewOrders')
    }
    assert.equal(await saved(),raw)
    await p.reload()
    assert.equal(await resume(),row.next)
    row.restored=hash(await saved())
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])for(const entry of cases)await play(...size,...entry)
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
