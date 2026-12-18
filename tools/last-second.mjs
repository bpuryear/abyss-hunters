// #397 #6. Save on a decision tick, before the incoming report exists.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain} from '../captain-save.js'
import {wolfHuntJournal} from './wolf-hunt-journal.mjs'

const {BUILD='dist/Abyss.html',OUT='results/last-second'}=process.env
const audio=process.argv.includes('--audio')
const body=await readFile(BUILD),url='http://localhost/play'
const hash=x=>createHash('sha256').update(x).digest('hex')
const raw=wolfHuntJournal(157,{evadeAt:Infinity})
const replay=x=>loadCaptain({getItem:()=>x}).replay
const report={sha256:hash(body),start:hash(raw),runs:[],errors:[],passed:false}
await mkdir(OUT,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--mute-audio']})
async function play(width,height,scale,evade,reload){
  const p=await browser.newPage({offline:true,viewport:{width,height},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:raw},{name:'options',value:JSON.stringify({scale,muted:!audio,captions:audio,reduceMotion:true,assist:true})}]}
  ]}})
  if(audio)await p.addInitScript(()=>{
    // Observe the production oscillators without changing scheduling or gain.
    window.tones=[]
    const start=OscillatorNode.prototype.start
    OscillatorNode.prototype.start=function(...args){
      const hz=this.frequency.value
      if(args.length)window.tones.push(hz)
      return start.apply(this,args)
    }
  })
  const id=[width,evade?'evade':'wait',reload?'reload':'direct'].join('-')
  const row={id,width,height,scale,evade,reload}
  report.runs.push(row)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const use=q=>width===1440?p.locator(q+':visible').click():p.locator(q+':visible').press('Enter')
  const pause='#top [data-act=pause]',rate='#top [data-act=rate]',answer='#crewCall [data-act=evade]'
  const shot=name=>p.screenshot({path:OUT+'/'+id+'-'+name+'.jpg',quality:90})
  async function save(name){
    await p.keyboard.press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    const saved=await p.evaluate(k=>localStorage.getItem(k),captainKey)
    await writeFile(OUT+'/'+id+'-'+name+'.json',saved)
    row[name]=hash(saved)
    return saved
  }
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  await use('#continueCareer')
  assert.ok(await p.isVisible(answer))
  if(evade)await use(answer)
  row.before=await p.innerText('#crewCall')
  assert.match(row.before,evade?/Sable evading.*45s/s:/Evade within 1s/)
  if(reload){
    const saved=await save('decision')
    const expected=replay(raw).inputs
    if(evade)expected.push([157,'evade',null])
    assert.deepEqual(replay(saved).inputs,expected)
    await p.reload()
    await use('#continueCareer')
    assert.equal(await p.innerText('#crewCall'),row.before)
    assert.equal(await p.isVisible(answer),!evade)
    await shot('restored')
    await p.keyboard.press('t')
    await p.keyboard.press('t')
  }
  row.rate=await p.innerText(rate)
  assert.equal(row.rate,reload?'4×':'1×')
  if(audio)await p.evaluate(()=>{window.tones=[]})
  await use(pause)
  await p.clock.fastForward(reload&&evade?250:1000)
  row.clock=await p.innerText('#clock')
  assert.equal(row.clock,'02:38')
  row.autoPaused=await p.isVisible(pause+'.active')
  if(reload&&!evade)assert.ok(row.autoPaused)
  if(!row.autoPaused)await use(pause)
  row.after=await p.innerText('#crewCall')
  if(audio){
    row.caption=await p.innerText('#crewCaption')
    row.tones=await p.evaluate(()=>window.tones)
    console.log(id,row.caption,row.tones)
    assert.equal(row.caption,evade?'Crew · Torpedo passed Sable':'Crew · Torpedo hit Sable')
    assert.deepEqual(row.tones.filter(x=>[126,324,509,262].includes(x)),evade?[262]:[262,126,324,509])
  }
  row.helm=await p.innerText('#helm')
  assert.match(row.after,evade?/Torpedo missed Sable/ : /Trim/)
  if(reload)await shot('outcome')
  await p.keyboard.press('k')
  row.watch=await p.innerText('#allLog')
  await p.keyboard.press('Escape')
  const result=await save('outcome')
  assert.equal(hash(result),hash(wolfHuntJournal(158,{evadeAt:evade?157:Infinity})))
  await p.close()
  console.log(id,row.outcome)
  return row
}
try{
  for(const size of [[1440,900,120],[1920,1080,150]])for(const evade of [true,false]){
    const direct=await play(...size,evade,false)
    const restored=await play(...size,evade,true)
    for(const key of ['before','after','helm','watch','outcome'])assert.equal(restored[key],direct[key],key)
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(OUT+'/report.json',JSON.stringify(report,null,2)+'\n')
}
