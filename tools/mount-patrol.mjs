// BUILD=dist/Abyss.html OUT=results/mounts node tools/mount-patrol.mjs [model ...]
// CONDITION=1 also checks a reversible, renderer-only condition override at fixed time.
// REEL=1 streams a four-second flyby per selected model to FFmpeg.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {navalRegister} from '../naval-register.js'
import sites from '../models/anchors.json' with {type:'json'}

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'results/mounts',url='http://localhost/play'
const units=navalRegister.filter(v=>v.year===1987&&sites[v.model]?.mount)
const names=process.argv.slice(2)
assert.ok(names.every(id=>units.some(v=>v.model===id)))
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const viewport=process.env.WIDE?{width:1440,height:900}:{width:960,height:600}
const p=await browser.newPage({offline:true,viewport})
p.setDefaultTimeout(90000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
await p.addInitScript(()=>{
  const events=window.__THREE_DEVTOOLS__=new EventTarget()
  events.addEventListener('observe',({detail:r})=>{
    if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
    const draw=r.renderBufferDirect
    r.renderBufferDirect=function(camera,scene,g,m,obj){
      const result=draw.apply(this,arguments)
      if(obj.parent?.name==='Deck lighting'&&obj.isSkinnedMesh&&obj.parent.parent.parent.userData.naval){
        window.fitting={camera,obj,r,scene}
      }
      return result
    }
  })
})
const report={viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),frames:[],errors}
const click=s=>p.locator(s+':visible').press('Enter')
const key=k=>p.keyboard.press(k)
const tick=t=>p.clock.fastForward(t)
const option=async id=>{
  await p.selectOption('#orbit',id)
  await tick(1500)
  assert.equal(await p.inputValue('#orbit'),id)
}
try{
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+now+30000))
  for(const {model:id,name,length} of units){
    if(names.length&&!names.includes(id))continue
    await click('#newPatrol')
    await click('[data-act=planner]')
    await click('[data-mission=drill]')
    await p.selectOption('#transitHull','transit-'+id)
    await click('#advancedPlan')
    await p.fill('#encounterNumber','5')
    await click('#advancedPlan')
    await click('[data-act=launchPlan]')
    await p.waitForSelector('#game.patrolShell')
    await tick(100)
    await key('Space')
    await p.waitForSelector('[data-act=pause].active')
    const clock=await p.textContent('#clock')
    if(!await p.isVisible('#game.exterior #sea'))await key('v')
    await click('#stationsToggle')
    await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
    const row=p.locator('#unitList [data-unit]').filter({hasText:/Transit/i})
    assert.ok((await row.innerText()).includes(name),id)
    await row.press('Enter')
    if(await p.isVisible('#patrolDesk'))await key('Escape')
    await tick(1200)
    assert.ok((await p.innerText('#watch')).includes('Length '+length+' m'))
    await key('p')
    await p.waitForSelector('#photoTools #orbit')
    assert.equal(await p.locator('#mountAngle').evaluate(o=>o.hidden),false)
    await p.evaluate(()=>{window.fitting=null})
    await option('mount')
    const frame=await p.evaluate(()=>{
      const {obj,camera}=window.fitting
      const {position,skinIndex}=obj.geometry.attributes
      const root=obj.parent.parent.parent
      const rect=document.querySelector('#sea').getBoundingClientRect()
      const bar=document.querySelector('#photoTools').getBoundingClientRect()
      const point=obj.position.clone()
      let margin=Infinity
      for(let i=0;i<position.count;i++){
        if(!skinIndex.getX(i))continue
        obj.getVertexPosition(i,point).applyMatrix4(obj.matrixWorld).project(camera)
        const x=(1+point.x)*rect.width/2,y=(1-point.y)*rect.height/2
        margin=Math.min(margin,x,rect.width-x,y,bar.top-rect.top-y)
      }
      const box=root.children[0].geometry.boundingBox
      return {margin,triangles:obj.geometry.index.count/3,length:box.max.z-box.min.z,
        hierarchy:obj.getObjectByName('crest')?.parent.name==='pod'}
    })
    await p.screenshot({path:out+'/'+id+'.jpg',quality:90})
    if(process.env.TRACK_CHECK||process.env.REEL){
      // Sample the real patrol rig at a frozen game time. Inject a moving
      // art point without adding contacts to the simulation.
      const before=await p.textContent('#clock')
      frame.pass=[]
      const renderPass=u=>p.evaluate(u=>{
        const {obj,r,camera,scene}=window.fitting
        const root=obj.parent.parent.parent
        const base=obj.getObjectByName('plinth').position
        const track=base.clone()
        track.x+=base.x<0?-64:64
        track.z+=-27+35*u
        track.y+=5+13*(1-u*u)
        root.userData.animate(0,{track})
        r.render(scene,camera)
        return {u,turn:obj.getObjectByName('pod').rotation.y,lift:obj.getObjectByName('crest').rotation.x,
          image:r.domElement.toDataURL('image/jpeg',.91)}
      },u)
      if(process.env.REEL){
        const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','12',
          '-vcodec','mjpeg','-i','pipe:0','-an','-vf','scale=960:600,crop=544:496',
          '-c:v','libwebp_anim','-q:v','80','-loop','0',out+'/'+id+'.webp'],{stdio:['pipe','ignore','inherit']})
        const closed=once(encoder,'close')
        try{
          for(let i=0;i<48;i++){
            const {image}=await renderPass(-Math.cos(i*Math.PI/24))
            if(!encoder.stdin.write(Buffer.from(image.split(',')[1],'base64')))await once(encoder.stdin,'drain')
          }
        }finally{
          encoder.stdin.end()
          assert.equal((await closed)[0],0)
        }
      }
      for(const u of [-1,0,1]){
        const {image,...sample}=await renderPass(u)
        frame.pass.push(sample)
        await writeFile(out+'/'+id+'-pass'+u+'.jpg',Buffer.from(image.split(',')[1],'base64'))
      }
      const [a,b,c]=frame.pass
      assert.ok((a.turn-b.turn)*(b.turn-c.turn)>0&&b.lift>Math.max(a.lift,c.lift),id)
      assert.equal(await p.textContent('#clock'),before)
      await p.evaluate(()=>{
        const {obj,r,scene,camera}=window.fitting
        obj.parent.parent.parent.userData.animate(0)
        r.render(scene,camera)
      })
    }
    if(process.env.CONDITION){
      // Only the captured model is changed. Leave the simulation and save alone.
      frame.samples=[]
      const before=await p.innerText('#game')
      const photoClock=await p.textContent('#clock')
      let view
      for (const [state,loss] of [['full',0],['dim',1],['off',2],['restored',0]]){
        const result=await p.evaluate(loss=>{
          const {obj,camera,r,scene}=window.fitting
          const root=obj.parent.parent.parent
          root.userData.setDamage(loss)
          root.userData.animate(0)
          r.render(scene,camera)
          return {view:[...camera.matrixWorld.elements,...camera.projectionMatrix.elements],imageJpg:r.domElement.toDataURL('image/jpeg',.89),image:r.domElement.toDataURL('image/png')}
        },loss)
        const bytes=Buffer.from(result.image.split(',')[1],'base64')
        const hash=createHash('sha256').update(bytes).digest('hex')
        await writeFile(out+'/'+id+'-'+state+'.jpg',Buffer.from(result.imageJpg.split(',')[1],'base64'))
        if(view)assert.deepEqual(view,result.view)
        else view=result.view
        assert.equal(await p.innerText('#game'),before)
        assert.equal(await p.textContent('#clock'),photoClock)
        frame.samples.push({state,hash})
      }
      const hashes=frame.samples.map(x=>x.hash)
      assert.equal(hashes[0],hashes[3])
      assert.equal(new Set(hashes).size,3)
    }
    assert.ok(frame.margin>=12&&frame.hierarchy&&Math.abs(frame.length-length)<3,id+JSON.stringify(frame))
    await key('Escape')
    await p.waitForSelector('#game.exterior:not(.photo) #sea')
    await key('Home')
    await key('p')
    await p.waitForSelector('#photoTools #orbit')
    assert.equal(await p.textContent('#subject'),'Sable')
    assert.equal(await p.locator('#mountAngle').evaluate(o=>o.hidden),true)
    await key('Escape')
    await key('v')
    await p.waitForSelector('#map:visible')
    assert.equal(await p.textContent('#clock'),clock)
    await key('Escape')
    for(const text of ['Leave','Leave without saving'])await p.getByText(text,{exact:true}).last().press('Enter')
    await p.waitForSelector('#newPatrol:visible')
    assert.deepEqual(errors,[])
    report.frames.push({id,name,...frame})
    console.log(id,name,frame.margin)
  }
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
