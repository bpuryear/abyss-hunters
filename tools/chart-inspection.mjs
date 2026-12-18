// #102 #397. Inspect a civilian while a Heavy torpedo runs toward Kelda.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {fixture} from './prepared-order.mjs'
import {captainKey,loadCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/chart-inspection',url='http://localhost/play'
const baseline=process.argv.includes('--baseline')
const raw=fixture('heavy',0),body=await readFile(process.env.BUILD||'dist/Abyss.html')
const replay=value=>loadCaptain({getItem:()=>value}).replay
const hash=value=>createHash('sha256').update(value).digest('hex')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,sha256:hash(body),fixture:hash(raw),runs:[],errors:[],passed:false}
async function run(width,height,scale){
  const row={width,height,scale}
  report.runs.push(row)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype,{setTransform,fillText}=proto
    proto.setTransform=function(...args){
      if(this.canvas.id==='map')window.plot=[]
      return setTransform.apply(this,args)
    }
    proto.fillText=function(text,x,y,...args){
      if(this.canvas.id==='map'&&/^(SABLE|KELDA|ROYAL VIKING STAR|FJORD|BERGEN|PUFFIN|TORPEDO|RUN · ESTIMATE|TERN)/.test(text))
        window.plot.push({text,x,y,width:this.measureText(text).width,color:this.fillStyle})
      return fillText.call(this,text,x,y,...args)
    }
  })
  const use=q=>p.locator(q+':visible').press('Enter')
  async function sample(stage,name){
    await p.clock.fastForward(80)
    const state=row[stage]=await p.evaluate(()=>({
      plot:window.plot,time:document.querySelector('#clock').innerText,
      order:document.querySelector('#ownWeapons').getAttribute('aria-label'),
      selected:document.querySelector('#contactToggle').getAttribute('aria-label'),
      helm:['heading','speed','depth'].map(id=>document.getElementById(id).value)
    }))
    await p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:93})
    console.log(width,stage,state.time,state.plot.map(a=>a.text).join(' / '))
    assert.deepEqual(state.helm,row.start.helm)
    assert.match(state.order,/Heavy torpedo · In water/)
    assert.equal(state.order.includes('Target Kelda'),state.time==='03:11')
    assert.ok(state.selected.toUpperCase().includes(name))
    const labels=state.plot.map(a=>a.text)
    for(const ship of ['ROYAL VIKING STAR','FJORD','BERGEN','PUFFIN','SABLE'])assert.ok(labels.some(t=>t.startsWith(ship)))
    if(!baseline){
      assert.ok(!labels.includes('RUN · ESTIMATE'))
      assert.equal(labels.some(t=>t.startsWith('TORPEDO')),state.time==='03:11')
    }
    const selected=state.plot.filter(l=>l.color==='#091923')
    assert.equal(selected.length,baseline?0:1)
    if(!baseline)assert.ok(selected[0].text.startsWith(name)&&selected[0].text.endsWith(' km'))
    return state.plot
  }
  async function inspect(labels,name){
    const a=labels.find(l=>l.text.startsWith(name))
    const box=await p.locator('#map').boundingBox()
    await p.mouse.click(box.x+a.x+a.width/2,box.y+a.y-5)
  }
  try{
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await use('#continueCareer')
    const traffic='ROYAL VIKING STAR'
    await inspect(await sample('start','KELDA'),traffic)
    await inspect(await sample('traffic',traffic),'KELDA')
    await inspect(await sample('target','KELDA'),traffic)
    await use('[data-act=pause]')
    await p.clock.fastForward(1000)
    if(!await p.isVisible('[data-act=pause].active'))await use('[data-act=pause]')
    await sample('expired',traffic)
    assert.equal(row.expired.time,'03:12')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
    row.saved=hash(saved)
    assert.deepEqual(replay(saved).inputs,[...replay(raw).inputs,...['P8','C05','P8'].map(id=>[191,'select',id])])
    await p.reload()
    await use('#continueCareer')
    await sample('restored',traffic)
    assert.equal(row.restored.order,row.expired.order)
  }finally{await p.close()}
}
try{
  await run(1440,900,120)
  await run(1920,1080,150)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
