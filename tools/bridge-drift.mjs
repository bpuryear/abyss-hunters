// BUILD=/tmp/drift-old.html BEFORE=1 OUT=/tmp/bridge-drift-old node tools/bridge-drift.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const before=process.env.BEFORE==='1',out=process.env.OUT||'results/bridge-drift'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={before,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
// The first two saves replay the same stop order, before and after deceleration.
const fixtures=[
  ['slowing','[103,7,10,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],1479029416]','4 kn',''],
  ['drifting','[103,7,25,[[0,"ocean207-2",0,"manual"],[0,"speed",0]],2682764656]','0 kn','Drift 0.9 kn'],
  ['repair','[95,28,445,[[0,"ocean199-2",0,"manual"],[415,"support",0],[415,"repair",null],[415,"survey","Visual"]],1073013763]','0 kn','Drift 1.3 kn']
]
async function check(viewport,[name,fixture,speed,expected]){
  const p=await browser.newPage({viewport})
  const run={viewport,name,fixture}
  report.runs.push(run)
  p.on('pageerror',e=>report.errors.push(e.message))
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),fixture)
  await p.goto(url)
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  await p.mouse.move(2,2)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const drift=p.locator('#helmDrift')
  if(!before)assert.equal(await drift.count(),1)
  assert.ok(await drift.isHidden())
  run.chartTrack=await p.innerText('#groundTrack')
  if(expected)assert.ok(run.chartTrack.endsWith(expected.slice(6)))
  const state=()=>p.evaluate(()=>({
    clock:document.querySelector('#clock').innerText,
    paused:!!document.querySelector('[data-act=pause].active'),
    orders:['heading','speed','depth'].map(id=>document.getElementById(id).value)
  }))
  run.start=await state()
  assert.ok(run.start.paused)
  assert.equal(run.start.orders[1],'0')
  await p.keyboard.press('v')
  await p.waitForSelector('#game.bridge #sea:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  run.labels=await p.evaluate(()=>{
    const speed=document.querySelector('#speedVal'),head=speed.closest('.dial-head')
    const read=el=>{
      if(!el?.checkVisibility({visibilityProperty:true,opacityProperty:true}))return null
      const range=document.createRange()
      range.selectNodeContents(el)
      const {left,right,top,bottom}=range.getBoundingClientRect()
      return {text:el.innerText,left,right,top,bottom}
    }
    const {left,right,top,bottom}=head.getBoundingClientRect()
    return {head:{left,right,top,bottom},actual:read(speed),order:read(head.querySelector('.ordered span')),drift:read(document.querySelector('#helmDrift'))}
  })
  const {actual,order,drift:label,head}=run.labels
  assert.equal(actual.text,speed)
  assert.match(order.text,/Set 0 kn/)
  if(name==='repair')assert.match(order.text,/Repair\s+30s/)
  assert.equal(label?.text??'',before?'':expected)
  if(label){
    assert.ok(label.right>label.left&&label.bottom>label.top)
    assert.ok(label.left>=head.left-1&&label.right<=head.right+1)
    for(const other of [actual,order]){
      assert.ok(label.right<=other.left||label.left>=other.right||label.top>=other.bottom||label.bottom<=other.top,'drift overlaps '+other.text)
    }
  }
  await p.screenshot({path:out+'/'+viewport.width+'-'+name+'.jpg',quality:85})
  assert.deepEqual(await state(),run.start)
  await p.keyboard.press('v')
  await p.waitForSelector('#game:not(.bridge) #map:visible')
  assert.ok(await drift.isHidden())
  assert.deepEqual(await state(),run.start)
  console.log(viewport.width,name,actual.text,order.text,label?.text??'hidden')
  await p.context().close()
}
try{
  for(const viewport of [{width:1152,height:720},{width:1920,height:1080}]){
    for(const fixture of fixtures)await check(viewport,fixture)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
