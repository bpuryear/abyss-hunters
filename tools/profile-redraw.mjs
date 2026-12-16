// Run from the project root with node tools/profile-redraw.mjs.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

const {outputFiles}=await build({
  stdin:{resolveDir:process.cwd(),contents:`
    import {mountAhead} from './ahead-ui.js'
    import {startEncounter} from './planner.js'
    import {order,step} from './sim.js'
    const s=startEncounter(1987,false,0,true,'ocean207-2','manual')
    order(s,'depth',220)
    const toggle=document.querySelector('button')
    const refresh=mountAhead(document.querySelector('section'),toggle,()=>refresh(s),{select(){}})
    refresh(s)
    toggle.click()
    window.advance=()=>{step(s);refresh(s)}
  `},
  bundle:true,write:false,outfile:'probe.js'
})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
  const p=await browser.newPage()
  await p.setContent('<button>Profile</button><section id="depthAhead"></section>')
  await p.addStyleTag({content:outputFiles.find(f=>f.path.endsWith('.css')).text})
  await p.addScriptTag({content:outputFiles.find(f=>f.path.endsWith('.js')).text})
  const graph=p.locator('#aheadGraph'),jump=p.locator('#aheadJump')
  const {x,y,width,height}=await graph.boundingBox()
  const pointer={clientX:Math.round(x+width*.7),clientY:Math.round(y+height/2)}
  await p.mouse.move(pointer.clientX,pointer.clientY)
  await jump.press('Enter')
  assert.equal(await jump.getAttribute('aria-pressed'),'true')
  const t=Number(await graph.getAttribute('aria-valuenow'))
  await p.evaluate(()=>window.advance())
  // A browser may synthesize this event after the SVG under the pointer changes.
  await graph.dispatchEvent('pointermove',pointer)
  assert.equal(await jump.getAttribute('aria-pressed'),'true')
  assert.equal(Number(await graph.getAttribute('aria-valuenow')),t-1)
  await p.mouse.move(pointer.clientX+12,pointer.clientY)
  assert.equal(await jump.getAttribute('aria-pressed'),'false')
  assert.ok(Number(await graph.getAttribute('aria-valuenow'))>t)
}finally{
  await browser.close()
}
