import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const out=process.env.OUT||'results/station-continuity',baseline=process.argv.includes('--baseline')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {saved}=JSON.parse(await readFile('docs/evidence/core203/play/report.json','utf8')).runs[1]
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const hash=b=>createHash('sha256').update(b).digest('hex')
const report={baseline,sha256:hash(body),browser:browser.version(),runs:[],errors:[],losses:[]}
try{
  for(const [width,height,scale] of [[1280,720,100],[1440,900,120],[1920,1080,120]]){
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:saved},{name:'options',value:JSON.stringify({scale,muted:true})}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    const chart='#game:not(.exterior) #map:visible',sea='#game.exterior #sea:visible'
    await p.goto(url)
    await p.click('[data-act=continueBattle]')
    await p.waitForSelector(chart)
    await p.mouse.move(1,1)
    await p.focus('#map')
    await press('=')
    await press('ArrowRight')
    const read=async()=>{
      await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
      const data=await p.evaluate(key=>{
        const q=s=>document.querySelector(s),desk=q('#patrolDesk'),f=document.activeElement
        const rect=e=>{const {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height]}
        return {controls:[...desk.querySelectorAll('#deskBody button')].map(b=>[b.dataset.act,b.disabled,b.innerText]),
          station:desk.hidden?null:desk.dataset.page,scroll:desk.scrollTop,focus:f.id||f.dataset.act||f.tagName,
          ring:f.matches(':focus-visible'),helm:rect(q('#helm')),hold:q('[data-act=holdView]').getAttribute('aria-pressed'),
          clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),orders:['heading','speed','depth'].map(k=>q('#'+k).value),
          raw:localStorage.getItem(key),map:q('#game').classList.contains('exterior')?null:q('#map').toDataURL()}
      },key)
      assert.equal(data.raw,saved)
      delete data.raw
      if(data.map)data.map=hash(data.map)
      return data
    }
    for(const [station,pointer,opener] of [
      ['Orders',false,'stationsToggle'],['Systems',false,'stationsToggle'],['Orders',true,'patrolTaskNow']
    ]){
      if(station==='Systems'){
        await press('v')
        await p.waitForSelector(sea)
        await press('Shift+g')
        await press('v')
        await p.waitForSelector(chart)
      }
      await p.locator('#'+opener).press('Enter')
      if(opener==='stationsToggle')await p.locator('#deskBody').getByText(station,{exact:true}).press('Enter')
      await p.waitForSelector('#patrolDesk[data-page='+station+']:visible')
      if(station==='Systems')await p.locator('#patrolDesk').evaluate(el=>el.scrollTop=el.scrollHeight)
      const before=await read(),run={width,height,scale,station,pointer,opener,before}
      report.runs.push(run)
      assert.equal(before.clock,'06:55')
      assert.ok(before.paused&&(opener==='stationsToggle'&&station==='Orders'||before.hold==='true')&&before.focus==='deskClose')
      for(const [stage,action,selector] of [['outside','external',sea],['back','chart',chart]]){
        if(pointer)await p.click('[data-act='+action+']:visible')
        else await press('v')
        await p.waitForSelector(selector)
        await p.mouse.move(1,1)
        const state=run[stage]=await read()
        console.log(width,station,stage,state.station,state.focus)
        if(width===1440&&(station==='Systems'||pointer))await p.screenshot({path:out+'/'+station+'-'+stage+'.jpg',quality:88})
        for(const field of ['orders','helm','clock','paused','hold'])assert.deepEqual(state[field],before[field])
        if(state.station===station)assert.deepEqual(state.controls,before.controls)
        if(state.station!==station||state.scroll!==before.scroll||(!pointer&&(!state.ring||state.focus!==before.focus))||
          (pointer&&state.focus!==(stage==='outside'?'chart':'external'))||stage==='back'&&state.map!==before.map)
          report.losses.push([width,station,stage])
      }
      if(run.back.station){
        await press('Escape')
        await p.waitForSelector('#'+opener+':focus')
      }else assert.ok(baseline)
    }
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
