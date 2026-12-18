// #397 #6. Compare actual Faslane departures at the same elapsed tick.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,saveWar} from '../captain-save.js'
import {order} from '../sim.js'
import {record} from '../single-check.js'

const out=process.env.OUT||'results/delayed-booking',url='http://localhost/play'
const html=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const fixtures=[
  {name:'delayed',file:'faslane-overrun/sailed',now:'08:46:40',cutoff:'08:52:40',window:'09:00:10–09:01:44'},
  {name:'scheduled',file:'faslane-service/1440-no-fire-sailed',now:'06:00:00',cutoff:'06:06',window:'06:13:30–06:15:04'}
]
function booked(raw){
  const storage={raw,getItem(){return this.raw},setItem(_,value){this.raw=value}}
  const {career,journal,replay:{state,inputs}}=loadCaptain(storage)
  assert.equal(state.time,0)
  assert.ok(order(state,'bookExit'))
  record(inputs,state,'bookExit')
  assert.deepEqual(state.battle.exitBooking,{time:0,lane:'main'})
  assert.ok(saveWar(career,journal.slice(0,1),state,inputs,raw,storage).ok)
  return storage.raw
}

await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--mute-audio']})
const report={sha256:hash(html),browser:browser.version(),runs:[],errors:[]}
async function run({name,file,now,cutoff,window},width,height,scale){
  const raw=(await readFile('docs/evidence/'+file+'.json','utf8')).trim()
  const expected=booked(raw)
  const prefix=out+'/'+name+'-'+width
  const row={name,width,height,scale,file,before:hash(raw)}
  report.runs.push(row)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body:html,contentType:'text/html'}):r.abort())
  const use=q=>p.locator(q+':visible').press('Enter'),press=k=>p.keyboard.press(k)
  const saved=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  async function capture(label,selector){
    await p.waitForSelector(selector+':visible')
    const text=await p.innerText(selector)
    assert.ok(text.includes('19 June · '+now+' UTC'),text)
    assert.ok(text.includes('Traffic '+window+' UTC'),text)
    if(label!=='orders')assert.match(text,/Elapsed 00:00/)
    if(label==='orders'||label==='offer'){
      assert.ok(text.includes('before '+cutoff+' UTC'),text)
      if(label==='offer')assert.match(text,/Book East exit · 90 s/)
    }else{
      assert.ok(text.includes('East exit booked at '+now+' UTC. Both holds fixed.'),text)
      assert.match(text,/HOLD 90 S\s+East exit/)
      assert.match(text,/HOLD 210 S\s+West exit/)
      assert.equal(await p.locator('#passageReview [data-act=bookExit]').count(),0)
    }
    await p.screenshot({path:prefix+'-'+label+'.jpg',quality:88})
    return text
  }
  try{
    await p.goto(url)
    await use('#continueCareer')
    await use('#patrolTaskNow')
    row.orders=await capture('orders','#orderDetails')
    await press('Escape')
    await press('q')
    row.offer=await capture('offer','#passageReview')
    await use('#passageReview [data-act=bookExit]')
    await press('q')
    row.receipt=await capture('receipt','#passageReview')
    await press('Escape')
    await press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    assert.equal(await saved(),expected)
    row.after=hash(expected)
    await writeFile(prefix+'-booked.json',expected+'\n')
    await p.reload()
    await use('#continueCareer')
    await press('q')
    row.restored=await capture('restored','#passageReview')
    assert.equal(row.restored,row.receipt)
    assert.equal(await saved(),expected)
  }catch(e){
    await p.screenshot({path:prefix+'-failure.jpg'})
    throw e
  }finally{await p.close()}
}
try{
  for(const fixture of fixtures)for(const size of [[1440,900,120],[1920,1080,100]])await run(fixture,...size)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
