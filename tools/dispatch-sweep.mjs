// Compare all visible Dispatch forecasts with the mission at the 03:00 checkpoint.
// Use keyboard timing changes and synthetic row clicks. Pointer coverage is in dispatch-save.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {dispatchDrill} from '../single-check.js'
import {step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {clock} from '../operations.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const out=process.env.OUT||'results/dispatch-sweep'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
const report={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),checked:0,passes:0,changes:[],errors:[]}
try{
  const p=await browser.newPage({viewport:{width:1152,height:720},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:'{"scale":120}'}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.goto(url)
  if(!await p.isVisible('#training'))await p.click('#newPatrol')
  for(const sel of ['#training','[data-act=dispatchDrill]'])await p.click(sel)
  const stored=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
  const before=await stored()
  const slider=p.locator('#dispatchAt')
  for(const seed of [45,60]){
    await p.click('[data-seed="'+seed+'"]')
    const prior={}
    for(let at=60;at<=120;at++){
      await slider.press(at===60?'Home':'ArrowRight')
      assert.equal(await slider.inputValue(),String(at))
      assert.ok(await p.isDisabled('#dispatchStart'))
      assert.equal(await p.innerText('#dispatchDuration'),clock(1320-at))
      const rows=await p.locator('#dispatchRows button').evaluateAll(rows=>rows.map(row=>{
        row.click()
        return {action:row.dataset.course,preview:document.getElementById('dispatchPreview').innerText,
          fields:['gap','hull','kits'].map(name=>row.querySelector('.'+name).innerText)}
      }))
      assert.deepEqual(rows.map(r=>r.action),['keep','stop','repair'])
      for(const {action,preview,fields} of rows){
        const {state:s}=dispatchDrill(seed,at,action)
        while(!s.result&&s.time<180){step(s);respond(s)}
        assert.equal(s.time,180)
        const d=s.battle.duty,pass=!!s.battle.secured
        const distance=Math.ceil(Math.hypot(s.x-d.x,s.y-d.y))
        assert.deepEqual(fields,[distance.toLocaleString('en-US')+' m',Math.floor(s.hull)+'%',String(s.repairs)])
        assert.ok(preview.startsWith(clock(at))&&preview.endsWith((pass?'Pass':'Miss')+' at 03:00'),preview)
        if(pass!==prior[action])report.changes.push({seed,action,at,pass,distance})
        prior[action]=pass
        report.checked++
        if(pass)report.passes++
      }
    }
  }
  assert.equal(report.checked,366)
  assert.deepEqual(await stored(),before)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
