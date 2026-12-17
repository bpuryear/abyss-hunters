// BUILD=dist/Abyss.html OUT=results/view-labels node tools/view-labels.mjs
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const baseline=process.argv.includes('--baseline')
const url='http://localhost/play',key='abyss.single.1'
const raw='[95,28,532,[[0,"ocean199-2",0,"manual"]],63935589]'
const out=process.env.OUT||'results/view-labels',body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,raw,browser:b.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],losses:[],errors:[]}
try{
  for(const [width,height,view] of [[1280,720,'KeyK'],[1440,900,'Digit8']]){
    const keys={pause:'Space',rate:'KeyT',log:'KeyV',view}
    const options={keys,scale:120}
    const p=await b.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:raw},{name:'options',value:JSON.stringify(options)}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    await p.goto(url)
    await p.locator('[data-act=continueBattle]').press('Enter')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.locator('#speedEdit').press('Enter')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const label=view==='KeyK'?'K':'8'
    const shot=id=>p.screenshot({path:out+'/'+width+'-'+id+'.jpg',quality:91})
    await shot('start')
    console.log('ready',width)
    if(process.argv.includes('--capture')){await p.close();continue}
    const trial={width,height,keys,steps:[]}
    report.runs.push(trial)
    async function check(stage,sea){
      const state=await p.evaluate(()=>{
        const q=s=>document.querySelector(s)
        const buttons=[...document.querySelectorAll('#top .stations button')].filter(el=>el.checkVisibility())
        const rect=el=>el.getBoundingClientRect()
        return {sea:q('#game').classList.contains('exterior'),focus:document.activeElement.id,
          clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
          orders:['heading','speed','depth'].map(k=>+q('#'+k).value),
          gap:rect(q('#top .stations')).left-rect(q('#helm')).right,
          buttons:buttons.map(el=>({id:el.dataset.act||el.id,key:el.getAttribute('aria-keyshortcuts'),
            label:el.querySelector('kbd')?.innerText,title:el.title,
            clipped:el.scrollWidth>el.clientWidth+1||rect(el).right>innerWidth}))}
      })
      trial.steps.push({stage,...state})
      assert.equal(state.focus,'speed')
      assert.equal(state.sea,sea)
      assert.equal(state.clock,'08:52')
      assert.ok(state.paused&&state.gap>=8)
      assert.deepEqual(state.orders,[36,9,38])
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw)
      assert.equal(state.buttons.length,3)
      for(const [id,code] of [[sea?'chart':'external',label],['watchHistory','V']]){
        const button=state.buttons.find(el=>el.id===id)
        assert.equal(button.key,code)
        assert.ok(button.title.includes('('+code+')')&&!button.clipped)
        if(!baseline){
          assert.equal(button.label,code)
          const name=id==='watchHistory'?'Watch':sea?'Chart':'Exterior'
          assert.equal(await p.getByRole('button',{name,exact:true}).count(),1)
        }
      }
      console.log(width,stage,state.gap)
    }
    await check('start',false)
    // Replay the four blinded first choices. Both original readers initially
    // passed. Their guesses were elicited separately and are recorded as such.
    trial.guess=baseline
    trial.attempt=baseline?(width===1280?'KeyE':'KeyK'):view
    await press(trial.attempt)
    if(baseline){
      await check('miss',false)
      await press(view)
    }
    await p.waitForSelector('#game.exterior #sea:visible')
    await check('outside',true)
    await shot('outside')
    await press(keys.log)
    await p.waitForSelector('#panel[open] #watchHistory')
    assert.equal(await p.innerText('#panelTitle'),'Watch log')
    await press('Escape')
    await p.waitForSelector('#panel',{state:'hidden'})
    await check('watch return',true)
    await press(view)
    await p.waitForSelector('#game:not(.exterior) #map:visible')
    await check('back',false)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await b.close()
}
