// Hold a key through the decision, save through the menu and replay the journal.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {decodeBattle} from '../single-check.js'

const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play'
const out=process.env.OUT||'results/crew-choice-save'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
try{
  for(const [width,action,key] of [[1150,'patch','Space'],[1151,'declinePatch','Enter'],[1152,'patch','j'],[1920,'declinePatch','Space']]){
    const p=await browser.newPage({viewport:{width,height:720},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'options',value:'{"scale":120}'}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const click=id=>p.click('[data-act='+id+']:visible')
    const save=()=>p.evaluate(()=>localStorage.getItem('abyss.single.1'))
    const state=()=>p.evaluate(()=>{
      const q=sel=>document.querySelector(sel)
      return {clock:q('#clock').innerText,paused:q('[data-act=pause]').classList.contains('active'),
        orders:['heading','speed','depth'].map(k=>q('#'+k).value),
        offer:q('#crewCall button').checkVisibility(),job:q('#crewCall').checkVisibility()?q('#crewTask').innerText:null}
    })
    await p.goto(url)
    if(!await p.isVisible('#training'))await p.click('#newPatrol')
    await p.click('#training')
    await click('crewDrill')
    await p.waitForSelector('#damageSheet[data-ready=true]')
    await p.keyboard.press('Escape')
    const before=await state()
    assert.ok(before.paused&&before.offer&&before.clock==='03:03')
    const origin=key==='j'?'#patrolTaskNow':'#crewCall [data-act='+action+']'
    await p.focus(origin)
    for(let i=0;i<3;i++)await p.keyboard.down(key)
    await p.keyboard.up(key)
    assert.ok(await p.isVisible((key==='j'?origin:'#stationsToggle')+':focus'))
    const after=await state()
    assert.deepEqual(after,{...before,offer:false,job:action==='patch'?'Drive patch · 30s':null})
    assert.equal(await save(),null)
    await p.keyboard.press('Escape')
    await click('saveLoad')
    await click('saveBattle')
    await p.getByText('Battle saved',{exact:true}).waitFor()
    const raw=await save(),replay=decodeBattle(raw)
    assert.deepEqual(replay.inputs,[[0,'plan',0],[179,'support',0],[183,action,null]])
    assert.equal(replay.state.repairs,action==='patch'?1:2)
    await p.reload()
    if(await p.isVisible('#chooseSave'))await p.click('#chooseSave')
    await click('continueBattle')
    await p.waitForSelector('#game.patrolShell')
    const restored=await state()
    assert.deepEqual(restored,after)
    assert.equal(await save(),raw)
    report.runs.push({width,action,key,before,after,raw,restored})
    console.log(width,action,key,raw)
    await p.close()
  }
  assert.equal(report.runs[0].raw,report.runs[2].raw)
  assert.equal(report.runs[1].raw,report.runs[3].raw)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
