// BUILD=/tmp/inset-old.html OUT=/tmp/inset-before node tools/inset-exit.mjs --baseline
// OUT=results/inset-exit node tools/inset-exit.mjs
import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/inset-exit'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
const baseline=process.argv.includes('--baseline')
const cases=[
  ['quiet','00:00',9,'[99,7,0,[[0,"ocean204-2",0,"manual"]],847703655]'],
  ['busy','21:59',0,'[99,7,1319,[[0,"ocean204-2",0,"manual"],[0,"speed",0],[1319,"survey","Visual"]],748680654]']
]

// Observe only the rendered inset. Canvas coordinates include the convoy
// translation and scale. The 1x browser viewport has no extra device scaling.
function observeInset(){
  const proto=CanvasRenderingContext2D.prototype
  let frame
  function tap(method,inspect){
    const original=proto[method]
    proto[method]=function(...args){
      const result=original.apply(this,args)
      if(this.canvas.id==='map')inspect.apply(this,args)
      return result
    }
  }
  tap('setTransform',function(){
    const {width,height}=this.canvas
    frame=window.insetFrame={width,height,markers:[],captions:[]}
  })
  tap('arc',function(x,y,r,start,end){
    if(!frame||end-start<2*Math.PI||![3,4,7,13,15].includes(r))return
    const t=this.getTransform(),center=t.transformPoint({x,y})
    const scale=Math.hypot(t.a,t.b)
    // The inset draws individual contacts before Sable and split
    // convoy members after Sable (drawConvoy in chart.js).
    const kind=r===3&&frame.markers.some(m=>m.kind==='own')?'member':
      ({3:'vessel',4:'member',7:'selection',13:'convoy',15:'own'})[r]
    if(r===13&&Math.abs(scale-.7)>.001)return
    const radius=(r+this.lineWidth/2)*scale
    if(center.x+radius<0||center.x-radius>frame.width||center.y+radius<0||center.y-radius>frame.height)return
    frame.markers.push({kind,x:center.x,y:center.y,radius})
  })
  tap('strokeText',function(text,x,y){
    if(!frame||!/^East exit\b/i.test(text))return
    const m=this.measureText(text),pad=this.lineWidth/2
    const t=this.getTransform()
    const a=t.transformPoint({x:x-m.actualBoundingBoxLeft-pad,y:y-m.actualBoundingBoxAscent-pad})
    const b=t.transformPoint({x:x+m.actualBoundingBoxRight+pad,y:y+m.actualBoundingBoxDescent+pad})
    frame.captions.push({text,font:this.font,left:a.x,top:a.y,right:b.x,bottom:b.y})
  })
}

await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const width of [1280,1152])for(const [name,clock,speed,journal] of cases){
    const viewport={width,height:720},id=name+'-'+width
    const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:journal}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.addInitScript(observeInset)
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const helm=()=>p.evaluate(()=>{
      const q=sel=>document.querySelector(sel)
      return {clock:q('#clock').innerText,rate:q('[data-rate].active').innerText,
        paused:!!q('[data-act=pause].active'),orders:['heading','speed','depth'].map(id=>q('#'+id).value)}
    })
    await p.goto(url)
    await p.click('[data-act=continueBattle]')
    await p.waitForSelector('[data-act=pause].active')
    const edge=await p.isVisible('#stationsToggle')
    if(edge)await p.click('[data-helm-edit=speed]')
    await p.locator('#speed').press('ArrowRight')
    const start=await helm()
    assert.ok(start.paused&&start.clock.startsWith(clock))
    assert.equal(start.orders[1],String(speed+1))
    await p.reload()
    if(await p.isVisible('#chooseSave'))await p.click('#chooseSave')
    await p.click('[data-act=resumeTab]')
    await p.waitForSelector('#map:visible')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    assert.deepEqual(await helm(),start)
    await p.mouse.move(1,1)
    await p.keyboard.press('v')
    await p.waitForSelector('#game.exterior #sea:visible')
    if(edge){
      await p.click('#stationsToggle')
      await p.getByRole('button',{name:'Camera',exact:true}).click()
      await p.click('#deskBody [data-act=inset]')
      await p.click('#deskClose')
    }
    const map=p.locator('#map:visible')
    await map.waitFor()
    await p.screenshot({path:out+'/'+id+'.jpg',quality:88})
    await map.screenshot({path:out+'/'+id+'-map.png'})
    const frame=await p.evaluate(()=>window.insetFrame)
    const run={id,viewport,start,...frame}
    report.runs.push(run)
    assert.ok(frame.captions.length<=1,id)
    if(!frame.captions.length)report.losses.push({id,kind:'missing caption'})
    const box=frame.captions[0]
    if(box)assert.ok(box.left>=0&&box.right<=frame.width&&box.top>=0&&box.bottom<=frame.height)
    assert.ok(frame.markers.some(m=>m.kind==='own'))
    assert.ok(frame.markers.some(m=>m.kind==='vessel'))
    if(name==='busy')assert.equal(frame.markers.filter(m=>m.kind==='member').length,3)
    else assert.ok(frame.markers.some(m=>m.kind==='convoy'))
    if(box)for(const marker of frame.markers){
      const {x,y,radius,kind}=marker
      // Nearest point of the outlined text rectangle to the drawn circle.
      marker.clearance=Math.hypot(Math.max(box.left-x,0,x-box.right),Math.max(box.top-y,0,y-box.bottom))-radius
      if(marker.clearance<0)report.losses.push({id,kind,x,y,clearance:marker.clearance})
    }
    console.log(id,box,frame.markers.length,report.losses.filter(loss=>loss.id===id))
    assert.deepEqual(await helm(),start)
    await p.keyboard.press('v')
    await p.waitForSelector('#game:not(.exterior) #map:visible')
    assert.deepEqual(await helm(),start)
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),journal)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
