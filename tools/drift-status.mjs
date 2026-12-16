// BEFORE=1 OUT=/tmp/drift-old node tools/drift-status.mjs
// OUT=/tmp/drift-new node tools/drift-status.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const before=process.env.BEFORE==='1',out=process.env.OUT||'results/drift-'+(before?'old':'new')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={before,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
async function check(viewport,time,checksum){
  const fixture=JSON.stringify([103,1987,time,[[0,'ocean207-2',0,'manual'],[0,'speed',0],[0,'depth',220]],checksum])
  const p=await browser.newPage({viewport})
  p.on('pageerror',e=>report.errors.push(e.message))
  const url='http://localhost/play'
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),fixture)
  await p.goto(url)
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const edge=await p.isVisible('#stationsToggle')
  const inspect=()=>p.evaluate(edge=>{
    const q=selector=>document.querySelector(selector)
    const clear=(el,owner=el)=>{
      // The warning passes pointers to the map. A dial passes them to its editor.
      const r=el.getBoundingClientRect()
      return el.checkVisibility()&&r.width>0&&r.height>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&
        el.scrollWidth<=el.clientWidth+1&&[.1,.5,.9].every(f=>owner.contains(document.elementFromPoint(r.left+f*r.width,r.top+r.height/2)))
    }
    const eta=q(edge?'#clearance':'#eta')
    const clearance=q(edge?'.instrument:has(#depth) .edgeNotice':'#helmColumn span')
    const controls=edge?
      ['[data-helm-edit=heading]','[data-helm-edit=speed]','[data-helm-edit=depth]','#stationsToggle','[data-act=pause]']:
      ['#heading','#speed','#depth','#toggleAhead','[data-act=pause]','button[aria-label="Decrease depth"]']
    return {clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
      orders:['#heading','#speed','#depth'].map(id=>Number(q(id).value)),
      speed:q('#speedVal').innerText,depth:q('#depthVal').innerText,
      eta:eta.innerText,etaVisible:clear(eta,edge?q('#map'):eta),
      clearance:clearance.innerText,clearanceVisible:clear(clearance,edge?q('[data-helm-edit=depth]'):clearance),
      blocked:controls.filter(id=>q(id).disabled||!clear(q(id)))}
  },edge)
  async function toggleProfile(){
    if(edge){
      await p.click('#stationsToggle')
      await p.getByRole('button',{name:'Chart tools'}).click()
    }
    await p.click('#toggleAhead')
  }
  const state=await inspect()
  const shot=viewport.width+'-'+time+'.jpg'
  report.runs.push({viewport,fixture,shot,...state})
  console.log(viewport.width,time,state)
  await p.screenshot({path:out+'/'+shot,quality:84})
  assert.equal(state.clock,(time===18?'00:18':'01:04')+(edge?'':' / 120:00'))
  assert.ok(state.paused)
  assert.deepEqual(state.orders,[36,0,220])
  assert.equal(state.speed,'0 kn')
  if(edge){
    assert.match(state.eta,time===18?/Grounding in 00:46/:/Grounded/)
    assert.match(state.clearance,time===18?/Limit 165 m/:/Grounded/)
    await p.click('#patrolTaskNow')
    assert.match(await p.innerText('#orderDetails'),time===18?/119:42 left/:/118:56 left/)
    await p.click('#deskClose')
    for(const key of ['heading','speed','depth']){
      await p.click('[data-helm-edit='+key+']')
      await p.locator('#'+key).click({trial:true})
      if(key==='depth')await p.locator('button[aria-label="Decrease depth"]').click({trial:true})
      await p.keyboard.press('Escape')
    }
  }else{
    assert.equal(state.clearance,time===18?'Under keel 46 m':'Grounded')
    assert.equal(state.eta,before?'Drifting':time===18?'Grounding risk':'Grounded')
  }
  assert.ok(state.etaVisible&&state.clearanceVisible)
  assert.deepEqual(state.blocked,[])
  await toggleProfile()
  await p.waitForSelector('#aheadGraph:visible')
  if(edge){
    // The profile opens on least clearance. Home inspects the current keel.
    await p.locator('#aheadGraph').press('Home')
    const now=p.locator('#depthAhead output').nth(2)
    assert.ok(await now.isVisible())
    assert.equal(await now.innerText(),time===18?'46 m':'0 m')
  }
  await toggleProfile()
  assert.ok(await p.isHidden('#aheadGraph'))
  assert.deepEqual(await inspect(),state)
  await p.context().close()
}
try{
  for(const viewport of [{width:1152,height:720},{width:1440,height:900}]){
    await check(viewport,18,1189939941)
    await check(viewport,64,1239715960)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
