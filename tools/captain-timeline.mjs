// BUILD=dist/Abyss.html OUT=results/captain-timeline node tools/captain-timeline.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'

const out=process.env.OUT||'results/captain-timeline',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {cases}=JSON.parse(await readFile(new URL('../docs/evidence/service-ledger/report.json',import.meta.url)))
const url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],losses:[],passed:false}

// Inspect the live dialog, including the controls at either end of the range.
function inspect(panel){
  const q=s=>panel.querySelector(s),frame=q('#eventFrame'),seek=q('#eventSeek'),issues=[]
  for(const el of [panel,...panel.querySelectorAll('*')]){
    if(!el.clientWidth||!el.clientHeight)continue
    const r=el.getBoundingClientRect(),style=getComputedStyle(el)
    if(r.left<0||r.top<0||r.bottom>innerHeight||r.right>innerWidth||
      el.scrollWidth>el.clientWidth+1&&style.overflowX!=='visible'||
      el.scrollHeight>el.clientHeight+1&&style.overflowY!=='visible')
      issues.push(el.id||el.tagName)
    if(el.matches('button,input')&&!el.disabled&&
      !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push(el.id+' covered')
  }
  const screen={title:q('#panelTitle').innerText,focus:document.activeElement.id,issues}
  if(!frame)return {...screen,text:panel.innerText}
  return {...screen,text:frame.innerText,second:Number(frame.dataset.second),
    valueText:seek.getAttribute('aria-valuetext'),east:frame.dataset.east,haven:frame.dataset.haven,index:seek.valueAsNumber,
    previousDisabled:q('#previousEvent').disabled,nextDisabled:q('#nextEvent').disabled}
}

async function play(width,height,scale){
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},
      {name:captainKey,value:cases[0].ending}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.setDefaultTimeout(10000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const install=raw=>p.evaluate(([k,v])=>localStorage.setItem(k,v),[captainKey,raw])
  const enter=s=>p.locator(s+':visible').press('Enter')
  const shot=name=>p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:88})
  try{
    await p.goto(url)
    for(const [i,{id,ending,first}] of cases.entries()){
      const {career}=JSON.parse(ending)
      const run={id,width,height,scale,frames:[]}
      report.runs.push(run)
      const read=async stage=>{
        const snap=await p.locator('#panel[open]').evaluate(inspect)
        if(snap.issues.length)report.losses.push({width,id,stage,issues:snap.issues})
        assert.equal(await slot(),ending)
        return snap
      }
      await enter('#continueCareer')
      run.review=await read('review')
      assert.equal(run.review.title,'Ceasefire')
      await shot(id+'-review')
      await enter('#openTimeline')
      const seek=p.locator('#campaignTimeline #eventSeek:visible')
      const last=await seek.evaluate(e=>{
        if(e.type!=='range'||Number(e.min)!==0)throw Error('Expected zero-based slider')
        return Number(e.max)
      })
      assert.ok(Number.isInteger(last)&&last>0&&last<100)
      for(let j=0;j<=last;j++){
        if(j)await enter('#nextEvent')
        const frame=await read(j),{second}=frame
        run.frames.push(frame)
        assert.equal(frame.index,j)
        assert.equal(frame.previousDisabled,j===0)
        assert.equal(frame.nextDisabled,j===last)
        assert.ok(Number.isInteger(second)&&second>=(run.frames[j-1]?.second??-1))
        assert.equal(frame.east,second>=88200&&second<88500?'closed':'normal')
        assert.equal(frame.haven,second>=1200?'closed':'normal')
        const utc=new Date(Date.UTC(1984,5,18,6,0,second))
        const stamp=utc.getUTCDate()+' June · '+utc.toISOString().slice(11,19)+' UTC'
        assert.ok(frame.text.includes(stamp)&&frame.valueText.startsWith(stamp))
        assert.ok(frame.text.includes(frame.east==='closed'?'East · Closed':'East · Normal'))
        assert.equal(frame.text.includes('North Haven closed'),second>=1200)
        if(second===88200)assert.ok(frame.text.includes(career.stayed||career.secondReport?.time<=1800?'Sable was in Faslane.':'Sable was at sea.'))
        if(career.stayed)assert.doesNotMatch(frame.text,/patrol 2|second patrol|second departure|Sable (?:sailed|departed) again/i)
        if(second===87300||second===87600)await shot(id+'-pickup')
        if([0,88200,88500,89100].includes(second)||id==='C'&&second===86400)await shot(id+'-'+second)
      }
      // Checkpoint times are measured from 18 June 06:00 UTC. Day two starts at +86400.
      const times=run.frames.map(f=>f.second)
      assert.equal(times[0],0)
      assert.equal(times.at(-1),89100)
      const required=[0,career.portReport.at,1200,career.portReport.time,86400,86400,88200,88500,89100]
      if(career.ending.collectedAt)required.push(86400+career.ending.collectedAt)
      else{
        const mail=career.events.includes('lark-sailing')
        const due=mail?87300:87600
        required.push(due)
        const frame=run.frames.find(f=>f.second===due)
        assert.match(frame.text,mail?/Mail pickup closed/:/Pier pickup closed/)
        assert.match(frame.text,career.stayed?/No pickup assigned/:/accepted the assignment/)
      }
      if(career.secondReport)required.push(86400+career.secondReport.time)
      assert.deepEqual(times,required.sort((a,b)=>a-b))
      const morning=run.frames.filter(f=>f.second===86400)
      assert.ok(morning.some(f=>f.text.includes(career.stayed?'Stayed at Faslane':'Second departure')))
      assert.ok(morning.some(f=>f.text.includes(career.events.includes('lark-sailing')?'Island mail sailed':'Supplies ready')))
      assert.equal(run.frames.at(-1).focus,'eventSeek')
      async function revisit(index){
        const frame=await read('revisit '+index)
        assert.deepEqual({...frame,focus:null},{...run.frames[index],focus:null})
      }
      await enter('#previousEvent')
      await revisit(last-1)
      for(const [key,index] of [['Home',0],['ArrowRight',1],['End',last]]){
        await seek.press(key)
        await revisit(index)
      }
      await enter('#backToReview')
      const back=await read('back')
      assert.equal(back.text,run.review.text)
      run.backFocus=back.focus
      assert.equal(back.focus,'openTimeline')
      await p.reload()
      await enter('#continueCareer')
      assert.equal((await read('reload')).text,run.review.text)
      await install(first)
      await enter('#reviewHome')
      await enter('#continueCareer')
      await enter('#serviceRecord')
      run.earlier=await p.innerText('#captainReview')
      assert.equal(await p.locator('.reviewLedger section').count(),1)
      assert.doesNotMatch(run.earlier.replace('That freed Lark for the 19 June mail run.',''),/19 June|ceasefire|accord|patrol 2|cargo delivered|06:45|24 h/i)
      assert.ok(!await p.isVisible('#openTimeline'))
      assert.equal(await slot(),first)
      await enter('#portBack')
      if(cases[i+1])await install(cases[i+1].ending)
      await enter('#panel [data-act=home]')
      console.log(width,id,times,run.backFocus,report.losses.length)
    }
  }catch(e){
    await shot('failure')
    console.error(await p.innerText('#panel'))
    throw e
  }finally{await p.close()}
}
try{
  await play(1440,900,120)
  await play(1920,1080,100)
  assert.deepEqual(report.errors,[])
  assert.deepEqual(report.losses,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
