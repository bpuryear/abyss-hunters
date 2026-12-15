// Verify the control through the offline game, including the two dispatch
// outcomes and a stopped waypoint saved after handing the watch to shore.
import {chromium} from 'playwright-core'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {startEncounter} from '../planner.js'
import {order,step} from '../sim.js'
import {encodeBattle,record} from '../single-check.js'

const out=process.env.OUT||'docs/evidence/core125/orders'
await mkdir(out,{recursive:true})
const body=await readFile('dist/Abyss.html')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={sha256:createHash('sha256').update(body).digest('hex'),chromium:browser.version(),errors:[],states:[]}
try{
  for(const seed of [6,3,9]){
    const s=startEncounter(seed,false,0,true,'ocean112','manual')
    const inputs=[[0,'ocean112',0,'manual']]
    while(s.time<(seed===9?179:60))step(s)
    function issue(k,v){order(s,k,v);record(inputs,s,k,v)}
    if(seed===9){
      issue('handover')
      issue('waypoint',[1400,-500,'stop'])
      step(s)
      issue('speed',0)
    }
    const p=await browser.newPage({viewport:{width:1280,height:720}})
    p.setDefaultTimeout(90000)
    p.on('pageerror',e=>summary.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
    await p.goto('http://localhost/play')
    await p.evaluate(raw=>localStorage.setItem('abyss.single.1',raw),encodeBattle(s,inputs))
    await p.reload()
    await p.click('[data-act=continueBattle]')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    async function read(name){
      const row=await p.evaluate(()=>{
        const q=a=>document.querySelector('[data-act='+a+']')
        const button=q('watchHelm')
        return {clock:document.querySelector('#clock').innerText,current:q('watchEvent').innerText,
          next:button.innerText,speed:document.querySelector('#speed').value,
          mode:document.querySelector('#helmMode').innerText,overflow:button.scrollWidth-button.clientWidth}
      })
      summary.states.push({seed,name,...row})
      assert.ok(row.overflow<=1)
      await p.screenshot({path:out+'/'+name+'.jpg',quality:84})
      return row
    }
    const before=await read(seed===9?'waypoint':seed===3?'recall':'relief')
    if(seed===9){
      assert.match(before.next,/Resume W1.*Stop at W1/is)
      await p.keyboard.press('Control+a')
      assert.equal(await p.inputValue('#speed'),'0')
      await p.keyboard.press('a')
      const active=await read('resume')
      assert.match(active.next,/clear W1.*142°/is)
      await p.click('[data-act=watchHelm]')
      const released=await read('release')
      assert.equal(released.speed,'16')
      assert.match(released.mode,/Manual/)
      assert.match(released.next,/Auto North/)
    }else{
      assert.match(before.next,seed===3?/Pass/:/Miss/)
      await p.click('[data-act=watchHelm]')
      const after=await read(seed===3?'recall-auto':'relief-auto')
      assert.equal(before.clock,after.clock)
      assert.match(after.current,seed===3?/Pass/:/Miss/)
      assert.equal(after.speed,'16')
    }
    await p.close()
  }
  assert.deepEqual(summary.errors,[])
  console.log('PASS')
}finally{
  await browser.close()
  await writeFile(out+'/live.json',JSON.stringify(summary,null,2)+'\n')
}
