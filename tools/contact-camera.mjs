import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/contact-camera'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
try{
  for(const [width,height,scale,id] of [[1280,720,100,'C05'],[1440,900,120,'P8'],[1920,1080,120,'C05']]){
    const run={width,height,scale,id}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:fixture},{name:'options',value:JSON.stringify({scale})}]}
    ]}})
    const errors=new Set()
    p.on('pageerror',e=>errors.add(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const start=new Date('2026-01-01'),press=k=>p.keyboard.press(k),tick=ms=>p.clock.fastForward(ms)
    await p.clock.install({time:start})
    await p.goto(url)
    await p.locator('[data-act=continueBattle]').press('Enter')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.clock.pauseAt(new Date(+start+60000))
    const contacts=async()=>{
      await p.locator('#stationsToggle').press('Enter')
      await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
    }
    async function view(outside){
      await press('v')
      await p.waitForSelector(outside?'#game.exterior #sea:visible':'#game:not(.exterior) #map:visible')
      await tick(100)
    }
    async function sample(name){
      await tick(100)
      const state=run[name]=await p.evaluate(key=>{
        const q=s=>document.querySelector(s),f=document.activeElement
        return {clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),label:q('#watch span').textContent,
          status:q('#watch strong').textContent,mode:q('#watch').dataset.mode,focus:f.dataset.unit||f.id||f.dataset.act,
          selected:q('#unitList [aria-pressed=true]')?.dataset.unit,task:q('#patrolTaskNow').innerText,
          orders:['heading','speed','depth'].map(k=>q('#'+k).value),raw:localStorage.getItem(key)}
      },key)
      assert.equal(state.raw,fixture)
      delete state.raw
      console.log(width,name,state.clock,state.label,state.status,[...errors])
      if(!baseline&&name!=='expired')assert.equal(state.clock,'03:24')
      assert.ok(state.paused)
      if(run.start){
        assert.deepEqual(state.orders,run.start.orders)
        assert.equal(state.task,run.start.task)
      }
      if(['selected','returned','expired'].includes(name))await p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:86})
      return state
    }
    await view(true)
    await sample('start')
    await contacts()
    const row=p.locator('#unitList [data-unit='+id+']')
    await row.press('Enter')
    const selected=await sample('selected')
    if(!baseline){
      assert.deepEqual([...errors],[])
      assert.equal(selected.selected,id)
      assert.equal(selected.focus,id)
      assert.match(selected.label,/Observing AI/)
      assert.match(selected.status,/Under way/)
      await press('Escape')
      await view(false)
      assert.equal((await sample('chart')).selected,id)
      await view(true)
      assert.equal((await sample('returned')).label,selected.label)
      await press('Home')
      const home=await sample('home')
      assert.match(home.label,/Sable/)
      assert.equal(home.selected,id)
      if(width===1280){
        await contacts()
        await row.press('Enter')
        for(let i=0;i<20&&await p.innerText('#clock')!=='04:36';i++){
          if(await p.locator('[data-act=pause].active').count())await press('n')
          await tick(250)
        }
        const expired=await sample('expired')
        assert.equal(expired.clock,'04:36')
        assert.match(expired.label,/Sable/)
        assert.equal(expired.selected,undefined)
        assert.equal(expired.focus,'deskClose')
        assert.equal(await row.count(),0)
      }
    }
    report.errors.push(...errors)
    await p.close()
  }
  if(!baseline)assert.deepEqual(report.errors,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
