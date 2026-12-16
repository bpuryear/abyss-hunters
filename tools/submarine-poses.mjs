// SEED=4 node tools/submarine-poses.mjs > compact.json
// SEED=5 WIDE=1 node tools/submarine-poses.mjs > wide.json
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {readFile} from 'node:fs/promises'
import {navalRegister} from '../naval-register.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
const units=navalRegister.filter(v=>['sierra','akula'].includes(v.model))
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
      if(obj.name==='Working deck'&&obj.isSkinnedMesh&&obj.parent.userData.naval){
        window.fitting={camera,obj}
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
    await click('#newPatrol')
    await click('[data-act=planner]')
    await click('[data-mission=drill]')
    await p.selectOption('#transitHull','transit-'+id)
    await click('#advancedPlan')
    await p.fill('#encounterNumber',process.env.SEED||'4')
    await click('#advancedPlan')
    await click('[data-act=launchPlan]')
    await p.waitForSelector('#game.patrolShell')
    await tick(100)
    await key('Space')
    await p.waitForSelector('[data-act=pause].active')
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
    await p.evaluate(()=>window.fitting=null)
    await option('detail')
    const clock=await p.textContent('#clock')
    const result=await p.evaluate(id=>{
      const {camera,obj}=window.fitting
      const root=obj.parent
      const rect=document.querySelector('#sea').getBoundingClientRect()
      const bar=document.querySelector('#photoTools').getBoundingClientRect()
      const point=obj.position.clone()
      const {skinIndex}=obj.geometry.attributes
      const bones=obj.skeleton.bones
      const indices=[...new Set(obj.geometry.index.array.slice(0,obj.geometry.drawRange.count))].filter(i=>!/pennant/i.test(bones[skinIndex.getX(i)].name))
      const parts={}
      const view=[...camera.matrixWorld.elements,...camera.projectionMatrix.elements]
      // Static bodies share the hull draw. Include the crate and boots, exclude rails and the distant flag.
      const hull=root.children[0]
      const staticIndices=[...new Set(hull.geometry.index.array.slice(0,hull.geometry.drawRange.count))].filter(i=>{
        const {x,y,z}=point.fromBufferAttribute(hull.geometry.attributes.position,i)
        return id==='sierra'?Math.abs(x-.56)<.42&&y>=10.457&&y<12.01&&Math.abs(z+15.43)<.61:
          Math.abs(x-.3)<.77&&y>=3.957&&y<5.28&&Math.abs(z+24)<.56
      })
      const samples=192
      for(let j=0;j<samples;j++){
        const t=j/16
        root.userData.animate(t)
        root.updateMatrixWorld(true)
        for(const mesh of j===0?[hull,obj]:[obj])for(const i of mesh===hull?staticIndices:indices){
          const name=mesh===hull?'Fixed body':bones[skinIndex.getX(i)].name
          const margins=parts[name]??={}
          mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld).project(camera)
          if(!(point.z>-1&&point.z<1))throw Error('depth clipped')
          const x=rect.left+(1+point.x)*rect.width/2,y=rect.top+(1-point.y)*rect.height/2
          for(const [side,v] of Object.entries({left:x,right:innerWidth-x,top:y,bottom:innerHeight-y,toolbar:bar.top-y})){
            if(!margins[side]||v<margins[side].px)margins[side]={px:v,t}
          }
        }
      }
      if(view.some((v,i)=>v!==[...camera.matrixWorld.elements,...camera.projectionMatrix.elements][i]))throw Error('Camera changed')
      return {samples,vertices:indices.length,fixed:staticIndices.length,toolbarTop:bar.top,parts}
    },id)
    assert.ok(result.fixed>0)
    assert.equal(Object.keys(result.parts).length,4)
    assert.equal(await p.textContent('#clock'),clock)
    report.frames.push({id,...result})
    await key('Escape')
    await key('v')
    await p.waitForSelector('#map:visible')
    await key('Escape')
    for(const text of ['Leave','Leave without saving'])await p.getByText(text,{exact:true}).last().press('Enter')
    await p.waitForSelector('#newPatrol:visible')
    assert.deepEqual(errors,[])
  }
  assert.equal(report.frames.length,2)
  console.log(JSON.stringify(report,null,2))
  for(const f of report.frames)for(const part of Object.values(f.parts))for(const {px} of Object.values(part))assert.ok(px>0,f.id)
}finally{await browser.close()}
