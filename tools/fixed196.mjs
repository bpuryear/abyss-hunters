// Run FOLLOW=1 node tools/fixed196.mjs first, then node tools/fixed196.mjs.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {Matrix4,Vector3} from 'three'

const fixed=process.env.FOLLOW!=='1'
const name=fixed?'fixed':'follow'
const body=await readFile(process.env.BUILD||(fixed?'dist/Abyss.html':'../Abyss-0.195.0.html'))
const out=process.env.OUT||'docs/evidence/core196'
const viewport={width:1152,height:720}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),viewport,seed:1987,
  method:'1x game clock, Playwright synthetic seconds, Norway, Sable broadside at 9 kn. Camera distance from local origin and vertical FOV read from WebGL uniforms. Helm and clearance are whole-tick UI values. Exterior pose interpolates one tick behind. No FPS claim.',
  name,frames:[],bounds:[],errors:[]}
async function trial(){
  const p=await browser.newPage({viewport})
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  // Read the active scene camera without overriding the game's matrices.
  await p.addInitScript(()=>{
    const proto=WebGL2RenderingContext.prototype,keys=new WeakMap()
    const get=proto.getUniformLocation,vec=proto.uniform3f,mat=proto.uniformMatrix4fv
    window.lens={}
    window.matrices={}
    proto.getUniformLocation=function(program,key){
      const loc=get.call(this,program,key)
      if(loc)keys.set(loc,key)
      return loc
    }
    proto.uniform3f=function(loc,x,y,z){
      if(this.canvas.id==='sea'&&keys.get(loc)==='cameraPosition')lens.distanceM=+Math.hypot(x,y,z).toFixed(3)
      return vec.apply(this,arguments)
    }
    proto.uniformMatrix4fv=function(loc,transpose,data){
      if(this.canvas.id==='sea'){
        if(keys.get(loc)==='viewMatrix')matrices.view=Array.from(data)
        if(keys.get(loc)==='projectionMatrix'&&data[11]===-1){
          matrices.projection=Array.from(data)
          lens.fov=+((360/Math.PI)*Math.atan(1/data[5])).toFixed(3)
        }
      }
      return mat.apply(this,arguments)
    }
  })
  const now=new Date('2026-01-01T00:00:00Z')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=ms=>p.clock.fastForward(ms)
  async function click(selector){
    const r=await p.locator(selector+':visible').boundingBox()
    assert.ok(r,selector)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await p.mouse.move(2,2)
    await tick(120)
  }
  await click('[data-act=ocean]')
  await p.waitForSelector('#sea:visible')
  await p.keyboard.press('Space')
  await tick(150)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  async function bounds(second){
    const {projection,view}=await p.evaluate(()=>window.matrices)
    const m=new Matrix4().fromArray(projection).multiply(new Matrix4().fromArray(view))
    // Conservative box around the 85 m hull, fins and masts at 38 m depth.
    const xs=[],ys=[]
    for(const x of [-7,7])for(const y of [-7,15])for(const z of [-43,43]){
      const pos=new Vector3(x,y,z).applyMatrix4(m)
      assert.ok(Math.abs(pos.z)<1)
      xs.push((1+pos.x)*viewport.width/2)
      ys.push((1-pos.y)*viewport.height/2)
    }
    const left=Math.floor(Math.min(...xs)),right=Math.ceil(Math.max(...xs))
    const top=Math.floor(Math.min(...ys)),bottom=Math.ceil(Math.max(...ys))
    report.bounds.push({second,left,right,top,bottom})
    assert.ok(left>0&&right<viewport.width&&top>0&&bottom<viewport.height,JSON.stringify(report.bounds.at(-1)))
  }
  async function capture(label,sec,pinned=fixed){
    const frame=await p.evaluate(()=>{
      const q=id=>document.querySelector(id),text=id=>q(id)?.textContent.trim()
      return {time:text('#clock'),rate:text('[data-act=rate]'),paused:!!q('[data-act=pause].active'),exterior:!!q('#game.exterior'),
        orders:['heading','speed','depth'].map(k=>+q('#'+k).value),actual:['heading','speed','depth'].map(k=>text('#'+k+'Val')),
        underKeel:text('#helmColumn span'),track:text('#groundTrack'),mode:text('#helmMode'),
        pinned:q('[data-act=pinCamera]')?.getAttribute('aria-pressed')==='true',angle:text('#viewRibbon b'),...window.lens}
    })
    const file=name+'-'+label+'.jpg'
    const data=await p.screenshot({path:out+'/'+file,quality:65})
    report.frames.push({file,bytes:data.length,...frame})
    console.log(file,frame.time,frame.actual,frame.underKeel,frame.angle,frame.distanceM,frame.fov)
    assert.ok(frame.exterior)
    assert.equal(frame.pinned,pinned)
    assert.equal(frame.rate,'1×')
    assert.equal(frame.time.slice(0,5),'00:'+String(sec).padStart(2,'0'))
    assert.equal(parseInt(frame.actual[0]),Math.min(72,36+2*sec))
    assert.equal(parseInt(frame.actual[1]),9)
    assert.equal(parseInt(frame.actual[2]),38)
    assert.match(frame.underKeel,/Under keel/)
    assert.equal(frame.fov,46)
    assert.match(frame.angle,/^[0-9]{3}°$/)
    return frame
  }
  await p.mouse.move(576,305)
  await p.mouse.down()
  await p.mouse.move(678,301,{steps:4})
  await p.mouse.up()
  await p.mouse.wheel(0,430)
  await tick(250)
  await tick(1500)
  await p.mouse.move(2,2)
  const pin='[data-act=pinCamera]'
  await p.locator('#heading').press('PageUp')
  await p.locator('#heading').blur()
  if(fixed)await click(pin)
  else await tick(120)
  const start=await capture('00',0)
  assert.ok(start.paused)
  assert.deepEqual(start.orders,[72,9,38])
  assert.ok(start.distanceM>157&&start.distanceM<172)
  await bounds(0)
  await p.keyboard.press('Space')
  for(let i=1;i<=10;i++){
    await tick(1000)
    await bounds(i)
    if(i%5)continue
    const frame=await capture(String(i).padStart(2,'0'),i)
    assert.ok(!frame.paused)
    assert.deepEqual(frame.orders,start.orders)
    if(fixed)assert.equal(frame.angle,start.angle)
    else assert.notEqual(frame.angle,start.angle)
  }
  if(fixed){
    await p.keyboard.press('Space')
    await click(pin)
    await tick(1000)
    const released=await capture('released',10,false)
    assert.ok(released.paused)
    assert.deepEqual(released.orders,start.orders)
    assert.notEqual(released.angle,start.angle)
    const prior=JSON.parse(await readFile(out+'/follow.json','utf8'))
    assert.ok(prior.passed)
    for(const [i,f] of prior.frames.entries()){
      for(const key of ['orders','actual','time','rate','underKeel','track','mode','fov'])
        assert.deepEqual(report.frames[i][key],f[key],key)
    }
    assert.equal(start.angle,prior.frames[0].angle)
    assert.ok(Math.abs(start.distanceM-prior.frames[0].distanceM)<.03)
    assert.equal(released.angle,prior.frames.at(-1).angle)
  }
  await p.close()
}
try{
  await trial()
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/'+name+'.json',JSON.stringify(report,null,2)+'\n')
}
