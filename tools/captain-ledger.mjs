// BUILD=dist/Abyss.html OUT=results/captain-ledger node tools/captain-ledger.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {newCaptain,nextCaptain,loadCaptain,settleCaptain,endCaptain,stayCaptain,captainKey} from '../captain-save.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

// Use --baseline with a build predating command review.
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/captain-ledger',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {runs}=JSON.parse(await readFile(new URL('../docs/evidence/captain-credit/report.json',import.meta.url)))
const url='http://localhost/play'
const decode=raw=>loadCaptain({getItem:k=>k===captainKey?raw:null})
function elapsed(text){
  const units={h:3600,min:60,s:1}
  return [...text.matchAll(/(\d+) (h|min|s)\b/g)].reduce((sum,[,n,u])=>sum+Number(n)*units[u],0)
}
function sail(career,heading,stop){
  const s=startCareerPatrol(career.mission,career.events.includes('lark-sailing'))
  if(heading)order(s,'heading',heading)
  while(!s.result&&s.time<2700){
    if(s.time===stop)order(s,'speed',0)
    step(s)
    respond(s)
  }
  return s
}
// Totals are independent expectations in order assigned, completed, assisted.
function fixture(id,mission,heading,stop,firstCount,finalCount){
  let raw=runs.find(r=>r.id===id)?.raw??null
  const store={getItem:()=>raw,setItem:(k,v)=>{assert.equal(k,captainKey);raw=v}}
  if(id==='Long'){
    const c=newCaptain('W'.repeat(40),'ferry')
    assert.ok(settleCaptain(c,sail(c,22),null,store).ok)
  }
  const first=raw,initial=decode(first).career
  let career,state=null,second
  if(mission==='stay'){
    const stayed=stayCaptain(initial,first,store)
    assert.ok(stayed.ok)
    career=stayed.career
  }else{
    career=nextCaptain(initial,mission)
    state=sail(career,heading,stop)
    assert.equal(state.result,stop===560||!heading?'ceasefire':'win')
    if(state.result==='win'){
      const returned=settleCaptain(career,state,raw,store)
      assert.ok(returned.ok)
      second=raw
      career=returned.career
      state=null
    }
  }
  assert.ok(endCaptain(career,state,raw,store).ok)
  const {career:final,ended}=decode(raw)
  assert.ok(ended)
  assert.equal(final.ending.collectedAt,heading===335?463:heading===22?447:null)
  assert.deepEqual(final.portReport,initial.portReport)
  return {id,first,second,ending:raw,firstCount,finalCount}
}
const cases=[
  fixture('A','replacement',335,1600,[0,0,0],[1,1,0]),
  fixture('B','onward',22,560,[1,1,0],[2,1,0]),
  fixture('C','stay',null,null,[0,0,1],[0,0,1]),
  fixture('D','replacement',null,null,[1,0,0],[2,0,0]),
  fixture('Long','onward',22,null,[1,1,0],[2,2,0])
]
// Expected log entries from these sailings, independent of the timeline's patrol tags.
const lark=['Lark covered the ferry',900],sable=['Passengers aboard',451]
const targets={
  A:[lark,['Return to Faslane',86400+1764]],
  B:[sable,['Reykjavík accord',89100]],
  C:[sable],
  D:[lark,['Pier pickup closed',87600]],
  Long:[sable,['Return to Faslane',86400+1267]]
}

await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  baseline,cases,runs:[],errors:[],losses:[],passed:false}
async function play(width,height,scale){
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.setDefaultTimeout(10000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  const install=raw=>p.evaluate(([k,v])=>localStorage.setItem(k,v),[captainKey,raw])
  const enter=s=>p.locator(s+':visible').press('Enter')
  const shot=name=>p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:90})
  try{
    await p.goto(url)
    assert.equal(await slot(),null)
    assert.ok(!await p.isVisible('#continueCareer'))
    // Swap only the campaign packet before returning to title. Keep one live tab throughout.
    await install(cases[0].first)
    await p.reload()
    for(const [i,f] of cases.entries()){
      const {id,first,second,ending,firstCount,finalCount}=f
      const run={width,height,scale,id}
      report.runs.push(run)
      async function view(stage,raw,expected,next){
        const {career,ended}=decode(raw)
        assert.equal(await slot(),raw)
        await enter('#continueCareer')
        const port=await p.innerText('#panel[open]')
        if(!ended)await enter('#serviceRecord')
        const inspect=()=>p.locator('#captainReview:visible').evaluate(review=>{
          const q=s=>review.querySelector(s),panel=review.closest('dialog'),issues=[]
          const totals=q('#reviewTotals')
          for(const el of [panel,...panel.querySelectorAll('*')]){
            if(!el.clientWidth||!el.clientHeight)continue
            const r=el.getBoundingClientRect(),style=getComputedStyle(el)
            if(r.left<0||r.top<0||r.bottom>innerHeight||r.right>innerWidth||
              el.scrollWidth>el.clientWidth+1&&style.overflowX!=='visible'||
              el.scrollHeight>el.clientHeight+1&&style.overflowY!=='visible')
              issues.push(el.id||el.className||el.tagName)
          }
          const page={title:document.getElementById('panelTitle').innerText,text:review.innerText,
            links:[...review.querySelectorAll('[id^=patrolEvent]')].map(b=>[b.id,b.innerText]),
            focus:document.activeElement.id,issues}
          if(!totals)return page
          return {...page,
            command:q('.reviewCommand strong').innerText,
            values:[...totals.querySelectorAll('dd')].map(d=>d.innerText),
            count:['assigned','completed','assisted'].map(k=>totals.dataset[k]),
            entries:[...review.querySelectorAll('.reviewLedger section')].map(s=>s.innerText),
            reviewButton:!!q('button#commandReview')}
        })
        const data=run[stage]=await inspect()
        await shot(id+'-'+stage)
        if(data.issues.length)report.losses.push([width,id,stage,data.issues])
        assert.equal(data.title,ended?'Ceasefire':'Service record')
        assert.ok(data.text.includes(career.name))
        assert.deepEqual(data.count,expected.map(String))
        const [assigned,completed,assisted]=expected
        assert.equal(data.values[0],assigned?completed+' of '+assigned:'None assigned')
        assert.equal(data.values[1],String(assisted))
        const sea=career.portReport.time+(career.secondReport?.time??(career.ending?.location==='sea'?2700:0))
        assert.equal(elapsed(data.values[2]),sea)
        assert.match(data.command,/in command$/)
        assert.equal(elapsed(data.command),(Date.parse(career.calendar)-Date.parse('1984-06-18T06:00:00Z'))/1000)
        assert.equal(data.focus,ended?'reviewHome':'portBack')
        assert.equal(data.entries.length,raw===first||career.stayed?1:2)
        // A scheduled mail run is known on return. Its actual departure is not.
        if(raw===first)assert.doesNotMatch(data.text.replace('That freed Lark for the 19 June mail run.',''),/19 June|ceasefire|accord|patrol 2|cargo delivered|06:45|24 h/i)
        assert.equal(data.reviewButton,!baseline)
        if(!baseline){
          await enter('#commandReview')
          const review=data.review=await inspect()
          await shot(id+'-'+stage+'-command')
          if(review.issues.length)report.losses.push([width,id,stage+'-command',review.issues])
          assert.ok(review.text.includes(completed+assisted?'Eligible for consideration':ended?'Ineligible at ceasefire':'Not yet eligible'))
          assert.equal(review.text.includes('The ceasefire ended this campaign.'),!!ended)
          assert.match(review.text,/No openings/)
          assert.ok(review.text.includes(new Date(career.calendar).getUTCDate()+' June'))
          assert.match(review.text,/UTC/)
          assert.equal(review.focus,'commandBack')
          assert.equal(await slot(),raw)
          assert.deepEqual(review.links,data.links)
          assert.equal(review.links.length,data.entries.length)
          review.events=[]
          for(const [j,[source]] of review.links.entries()){
            assert.equal(source,'patrolEvent'+(j+1))
            await enter('#'+source)
            const event=await p.locator('#eventFrame:visible').evaluate(frame=>({
              title:frame.querySelector('h3').innerText,second:Number(frame.dataset.second),
              stamp:frame.querySelector('.captainDate').innerText,focus:document.activeElement.id
            }))
            review.events.push(event)
            const [title,second]=targets[id][j]
            assert.equal(event.title,title)
            assert.equal(event.second,second)
            const date=new Date(Date.UTC(1984,5,18,6,0,second))
            assert.equal(event.stamp,date.getUTCDate()+' June · '+date.toISOString().slice(11,19)+' UTC')
            assert.equal(event.focus,'eventSeek')
            assert.equal(await p.innerText('#backToReview'),'Back to command review')
            assert.equal(await slot(),raw)
            if(id==='B'&&stage==='ending'&&j===1)await shot(id+'-'+stage+'-accord')
            await enter('#backToReview')
            const restored=await inspect()
            assert.equal(restored.focus,source)
            assert.equal(restored.title,review.title)
            assert.equal(restored.text,review.text)
            assert.equal(await slot(),raw)
          }
          await enter('#commandBack')
          const back=await inspect()
          assert.equal(back.focus,'commandReview')
          assert.equal(back.title,data.title)
          assert.equal(back.text,data.text)
          assert.equal(await slot(),raw)
        }
        if(ended){
          assert.match(data.text,/24 h 45 min/)
          if(id==='B')assert.match(data.entries[1],/cargo still aboard/i)
          if(id==='D')assert.match(data.entries[1],/missed/i)
          if(id==='C')assert.match(data.text,/remained in port/i)
        }else{
          await enter('#portBack')
          assert.equal(await p.innerText('#panel[open]'),port)
          data.port=port
        }
        assert.equal(await slot(),raw)
        if(next)await install(next)
        await enter(ended?'#reviewHome':'#panel [data-act=home]')
      }
      await view('first',first,firstCount,second||ending)
      if(second)await view('second',second,finalCount,ending)
      await view('ending',ending,finalCount,first)
      await view('restored',first,firstCount,cases[i+1]?.first)
      assert.deepEqual(run.restored,run.first)
      assert.equal(run.first.entries[0],run.ending.entries[0])
      if(second)assert.deepEqual(run.second.entries,run.ending.entries)
      console.log(width,id,run.ending.count,report.losses)
    }
    await p.evaluate(k=>localStorage.removeItem(k),captainKey)
    await p.reload()
    assert.ok(!await p.isVisible('#continueCareer'))
    await enter('#newCareer')
    await p.fill('#captainName','Alex Vale')
    await enter('#choosePatrol')
    assert.doesNotMatch(await p.innerText('#patrolBoard'),/Sam Reid|19 June|ceasefire|accord/i)
    assert.equal(await slot(),null)
    await enter('#sailPatrol')
    const {career}=decode(await slot())
    assert.deepEqual(career,newCaptain('Alex Vale','ferry'))
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),null)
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
