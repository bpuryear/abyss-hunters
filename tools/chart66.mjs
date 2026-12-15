import {chromium} from 'playwright-core'
import assert from "node:assert/strict"
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const file=n=>fileURLToPath(new URL(n,import.meta.url))
const out=process.env.OUT||file("../docs/evidence/core66/")
const body=await readFile(process.env.BUILD||file('../dist/Abyss.html'))
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:["--disable-accelerated-2d-canvas",'--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
for(const [width,height] of [[1152,720],[1280,720],[1440,900]]){
const p=await b.newPage({viewport:{width,height}})
p.setDefaultTimeout(30000)
p.on('pageerror',e=>summary.errors.push(e.message))
await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
const now=new Date('2026-01-01')
await p.clock.install({time:now})
const tick=ms=>p.clock.fastForward(ms)
const key=k=>p.keyboard.press(k)
const click=async act=>{
const el=p.locator('[data-act="'+act+'"]:visible').last()
await el.evaluate(e=>e.scrollIntoView({block:'nearest'}))
const r=await el.boundingBox()
if(!r)throw Error('Hidden '+act)
await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
}
const time=async()=> (await p.innerText('#clock')).slice(0,5)
const paused=()=>p.isVisible('[data-act=pause].active')
p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
await p.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype
  const {setTransform,fillText}=proto
  window.chartText=[]
  proto.setTransform=function(...args){
    if(this.canvas.id==='map')window.chartText=[]
    return setTransform.apply(this,args)
  }
  proto.fillText=function(text,x,y,...args){
    if(this.canvas.id==='map')window.chartText.push({text:String(text),x,y,align:this.textAlign,width:this.measureText(text).width})
    return fillText.call(this,text,x,y,...args)
  }
})
await p.goto('http://localhost/play')
await p.evaluate(()=>document.fonts.ready.then(()=>true))
await p.clock.pauseAt(new Date(+now+60000))
async function shot(name,target){
  await p.mouse.move(1,1)
  await tick(160)
  assert.ok(await paused()&&await p.isVisible('#map')&&await p.isHidden('#sea'))
  assert.equal(await time(),target)
  const details=await p.evaluate(()=>({
    labels:window.chartText,
    controls:[...document.querySelectorAll('#zoom button,#plotTools button,#hint button')].filter(el=>el.getClientRects().length).map(el=>{
      const r=el.getBoundingClientRect()
      return {label:el.innerText||el.title,action:el.dataset.act,visible:r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
    }),
    hintBox:document.querySelector("#hint").getBoundingClientRect().toJSON(),
    hint:document.querySelector('#hint').innerText,
    crew:document.querySelector('#crewCall').hidden?'':document.querySelector('#crewCall').innerText
  }))
  const png=await p.screenshot({path:out+'/chart-'+width+'-'+name+'.png'})
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[width,height])
  const digest=createHash('sha256').update(png).digest('hex')
  summary.steps.push({width,height,name,time:target,map:await p.locator('#map').boundingBox(),...details,digest})
  console.log(width,name,details.labels.length,details.labels.map(d=>d.text).filter(t=>/^SABLE/i.test(t)),details.controls.filter(c=>!c.visible))
  assert.ok(details.controls.some(c=>c.action==='hulls'&&c.visible&&/Hull scale/i.test(c.label)))
  assert.ok(details.labels.length,'No map text')
  return details
}
await click('ocean')
await key('Space')
await p.waitForSelector('#sea:visible')
await click('chart')
await shot('ocean','00:00')
await click('in')
await tick(100)
await click('hulls')
const close=await shot('hull','00:00')
assert.ok(close.labels.some(l=>/SABLE.*85 m/i.test(l.text)),'Expected Sable length')
await p.reload()
await p.evaluate(()=>document.fonts.ready.then(()=>true))
await click('single')
await key('Space')
await p.waitForSelector('#sea:visible')
await click('chart')
for(let n=0;n<8&&await time()<'01:15';n++){
  const before=await time()
  await key('n')
  for(let k=0;k<20&&!await paused();k++)await tick(1000)
  assert.ok(await paused()&&await time()>before,'Next event failed at '+before)
}
assert.equal(await time(),'01:15')
const drill=await shot('breach','01:15')
assert.match(drill.crew,/Helm/i)
assert.ok(drill.controls.some(c=>c.action==='compareCrews'&&c.visible))
await p.close()
}
assert.deepEqual(summary.errors,[])
if(process.env.STRICT==='1'){
  // Reference labels at 100% desktop UI scale, DPR 1, opening zoom and clock.
  const expected={
    1152:{ocean:['5 km','53.8 km'],hull:['50 m','662 m'],breach:['1 km','14 km']},
    1280:{ocean:['5 km','61.9 km'],hull:['50 m','762 m'],breach:['1 km','16.1 km']},
    1440:{ocean:['2.5 km','48.9 km'],hull:['50 m','601 m'],breach:['1 km','12.4 km']}
  }
  assert.equal(summary.steps.length,9)
  for(const {width,name,labels,map,hintBox} of summary.steps){
    const [distance,span]=expected[width][name]
    assert.ok(!hintBox.width||hintBox.left-map.x>=226,'Prompt overlaps ruler at '+width+' '+name)
    const mode=name==='hull'?'HULL SCALE':'SYMBOLS ENLARGED'
    for(const text of ['Forecast','Goal'])assert.ok(labels.some(l=>l.text===text),name+' missing '+text)
    const ruler=labels.filter(l=>/HULL SCALE|SYMBOLS ENLARGED| wide$/.test(l.text))
    assert.deepEqual(ruler.map(l=>l.text),[distance+' · '+mode,span+' wide'],width+' '+name)
    for(const l of ruler){
      const left=l.align==='right'?l.x-l.width:l.x
      assert.ok(left>=0&&left+l.width<=map.width&&l.y>=13&&l.y<map.height,'Clipped scale label '+l.text)
    }
  }
  summary.strict=true
}
}finally{
  await b.close()
  await writeFile(out+'/chart.json',JSON.stringify(summary,null,2)+'\n')
}
