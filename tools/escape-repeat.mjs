// BUILD=dist/Abyss.html OUT=results/escape-repeat node tools/escape-repeat.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const out=process.env.OUT||'results/escape-repeat'
await mkdir(out,{recursive:true})
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const url='http://localhost/play',viewport={width:960,height:600}
const baseline=process.argv.includes('--baseline')
const report={baseline,losses:[],browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),viewport,runs:[],errors:[]}
async function check(){
  const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[{name:'abyss.single.1',value:fixture}]}]}})
  const run={}
  report.runs.push(run)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.setDefaultTimeout(30000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await p.evaluate(()=>{
    window.cancels=[]
    document.querySelector('#panel').addEventListener('cancel',e=>{
      window.cancels.push({cancelable:e.cancelable,prevented:e.defaultPrevented})
    })
  })
  const tick=ms=>p.clock.fastForward(ms)
  const press=k=>p.keyboard.press(k)
  async function read(stage){
    const row=run[stage]=await p.evaluate(()=>{
      const q=s=>document.querySelector(s),f=document.activeElement
      return {focus:f.id||f.dataset.act,ring:f.matches(':focus-visible'),settings:!!q('#panel[open] #settingsPage'),
        menu:!!q('#panel[open] [data-act=saveLoad]'),pending:!!q('#panel[open] #keyConflict:not([hidden])'),
        clock:q('#clock').innerText,orders:['heading','speed','depth'].map(k=>q('#'+k).value),
        view:q('#bind-view')?.value}
    })
    console.log(stage,row.focus,row.settings,row.menu,row.pending,row.clock)
    return row
  }
  for(const source of ['title','patrol']){
    if(source==='patrol'){
      await p.locator('[data-act=continueBattle]').press('Enter')
      await tick(100)
      await press('Space')
      await tick(1000)
      await press('Escape')
      assert.ok((await read('paused')).menu)
    }
    const storage=()=>p.evaluate(()=>[localStorage.getItem('options'),localStorage.getItem('abyss.single.1')])
    const saved=await storage()
    await p.locator((source==='title'?'#home':'#panel')+' [data-act=settings]').press('Enter')
    await p.focus('#bind-view')
    await p.selectOption('#bind-view','KeyK')
    const before=await read(source+'Conflict')
    assert.ok(before.pending)
    await p.keyboard.down('Escape')
    const canceled=await read(source+'Cancel')
    assert.ok(canceled.settings&&!canceled.pending&&canceled.focus==='bind-view'&&canceled.view==='KeyV')
    for(let i=0;i<4;i++)await p.keyboard.down('Escape')
    await p.keyboard.up('Escape')
    await tick(1000)
    await tick(1000)
    const held=await read(source+'Held')
    await p.screenshot({path:out+'/'+source+'.jpg',quality:86})
    if(!held.settings||held.focus!=='bind-view'||!held.ring)report.losses.push(source+' lost Settings')
    if(held.clock!==before.clock)report.losses.push(source+' time advanced')
    assert.deepEqual(held.orders,before.orders)
    assert.deepEqual(await storage(),saved)
    if(held.settings)await press('Escape')
    const back=await read(source+'Back')
    run.cancels=await p.evaluate(()=>window.cancels)
    console.log(run.cancels)
    if(!baseline){
      assert.ok(!back.settings&&back.focus==='settings'&&back.menu===(source==='patrol'))
      if(source==='patrol'){
        for(const action of ['saveLoad','quit']){
          await p.locator('#panel [data-act='+action+']').press('Enter')
          assert.ok(!(await read(action)).menu)
          await p.keyboard.down('Escape')
          await p.keyboard.down('Escape')
          await p.keyboard.up('Escape')
          await tick(1000)
          const pause=await read(action+'Back')
          assert.ok(pause.menu&&pause.focus==='close'&&pause.clock===before.clock)
          assert.deepEqual(await storage(),saved)
        }
        await press('Escape')
        await tick(1000)
        await tick(1000)
        const live=await read('live')
        assert.ok(!live.menu&&live.clock!==before.clock)
      }
    }
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
}
try{await check()}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
