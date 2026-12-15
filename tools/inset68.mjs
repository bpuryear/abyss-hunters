// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'/tmp/inset68')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=1280,height=720
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=()=>p.clock.fastForward(150)
  const act=name=>p.locator('[data-act="'+name+'"]:visible').last()
  async function click(el){
    const r=await el.boundingBox()
    assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,'Control clipped: '+el)
    assert.ok(await el.evaluate(e=>{
      const r=e.getBoundingClientRect()
      return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),'Control obscured: '+el)
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await tick()
  }
  const paused=()=>p.isVisible('[data-act=pause].active')
  const key=async k=>{await p.keyboard.press(k);await tick()}
  const member=id=>p.locator('#convoySheet [data-inspect='+id+']')
  let target='00:00',orders
  await p.evaluate(()=>{
    const map=document.querySelector('#map'),ctx=map.getContext('2d')
    const reset=ctx.setTransform.bind(ctx)
    ctx.setTransform=(...args)=>{window.convoyPoint=null;return reset(...args)}
    const fill=ctx.fillText.bind(ctx)
    ctx.fillText=(text,x,y,...args)=>{
      if(/^CONVOY\s*·\s*3$/i.test(text)){
        const r=map.getBoundingClientRect(),m=ctx.measureText(text)
        const point=new DOMPoint(x+(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2,
          y+(m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)/2).matrixTransform(ctx.getTransform())
        window.convoyPoint={x:r.x+point.x*r.width/map.width,y:r.y+point.y*r.height/map.height}
      }
      return fill(text,x,y,...args)
    }
  })
  async function shot(name,subject,selected){
    await p.mouse.move(1,1)
    await tick()
    const info=await p.evaluate(()=>{
      const sheet=document.querySelector('#panel[open] #convoySheet')
      return {clock:document.querySelector('#clock').innerText,watch:document.querySelector('#watch').innerText,
        camera:sheet?.querySelector('#cameraName').innerText,selected:sheet?.querySelector('[data-inspect][aria-pressed=true]')?.dataset.inspect,
        helm:['heading','speed','depth'].map(id=>document.getElementById(id).value),point:window.convoyPoint}
    })
    summary.steps.push({name,...info})
    console.log(name,info.watch,info.camera,info.selected,info.point)
    await p.screenshot({path:resolve(out,'inset-'+name+'.png')})
    assert.equal(info.clock.slice(0,5),target)
    assert.ok(await paused()&&await p.isVisible('#sea'))
    orders??=info.helm;assert.deepEqual(info.helm,orders)
    assert.equal(info.selected,selected)
    assert.equal(await p.isVisible('#panel'),!!selected)
    assert.match(info.watch,new RegExp('watching '+subject,'i'))
    if(selected)assert.match(info.camera,new RegExp(subject,'i'))
    assert.equal(await act('frameCivilian').count(),0)
    return info
  }
  await click(act('ocean'))
  await key('Space')
  await p.waitForSelector('#sea:visible')
  const {point}=await shot('start','Sable')
  assert.ok(point&&await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='map',point),'No hittable CONVOY inset label')
  await p.mouse.click(point.x,point.y)
  await shot('inspect','Sable','G1')
  await click(member('G2'))
  await shot('select','Sable','G2')
  await key('Escape')
  await shot('cancel','Sable')
  await key('i')
  await shot('keyboard','Sable','G1')
  await click(member('G2'))
  assert.match(await act('followCivilian').innerText(),/Bergen/i)
  await click(act('followCivilian'))
  await shot('follow','Bergen')
  await key('i')
  await shot('reopen','Bergen','G2')
  await click(member('G3'))
  await key('Escape')
  await shot('restored','Bergen')
  await key('i')
  await click(member('G3'))
  await click(act('followCivilian'))
  await shot('puffin','Puffin')
  const clock=async()=> (await p.innerText('#clock')).slice(0,5)
  summary.coverage=[]
  for(target of ['02:12','05:33']){
    orders=null
    for(let i=0;i<10&&await clock()<target;i++){
      const before=await clock()
      await click(act('nextEvent'))
      for(let n=0;n<32&&!await paused();n++)await p.clock.fastForward(1000)
      assert.ok(await paused()&&await clock()>before,'Next event stalled')
    }
    assert.equal(await clock(),target)
    const alert=await p.innerText('#hint')
    assert.match(alert,/Bergen/i)
    for(const large of [false,true]){
      if(large)await click(act('wide'))
      assert.equal(await act('wide').getAttribute('aria-pressed'),String(large))
      const name=target.replace(':','')+(large?'-large':'-small')
      const {point}=await shot(name,'Puffin')
      const coverage={name,point,verified:false}
      summary.coverage.push(coverage)
      assert.ok(point,'Missing grouped label at '+name)
      assert.ok(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='map',point),'Label covered at '+name)
      await p.mouse.click(point.x,point.y)
      await shot(name+'-report','Puffin','G2')
      assert.match(await p.innerText('#memberReport'),/Bergen/i)
      assert.ok((await p.innerText('#memberHistory')).includes(target))
      await key('Escape')
      await shot(name+'-back','Puffin')
      assert.equal(await p.innerText('#hint'),alert)
      coverage.verified=true
    }
    await click(act('wide'))
  }
  assert.deepEqual(summary.errors,[])
}finally{
  await b.close()
  await writeFile(resolve(out,'inset.json'),JSON.stringify(summary,null,2)+'\n')
}
