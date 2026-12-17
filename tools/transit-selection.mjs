// Real browser clock. No screenshot, GPU fence or simulated time in the sample.
// BUILD=dist/Abyss.html node tools/transit-selection.mjs 4
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {vesselFor} from '../regions.js'

if(process.argv.includes('--motion')){
  await import('./transit-motion.mjs')
  process.exit(0)
}
const encounter=Number(process.argv[2])
assert.ok([4,5].includes(encounter))
const id='P'+(encounter+1)
const ship=vesselFor({region:2,transit:''},id)
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
const viewport={width:1440,height:900}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({offline:true,viewport,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:'{"scale":120}'}]}
  ]}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(({id,length})=>{
    const stats=window.selection={priorDraws:0}
    document.addEventListener('click',e=>{
      if(e.target.closest('[data-unit="'+id+'"]'))stats.start=performance.now()
    },true)
    const events=window.__THREE_DEVTOOLS__=new EventTarget()
    events.addEventListener('observe',({detail:r})=>{
      if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
      const draw=r.renderBufferDirect
      r.renderBufferDirect=function(camera,scene,g,material,mesh){
        const value=draw.apply(this,arguments)
        if(!camera.isPerspectiveCamera||stats.drawMs!=null)return value
        let root=mesh
        while(root&&root.userData.year!==1987)root=root.parent
        const box=root?.children[0]?.geometry?.boundingBox
        if(!box||Math.abs(box.max.z-box.min.z-length)>1)return value
        if(stats.start==null)stats.priorDraws++
        else{
          stats.drawMs=performance.now()-stats.start
          stats.triangles=g.attributes.position.count/3
          requestAnimationFrame(()=>{stats.callbackMs=performance.now()-stats.start})
        }
        return value
      }
    })
  },{id,length:ship.length})
  await p.goto(url)
  const use=s=>p.locator(s+':visible').press('Enter')
  for(const s of ['#newPatrol','[data-act=planner]','[data-mission=drill]','#advancedPlan'])await use(s)
  await p.fill('#encounterNumber',String(encounter))
  await use('#advancedPlan')
  await use('[data-act=launchPlan]')
  await p.waitForSelector('#game.patrolShell')
  await p.keyboard.press('Space')
  await p.waitForSelector('[data-act=pause].active')
  if(!await p.isVisible('#game.exterior #sea'))await p.keyboard.press('v')
  await use('#stationsToggle')
  await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
  const row=p.locator('#unitList [data-unit='+id+']')
  assert.ok((await row.innerText()).includes(ship.name))
  await row.press('Enter')
  await p.waitForFunction(()=>window.selection.callbackMs!=null)
  const stats=await p.evaluate(()=>window.selection)
  assert.equal(stats.priorDraws,0)
  assert.match(await p.textContent('#watch span'),/Transit/i)
  const renderer=await p.locator('#sea').evaluate(canvas=>{
    const gl=canvas.getContext('webgl2')
    const info=gl.getExtension('WEBGL_debug_renderer_info')
    return gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER)
  })
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({ship:ship.name,viewport,scale:120,renderer,browser:browser.version(),
    sha256:createHash('sha256').update(body).digest('hex'),...stats}))
}finally{
  await browser.close()
}
