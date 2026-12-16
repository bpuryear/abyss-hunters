// OUT=results/edges BUILD=dist/Abyss.html node tools/fleet-edges.mjs [--baseline]
// Inspect the submitted hull mesh with the live camera, including the HUD offset.
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {vesselFor} from '../regions.js'

const dir=process.env.OUT||'results/edges'
const baseline=process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
const report={sha256:createHash('sha256').update(body).digest('hex'),baseline,frames:[],errors:[]}
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
async function inspect(seed,model,escort=false){
  const transit=model?'transit-'+model:''
  const id=escort?'C06':seed===4?'P5':'P6'
  const ship=vesselFor({region:2,transit},id)
  const page=await browser.newPage({offline:true,viewport:{width:1440,height:900}})
  page.setDefaultTimeout(120000)
  page.on('pageerror',e=>report.errors.push(e.message))
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await page.addInitScript(({model,length})=>{
    const events=window.__THREE_DEVTOOLS__=new EventTarget()
    events.addEventListener('observe',({detail:r})=>{
      if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
      const draw=r.renderBufferDirect
      r.renderBufferDirect=function(camera,scene,g,material,obj){
        const result=draw.apply(this,arguments)
        const root=obj.parent
        if(root?.userData.year!==1987||root.children[0]!==obj||root.userData.naval!==model)return result
        if(!g.boundingBox)g.computeBoundingBox()
        const measured=g.boundingBox.max.z-g.boundingBox.min.z
        if(Math.abs(measured-length)>1)return result
        window.lastHull={obj,camera,measured,frame:r.info.render.frame}
        return result
      }
    })
    window.projectHull=()=>{
      if(!window.lastHull)return null
      const {obj,camera,measured,frame}=window.lastHull
      const g=obj.geometry,p=g.attributes.position,point=obj.position.clone()
      const width=document.getElementById('sea').clientWidth
      let left=Infinity,right=Infinity
      for(let i=0;i<p.count;i++){
        point.fromBufferAttribute(p,i).applyMatrix4(obj.matrixWorld).project(camera)
        left=Math.min(left,(1+point.x)*width/2)
        right=Math.min(right,(1-point.x)*width/2)
      }
      return {measured,frame,left,right}
    }
  },{model,length:ship.length})
  const now=new Date('2026-01-01')
  await page.clock.install({time:now})
  await page.goto(url)
  await page.clock.pauseAt(new Date(+now+30000))
  const enter=s=>page.locator(s+':visible').press('Enter')
  await enter('#newPatrol')
  await enter('[data-act=planner]')
  await enter('[data-mission=drill]')
  await page.selectOption('#transitHull',transit)
  await enter('#advancedPlan')
  await page.fill('#encounterNumber',String(seed))
  await enter('#advancedPlan')
  await enter('[data-act=launchPlan]')
  await page.waitForSelector('#game.patrolShell')
  await page.clock.fastForward(100)
  await page.keyboard.press('Space')
  await page.waitForSelector('[data-act=pause].active')
  if(!await page.isVisible('#game.exterior #sea'))await page.keyboard.press('v')
  await enter('#stationsToggle')
  await page.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
  const row=page.locator('#unitList [data-unit='+id+']')
  assert.ok((await row.innerText()).includes(ship.name))
  await row.press('Enter')
  if(await page.isVisible('#patrolDesk'))await page.keyboard.press('Escape')
  await page.clock.fastForward(1200)
  await page.keyboard.press('p')
  for(const pose of ['quarter','beam']){
    await page.evaluate(()=>{window.lastHull=null})
    await page.selectOption('#orbit',pose)
    await page.clock.fastForward(1600)
    const sample=await page.evaluate(()=>window.projectHull())
    assert.ok(sample,'No rendered mesh for '+ship.name)
    const record={name:ship.name,seed,pose,...sample}
    report.frames.push(record)
    console.log(JSON.stringify(record))
    await page.screenshot({path:dir+'/'+(escort?'escort':model||'scheduled-'+seed)+'-'+pose+'.jpg',quality:92})
  }
  await page.close()
}
try{
  if(!process.argv.includes('--escort')){
    await inspect(5)
    await inspect(4)
    await inspect(4,'nimitz')
  }
  await inspect(4,undefined,true)
  assert.deepEqual(report.errors,[])
  if(!baseline)for(const f of report.frames)assert.ok(Math.min(f.left,f.right)>=24,f.name+' '+f.pose)
}finally{
  await writeFile(dir+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
