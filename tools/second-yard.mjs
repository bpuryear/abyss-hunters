// npm run build && npm run offline && node tools/second-yard.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,nextCaptain,saveCaptain} from '../captain-save.js'
import {prepareDeparture} from '../captain-flow.js'
import {record} from '../single-check.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
const {slots,startSlot}=JSON.parse(await readFile('docs/evidence/recorder-recovery/reid.json'))
const decode=value=>loadCaptain({getItem:key=>key===captainKey?value:null})
const hash=value=>createHash('sha256').update(value).digest('hex')
function checkpoint(repair){
  const port=slots[startSlot]
  let raw=port
  const storage={getItem:()=>raw,setItem:(key,value)=>{raw=value}}
  const career=nextCaptain(decode(port).career,'replacement')
  const {state:s,inputs}=prepareDeparture(career,true)
  function act(key,value){order(s,key,value);record(inputs,s,key,value)}
  while(!s.result&&s.time<1300){
    if(s.time===510){act('selectExit');act('guide');act('speed',16)}
    if(s.time===510)act('depth',220)
    if(s.time===590)act('depth',38)
    if(repair&&s.time===690)act('repair')
    if(s.time===780){if(!s.battle.guided)act('guide');act('speed',16)}
    step(s);respond(s)
  }
  assert.ok(saveCaptain(career,s,inputs,port,storage).ok)
  assert.deepEqual(decode(raw).replay.state,s)
  return raw
}

const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/second-yard'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas']})
const report={baseline,browser:browser.version(),sha256:hash(body),runs:[],errors:[],passed:false}
async function play(width,height,scale,repair,raw){
  const id=width+'-'+(repair?'kit':'hull')
  const run={id,width,height,scale,checkpoint:hash(raw)}
  report.runs.push(run)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(id+' '+e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const enter=s=>p.locator(s+':visible').press('Enter')
  async function reload(expected){
    await p.reload()
    await p.clock.fastForward(100)
    await enter('#continueCareer')
    assert.equal(await slot(),expected)
  }
  async function screen(stage){
    const panel=p.locator('#panel[open]')
    const text=run[stage]=await panel.innerText()
    await p.screenshot({path:out+'/'+id+'-'+stage+'.jpg',quality:89})
    if(baseline)assert.doesNotMatch(text,/Yard work/)
    else{
      const line=repair?'replace 1 repair kit. Estimated ready 19 June at 07:24:09 UTC.':
        'restore 3 hull points. Estimated ready 19 June at 07:52:43 UTC.'
      assert.ok(text.includes(line),text)
      const visible=await panel.locator('p').filter({hasText:line}).evaluate(e=>{
        const range=document.createRange()
        range.selectNodeContents(e)
        return Array.from(range.getClientRects()).every(r=>[r.left+1,r.right-1].every(x=>
          e.contains(document.elementFromPoint(x,(r.top+r.bottom)/2))))
      })
      assert.ok(visible,id+' '+stage)
    }
    if(stage!=='port')assert.equal(await p.locator('#reviewTotals').getAttribute('data-completed'),'1')
    return text
  }
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await enter('#continueCareer')
    await p.waitForSelector('#game.patrolShell #map:visible')
    assert.equal(await p.innerText('#clock'),'21:40')
    await p.keyboard.press('Space')
    for(let i=0;i<5;i++)await p.keyboard.press('t')
    for(let i=0;i<18&&!await p.isVisible('#panel[open]');i++)await p.clock.fastForward(500)
    const returned=await slot(),career=decode(returned).career
    const second=run.second=career.secondReport
    assert.equal(second.time,repair?1449:1363)
    assert.equal(second.collectedAt,459)
    assert.deepEqual(second.yard,baseline?undefined:repair?{points:0,kits:1}:{points:3,kits:0})
    assert.deepEqual(career.portReport,decode(raw).career.portReport)
    const port=await screen('port')
    await reload(returned)
    assert.equal(await p.innerText('#panel[open]'),port)
    await enter('#serviceRecord')
    await screen('service')
    await enter('#portBack')
    await enter('#waitAccord')
    await reload(await slot())
    await enter('#waitFast')
    await p.clock.runFor(225)
    const final=await slot(),ended=decode(final)
    assert.ok(ended.ended)
    assert.deepEqual(ended.career.secondReport,second)
    assert.deepEqual(ended.career.ending,{location:'port',collectedAt:459})
    const ending=await screen('ending')
    await reload(final)
    assert.equal(await p.innerText('#panel[open]'),ending)
  }finally{await p.close()}
}
try{
  for(const repair of [false,true]){
    const raw=checkpoint(repair)
    await play(1440,900,120,repair,raw)
    await play(1920,1080,100,repair,raw)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
