// BUILD=dist/Abyss.html OUT=results/captain-chart node tools/captain-chart.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/captain-chart',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {runs}=JSON.parse(await readFile(new URL('../docs/evidence/captain-credit/report.json',import.meta.url)))
const baseline=process.argv.includes('--baseline')
const viewport={width:1440,height:900},url='http://localhost/play'
const decode=raw=>loadCaptain({getItem:k=>k===captainKey?raw:null})
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],passed:false}
async function play(source,mission){
  const {raw}=runs.find(r=>r.id===source)
  const east=mission==='onward',free=mission==='explore'
  const id=source+'-'+mission,run={source,mission}
  report.runs.push(run)
  const p=await browser.newPage({viewport,offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(id+' '+e.message))
  p.setDefaultTimeout(15000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  // Observe visible chart captions at DPR 1 without consulting live simulation state.
  await p.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype,{fillText,setTransform}=proto
    window.chartInk={}
    proto.setTransform=function(...args){
      if(this.canvas.id==='map')window.chartInk={}
      return setTransform.apply(this,args)
    }
    const {moveTo,lineTo,stroke}=proto
    let from,to
    proto.moveTo=function(x,y){
      if(this.canvas.id==='map')from=this.getTransform().transformPoint({x,y})
      return moveTo.call(this,x,y)
    }
    proto.lineTo=function(x,y){
      if(this.canvas.id==='map')to=this.getTransform().transformPoint({x,y})
      return lineTo.call(this,x,y)
    }
    proto.stroke=function(...args){
      if(this.canvas.id==='map'&&this.strokeStyle==='#ffce77'&&this.getLineDash().join(',')==='7,5'&&from&&to)
        window.chartInk.route=[from.x,from.y,to.x,to.y]
      return stroke.apply(this,args)
    }
    proto.fillText=function(text,x,y,...args){
      if(this.canvas.id==='map'&&/^(WEST EXIT|EAST EXIT|SABLE|LARK|WEST PIER)\b/.test(text)){
        const m=this.measureText(text),t=this.getTransform()
        const pt=t.transformPoint({x:x+(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2,
          y:y+(m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)/2})
        window.chartInk[text.split(' · ')[0]]={text,x:Math.round(pt.x),y:Math.round(pt.y),color:this.fillStyle}
      }
      return fillText.call(this,text,x,y,...args)
    }
  })
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const enter=s=>p.locator(s+':visible').press('Enter')
  const shot=stage=>p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:92})
  const helm=()=>p.evaluate(()=>['heading','speed','depth'].map(k=>+document.getElementById(k).value))
  async function chart(stage){
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.fastForward(100)
    await shot(stage)
    assert.equal(await p.innerText('#clock'),'00:00')
    assert.ok(await p.isVisible('[data-act=pause].active'))
    const ink=await p.evaluate(()=>window.chartInk)
    const selected=stage==='chart'&&east?'EAST EXIT':'WEST EXIT'
    const target=ink[selected],pending=!baseline&&!free
    assert.equal(target.color,pending?'#f3ebd3':'#ffce77')
    assert.equal(target.text,selected+(pending?' · RETURN':''))
    assert.equal(ink[selected==='EAST EXIT'?'WEST EXIT':'EAST EXIT'].color,'#a6efca')
    if(free){
      assert.ok(!ink['WEST PIER'])
      assert.equal(ink.LARK?.text,source==='B'?'LARK':undefined)
    }else{
      const name=east?'LARK':'WEST PIER'
      assert.equal(ink[name].text,name+(pending?' · PICKUP':'')+(east?' · 06:15 UTC':' · 06:20 UTC'))
      assert.equal(ink[name].color,pending?'#ffce77':'#a6efca')
    }
    if(!baseline){
      const [x,y,a,b]=ink.route
      const [u,v]=run.schematic.route
      assert.ok(b<y&&Math.abs((a-x)/(y-b)-(u-270)/(223-v))<0.005,JSON.stringify(ink.route))
    }
    return run[stage]={task:await p.innerText('#patrolTaskNow'),helm:await helm(),ink}
  }
  async function compare(stage){
    await p.keyboard.press('q')
    const review=p.locator('#passageReview:visible')
    await review.waitFor()
    run[stage]=await review.innerText()
    await shot(stage)
    assert.match(run[stage],/East/)
    assert.match(run[stage],/West/)
    return review.locator('[data-act=confirmPassage]').innerText()
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('#continueCareer')
    await enter('#reviewOrders')
    await enter('[data-patrol='+mission+']')
    run.preview=await p.innerText('#patrolBoard')
    run.schematic=await p.locator('.departureChart').evaluate(svg=>({
      paths:[...svg.querySelectorAll('path[stroke="#ffce77"][stroke-dasharray]')].map(n=>n.getAttribute('d')),
      label:svg.getAttribute('aria-label'),labels:[...svg.querySelectorAll('text')].map(n=>n.textContent)
    }))
    await shot('preview')
    if(!baseline){
      const {paths,label,labels}=run.schematic
      assert.ok(label.includes((east?'East':'West')+' exit selected'))
      run.schematic.route=free?[207,65.1]:[east?280.5:249,170.5]
      assert.deepEqual(paths,['M270 223L'+run.schematic.route.join(' ')])
      if(free){
        assert.ok(!labels.some(t=>/Pickup|West Pier/.test(t)))
        assert.equal(labels.includes('Lark'),source==='B')
      }else assert.ok(labels.includes((east?'Lark':'West Pier')+' · Pickup'))
    }
    assert.equal(await slot(),raw)
    await enter('#sailPatrol')
    const original=await chart('chart')
    console.log(id,original.helm,original.ink.route)
    const launch=await slot()
    assert.equal(decode(launch).career.mission,mission)
    const alternative=await compare('compare')
    assert.equal(alternative,east?'Select West exit':'Select East exit')
    assert.ok(run.compare.includes(east?'Keep East exit':'Keep West exit'))
    await p.keyboard.press('Escape')
    assert.deepEqual(await helm(),original.helm)
    assert.equal(await slot(),launch)
    if(mission!=='onward')return
    assert.equal(await compare('reopened'),alternative)
    await enter('[data-act=confirmPassage]')
    assert.deepEqual((await chart('switched')).helm,original.helm)
    await p.keyboard.press('Escape')
    await enter('[data-act=saveCaptain]')
    const saved=await slot(),{replay}=decode(saved)
    run.inputs=replay.inputs
    run.exit=replay.state.goal.name
    assert.equal(run.exit,'West exit')
    assert.deepEqual(run.inputs,[[0,'ocean207-2',0,'manual'],[0,'selectExit',null]])
    await p.reload()
    await p.clock.fastForward(100)
    await enter('#continueCareer')
    assert.deepEqual(await chart('restored'),run.switched)
    assert.equal(await compare('restoredCompare'),'Select East exit')
    assert.equal(await slot(),saved)
  }catch(e){
    await shot('failure')
    throw e
  }finally{await p.close()}
}
try{
  for(const [source,mission] of [['A','replacement'],['B','onward'],['A','explore'],['B','explore']])
    await play(source,mission)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
