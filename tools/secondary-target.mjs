// #397. Choose the other listed enemy from Sable's own weapons station.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {startCareerPatrol} from '../captain-patrol.js'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {step,order} from '../sim.js'
import {respond} from '../combat-watch.js'
import {warReport} from '../war-patrol.js'

const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/secondary-target',url='http://localhost/play'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const s=startCareerPatrol('wolf')
assert.ok(order(s,'survey','Sonar'))
while(s.time<12){step(s);respond(s)}
let raw=null
const store={getItem:()=>raw,setItem:(_,value)=>raw=value}
assert.ok(saveWar({version:2,name:'Reid',seed:7},[],s,[[0,'ocean207-2',0,'manual'],[0,'survey','Sonar']],null,store).ok)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--mute-audio']})
const report={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
async function play(width,height,scale){
  const run={width,height,scale},prefix=out+'/'+width+'-'
  report.runs.push(run)
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})}]}
  ]}})
  // Observe actual map ink, excluding labels that can be moved to avoid panels.
  await p.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype,{setTransform,moveTo,arc,fillText,fillRect}=proto
    proto.setTransform=function(...args){
      if(this.canvas.id==='map'){
        window.marks={}
        window.ink={grid:[],columns:[]}
      }
      return setTransform.apply(this,args)
    }
    function mark(c,key){
      const m=c.getTransform(),r=c.canvas.getBoundingClientRect()
      window.marks[key]=[r.left+m.e*r.width/c.canvas.width,r.top+m.f*r.height/c.canvas.height]
    }
    proto.moveTo=function(x,y){
      if(this.canvas.id==='map'){
        if(x===-17&&y===-17)mark(this,'selection')
        if(x===0&&y===this.spoke)mark(this,'impact')
        this.spoke=null
      }
      return moveTo.call(this,x,y)
    }
    proto.fillText=function(text,x,y,...args){
      if(this.canvas.id==='map'){
        if(x===14&&/^-?\d+( m)?$/.test(text))window.ink.grid.push({text,y})
        if(y===25&&/^-?\d+( m)?$/.test(text))window.ink.columns.push({text,x})
        if(text==='N')window.ink.north=this.getTransform().transformPoint({x,y}).y
        if(String(text).endsWith(' wide'))window.ink.width=text
      }
      return fillText.call(this,text,x,y,...args)
    }
    proto.fillRect=function(x,y,w,h){
      if(this.canvas.id==='map'&&x===14&&w===211)window.ink.scale=[y,y+h]
      return fillRect.call(this,x,y,w,h)
    }
    proto.arc=function(x,y,r,...args){
      if(this.canvas.id==='map')this.spoke=!x&&!y&&r>=15&&r<=26?r+3:null
      if(this.canvas.id==='map'&&!x&&!y&&!window.ink.north&&r>20)
        window.ink.bottom=Math.max(window.ink.bottom||0,this.getTransform().transformPoint({x,y:r}).y)
      return arc.call(this,x,y,r,...args)
    }
  })
  async function margins(stage){
    const sample=await p.evaluate(()=>{
      const {grid,columns,north,bottom,scale,width}=window.ink
      const canvas=document.querySelector('#map'),map=canvas.getBoundingClientRect()
      const drawer=document.querySelector('#weaponDrawer')
      const gap=drawer.hidden?null:drawer.getBoundingClientRect().top-map.top-bottom*map.height/canvas.height
      const near=grid.filter(({y})=>y+5>=scale[0]-4&&y-13<=scale[1]+4)
      const task=document.querySelector('#patrolTaskNow').getBoundingClientRect()
      const clipped=columns.filter(({x,text})=>map.left+x+text.length*4>task.left&&map.left+x-text.length*4<task.right)
      return {north,bottom,width,scale,gap,near,clipped,labels:grid.length,columns:columns.length}
    })
    run.ink??={}
    run.ink[stage]=sample
    assert.ok(sample.north&&sample.bottom&&sample.width&&sample.labels,stage)
    if(!baseline){
      assert.ok(sample.north>=24,stage)
      if(sample.gap!==null)assert.ok(sample.gap>=6,JSON.stringify(sample))
      assert.deepEqual(sample.near,[],stage)
      assert.ok(sample.columns>0)
      assert.deepEqual(sample.clipped,[],stage)
    }
  }
  async function clearance(stage){
    await p.clock.fastForward(100)
    const view=await p.evaluate(()=>{
      const helm=document.querySelector('#helm').getBoundingClientRect()
      const top=Math.min(helm.top,document.querySelector('.helmIdentity').getBoundingClientRect().top)
      const marks=Object.entries(window.marks).map(([key,[x,y]])=>({
        key,x,y,gap:top-y-(key==='impact'?36:24),hit:document.elementFromPoint(x,y)?.id
      }))
      return {top,marks,open:!document.querySelector('#weaponDrawer').hidden}
    })
    await margins(stage)
    console.log(stage,view)
    run[stage]=view
    if(!baseline)for(const m of view.marks){
      assert.ok(m.gap>0,stage)
      assert.equal(m.hit,'map')
    }
    return view
  }
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=async selector=>{
    const el=p.locator(selector+':visible')
    assert.ok(await el.isEnabled(),selector)
    if(width===1920)return el.press('Enter')
    const {x,y,width:w,height:h}=await el.boundingBox()
    assert.ok(await el.evaluate(n=>{
      const r=n.getBoundingClientRect()
      return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),selector)
    await p.mouse.click(x+w/2,y+h/2)
  }
  const pause='[data-act=pause]'
  async function advance(seconds){
    for(let i=0;i<seconds;i++){
      if(await p.isVisible(pause+'.active'))await use(pause)
      await p.clock.fastForward(1000)
    }
    if(!await p.isVisible(pause+'.active'))await use(pause)
  }
  async function sample(name){
    await p.clock.fastForward(100)
    const data=run[name]=await p.evaluate(()=>{
      const read=sel=>document.querySelector(sel).innerText
      return {time:read('#clock'),task:read('#patrolTaskNow'),helm:read('.helmIdentity'),
        target:read('#weaponTarget'),note:read('#tubeNote'),stock:read('#tubeStatus')}
    })
    console.log(width,name,data)
    await p.screenshot({path:prefix+name+'.jpg',quality:90})
    assert.match(data.helm,/Sable · Manual/i)
    assert.match(data.task,/Sink Petrel/i)
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    await use('#ownWeapons')
    await use('#contactToggle')
    await use('[data-unit=C05]')
    await sample('selected')
    const pick=await clearance('pick')
    assert.ok(pick.marks.some(m=>m.key==='selection'))
    assert.match(run.selected.target,/Kelda · Secondary target/i)
    for(const round of [1,2]){
      await use('[data-act=prepareSingle]')
      await advance(4)
      if(round===1)await sample('ready')
      await use('[data-act=fire]')
      await advance(36)
      await sample(round===1?'damaged':'sunk')
      const open=await clearance('open'+round)
      assert.ok(open.open&&open.marks.some(m=>m.key==='impact'))
      await use('#ownWeapons')
      const closed=await clearance('closed'+round)
      assert.ok(!closed.open)
      assert.equal(run.ink['open'+round].bottom,run.ink['closed'+round].bottom)
      if(round===1)await p.screenshot({path:prefix+'closed.jpg',quality:90})
      assert.deepEqual(closed.marks,open.marks)
      await use('#ownWeapons')
    }
    assert.equal(run.sunk.time,'01:32')
    assert.match(run.damaged.task,/Depth charges in 00:54/i)
    assert.doesNotMatch(run.sunk.task,/Counterstrike|Depth charges/i)
    if(await p.isVisible('#deskClose'))await use('#deskClose')
    if(await p.isVisible('#weaponDrawer'))await use('#ownWeapons')
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer')
    const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
    const state=loadCaptain({getItem:()=>saved}).replay.state
    assert.equal(state.battle.secured,undefined)
    assert.equal(state.battle.ammo,4)
    assert.deepEqual(warReport(state).sunk,['C05'])
    await writeFile(prefix+'sunk.json',saved+'\n')
    await p.reload()
    await use('#continueCareer')
    await sample('restored')
    assert.deepEqual(run.restored.task,run.sunk.task)
    const map=p.locator('#map')
    const point=()=>p.evaluate(()=>window.marks.impact)
    const initial=await point()
    assert.ok(initial)
    await map.press('ArrowLeft')
    const pan=await point()
    assert.ok(Math.abs(pan[0]-initial[0]-80)<.5)
    await map.press('Shift+Equal')
    const zoom=await point()
    assert.ok(zoom[0]<pan[0])
    await use('#ownWeapons')
    await p.clock.fastForward(100)
    assert.deepEqual(await point(),zoom)
    await margins('zoom')
    await p.screenshot({path:prefix+'zoom.jpg',quality:90})
    run.navigation={initial,pan,zoom}
    return saved
  }catch(e){
    await p.screenshot({path:prefix+'failure.jpg'})
    throw e
  }finally{await p.close()}
}
try{
  assert.equal(await play(1440,900,120),await play(1920,1080,100))
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
