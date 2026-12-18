// #22 #38: compare the plotted glyph origin to the start of the remaining course.
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {fixture} from './prepared-order.mjs'
import {captainKey,loadCaptain} from '../captain-save.js'
import {clock} from '../operations.js'

const baseline=process.argv.includes('--baseline')
const dual=process.argv.includes('--dual-trace')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'results/weapon-position',url='http://localhost/play'
const hash=s=>createHash('sha256').update(s).digest('hex')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,dual,sha256:hash(body),runs:[],errors:[],passed:false}
async function play(width,height,scale,kind){
  const vertical=kind==='vls',start=vertical?20:16,duration=vertical?24:36
  const save=fixture(kind),id=width+'-'+kind,row={id,scale,frames:[]}
  report.runs.push(row)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:save},{name:'options',value:JSON.stringify({scale,muted:true,followHits:false})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(color=>{
    const proto=CanvasRenderingContext2D.prototype
    const {setTransform,moveTo,stroke,fill,arc,fillText}=proto
    proto.setTransform=function(...args){
      if(this.canvas.id==='map')window.plot={labels:[]}
      return setTransform.apply(this,args)
    }
    proto.moveTo=function(x,y){
      if(this.canvas.id==='map')window.lastMove=[x,y]
      return moveTo.call(this,x,y)
    }
    proto.arc=function(x,y,...args){
      if(this.canvas.id==='map')window.lastArc=[x,y]
      return arc.call(this,x,y,...args)
    }
    proto.fill=function(...args){
      if(this.canvas.id==='map'&&this.fillStyle==='#8ae8fb')window.plot.dot=window.lastArc
      return fill.apply(this,args)
    }
    proto.stroke=function(...args){
      if(this.canvas.id==='map'&&this.strokeStyle===color){
        if(this.lineWidth===1.5&&String(this.getLineDash())==='4,6')window.plot.course=window.lastMove
        const {e,f}=this.getTransform()
        if(this.lineWidth===2&&!e&&!f)window.plot.trail=true
        if(this.lineWidth===2&&(e||f))window.plot.marker=[e,f]
      }
      return stroke.apply(this,args)
    }
    proto.fillText=function(text,x,y,...args){
      if(this.canvas.id==='map'&&text==='RUN · ESTIMATE')window.plot.legacy=true
      if(this.canvas.id==='map'&&/^(SABLE|KELDA|TORPEDO|VLS|FJORD|BERGEN|PUFFIN|ROYAL VIKING STAR)/.test(text))
        window.plot.labels.push({text,x,y,width:this.measureText(text).width})
      return fillText.call(this,text,x,y,...args)
    }
  },vertical?'#ffb16b':'#74e7ff')
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const pause='[data-act=pause]'
  async function advance(n){
    while(n--){
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.clock.fastForward(1000)
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
  }
  async function sample(stage,age){
    await p.clock.fastForward(100)
    const frame=await p.evaluate(()=>({...window.plot,clock:document.querySelector('#clock').innerText,
      plan:document.querySelector('#wakePlan').innerText,helm:['heading','speed','depth'].map(id=>document.getElementById(id).value)}))
    row.frames.push({stage,...frame})
    await p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:92})
    assert.equal(frame.clock,clock(start+age))
    assert.deepEqual(frame.helm,row.frames[0].helm)
    const {labels,course,marker}=frame
    const name=vertical?'VLS':'TORPEDO'
    const label=labels.find(l=>l.text.startsWith(name))
    assert.ok(label&&labels.some(l=>l.text.startsWith('SABLE'))&&labels.some(l=>l.text.startsWith('KELDA')),JSON.stringify(frame))
    for(const l of labels)if(l!==label)assert.ok(Math.abs(l.y-label.y)>=18||l.x+l.width<label.x||label.x+label.width<l.x)
    if(!baseline){
      assert.equal(!!frame.legacy,dual&&age<duration)
      assert.equal(!!frame.dot,dual&&age<duration)
    }
    if(!baseline&&!dual)assert.equal(!!frame.trail,age<duration)
    if(age===duration){
      assert.equal(label.text,name+' · IMPACT')
      assert.ok(!course)
    }else{
      assert.equal(label.text,name+' · '+(baseline?'':dual?'Report in ':'Estimate · Report in ')+(duration-age)+' s')
      assert.ok(frame.plan.includes(clock(duration-age)+' to report'))
      assert.ok(course&&marker,JSON.stringify(frame))
      const offset=Math.hypot(course[0]-marker[0],course[1]-marker[1])
      row.frames.at(-1).offset=offset
      console.log(id,stage,label.text,offset)
      if(!baseline)assert.ok(offset<.01)
    }
  }
  try{
    await p.clock.install({time:new Date('2026-01-01')})
    await p.goto(url)
    await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    await use('#continueCareer')
    await use('#ownWeapons')
    await use('#weaponDrawer [data-act=fire]')
    if(await p.isVisible('#closeWeapons'))await use('#closeWeapons')
    await sample('launch',0)
    await p.focus('#map')
    for(const key of ['Minus','Minus','Equal','Equal']) {
      await p.keyboard.press(key)
      await sample('zoom'+row.frames.length,0)
    }
    await advance(1)
    await sample('departure',1)
    await advance(duration/4-1)
    await sample('quarter',duration/4)
    await advance(duration/4)
    await sample('middle',duration/2)
    await advance(duration/2-1)
    await sample('approach',duration-1)
    await advance(1)
    await sample('impact',duration)
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
    row.saved=hash(saved)
    const inputs=value=>loadCaptain({getItem:()=>value}).replay.inputs
    assert.deepEqual(inputs(saved),[...inputs(save),[start,'fire',null]])
  }finally{await p.close()}
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])for(const kind of ['single','vls'])await play(...size,kind)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
