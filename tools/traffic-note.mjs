import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/traffic-note'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
try{
  for(const [width,height,scale] of [[1280,720,100],[1440,900,120],[1920,1080,120]]){
    const run={width,height,scale}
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
    const row=p.locator('#unitList [data-unit=P8]')
    for(const view of ['chart','exterior']){
      if(view==='exterior'){
        await press('v')
        await p.waitForSelector('#game.exterior #sea:visible')
      }
      await contacts()
      await p.locator('#unitList [data-unit=C05]').press('Enter')
      for(let i=0;i<5&&!await row.evaluate(e=>e===document.activeElement);i++)await press('Tab')
      await tick(100)
      assert.ok(await row.evaluate(e=>e.matches(':focus-visible')))
      const name=(await row.ariaSnapshot()).split('\n')[0]
      if(view==='chart')await press(width===1920?'Space':'Enter')
      else{
        const b=await (baseline?row:row.locator('em')).boundingBox()
        await p.mouse.click(b.x+b.width/2,b.y+b.height/2)
      }
      await tick(100)
      const state=run[view]=await p.evaluate(key=>{
        const q=s=>document.querySelector(s),body=q('#deskBody'),row=q('#unitList [data-unit=P8]')
        const rect=e=>e.getBoundingClientRect(),b=rect(body)
        const visible=e=>e.checkVisibility()&&rect(e).width>0
        const notes=[...body.querySelectorAll('*')].filter(e=>!e.children.length&&visible(e)&&/observation only/i.test(e.textContent))
        const fits=e=>{
          const r=rect(e)
          return r.top>=b.top&&r.bottom<=b.bottom&&r.left>=b.left&&r.right<=b.right&&e.scrollWidth<=e.clientWidth+1
        }
        return {count:notes.length,inside:notes.some(n=>row.contains(n)),visible:notes.some(fits),row:fits(row),selected:row.getAttribute('aria-pressed'),
          focus:document.activeElement.dataset.unit,scroll:body.scrollTop,clocks:[...body.querySelectorAll('time')].filter(visible).map(e=>e.textContent),
          clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),orders:['heading','speed','depth'].map(k=>q('#'+k).value),raw:localStorage.getItem(key)}
      },key)
      state.name=name
      console.log(width,view,state.visible,state.count,state.inside,state.row,state.focus,state.clocks)
      if(width!==1920)await p.screenshot({path:out+'/'+width+'-'+view+'.jpg',quality:88})
      assert.equal(state.selected,'true')
      assert.equal(state.focus,'P8')
      assert.deepEqual(state.clocks,['00:48','01:12','03:00','01:36'])
      assert.ok(state.clock==='03:24'&&state.paused&&state.raw===fixture)
      assert.deepEqual(state.orders,['36','0','38'])
      if(!baseline){
        assert.ok(state.visible&&state.row&&state.inside&&state.count===1)
        assert.equal(name.match(/observation only/gi)?.length,1)
        assert.match(name,/Royal Viking Star/)
        assert.match(name,/6.54 km/)
      }
      await press('Escape')
      assert.ok(await p.locator('#stationsToggle:focus').count())
    }
    report.errors.push(...errors)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
