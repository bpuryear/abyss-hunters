// BUILD=dist/Abyss.html OUT=results/captain-headlines node tools/captain-headlines.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {campaignHistory} from '../captain-timeline.js'
import {prepareDeparture} from '../captain-flow.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'
import {captainKey,loadCaptain,nextCaptain,endCaptain,settleCaptain} from '../captain-save.js'

const out=process.env.OUT||'results/captain-headlines',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const fixture=async path=>JSON.parse(await readFile(new URL('../docs/evidence/'+path,import.meta.url)))
const ledger=await fixture('service-ledger/report.json')
const {runs,port}=await fixture('morrow-passage/comparison.json')
const cases=ledger.cases.filter(c=>['A','B','C'].includes(c.id))
for(const id of ['sent','missed']){
  cases.push({id,first:port,ending:runs.find(r=>r.choice===id).raw})
}
if(process.argv.includes('--optional')){
  cases.length=0
  const credit=await fixture('captain-credit/report.json')
  for(const [id,source] of [['pier','A'],['mail','C']]){
    const first=credit.runs.find(r=>r.id===source).raw
    let raw=first
    const store={getItem:()=>raw,setItem:(_,value)=>{raw=value}}
    const career=nextCaptain(loadCaptain(store).career,'explore',id==='mail')
    const {state}=prepareDeparture(career)
    while(!state.result&&state.time<512){step(state);respond(state)}
    order(state,'speed',0)
    while(!state.result&&state.time<2700){step(state);respond(state)}
    assert.equal(state.result,'ceasefire')
    assert.ok(endCaptain(career,state,first,store).ok)
    cases.push({id,first,ending:raw})
  }
}
if(process.argv.includes('--survey-pier')){
  cases.length=0
  for(const id of ['delivered','aboard']){
    let raw=port
    const store={getItem:()=>raw,setItem:(_,value)=>{raw=value}}
    const career=nextCaptain(loadCaptain(store).career,'survey')
    const {state:s}=prepareDeparture(career,true)
    function advance(t){
      while(!s.result&&s.time<t){step(s);respond(s)}
    }
    advance(480)
    order(s,'speed',0)
    advance(550)
    assert.equal(s.battle.career.survey.at,549)
    order(s,'heading',255)
    order(s,'speed',9)
    advance(960)
    assert.ok(order(s,'takeSupplies'))
    if(id==='delivered')order(s,'guide')
    else order(s,'speed',0)
    advance(2700)
    if(id==='delivered'){
      assert.ok(settleCaptain(career,s,port,store).ok)
      assert.ok(endCaptain(loadCaptain(store).career,null,raw,store).ok)
    }else assert.ok(endCaptain(career,s,port,store).ok)
    assert.ok(loadCaptain(store).ended)
    cases.push({id,first:port,ending:raw})
  }
}
const url='http://localhost/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],losses:[],passed:false}

// Check viewport bounds, clipped text and covered controls in each dialog.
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
  if(!frame)return {...screen,text:panel.innerText,storyFocus:document.activeElement.dataset.story}
  return {...screen,titleText:frame.querySelector('h3').innerText,
    stamp:frame.querySelector('.captainDate').innerText,detail:frame.querySelector('p').innerText,second:Number(frame.dataset.second),index:seek.valueAsNumber}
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
      const history=campaignHistory(career)
      await enter('#headlines')
      run.news=await read('news')
      assert.equal(run.news.title,'Final headlines')
      await shot(id+'-headlines')
      const stories=p.locator('#panel button[data-story]')
      const indices=await stories.evaluateAll(nodes=>nodes.map(n=>n.dataset.story))
      const surveyPier=id==='delivered'||id==='aboard'
      assert.equal(indices.length,surveyPier?5:4)
      assert.equal(run.news.storyFocus,indices[0])
      const copy=await stories.allInnerTexts()
      const ferry={Lark:'Lark took Morrow’s passengers',Sable:'Sable takes Morrow’s passengers',none:'No relief vessel available'}
      assert.ok(copy[2].includes(ferry[career.portReport.responder]))
      const outcome={A:'Sable delivers pier supplies',B:'Sable collects island mail',C:'Island mail pickup closes',
        pier:'West Pier pickup closes',mail:'Island mail pickup closes',sent:'Morrow sailed',missed:'Morrow stayed at Linden Roads'}
      assert.ok(copy[3].includes(surveyPier?'Morrow sailed':outcome[id]))
      if(surveyPier){
        assert.match(run.review.text,/Survey credited on transmission/)
        assert.match(copy[4],/Sable collects pier supplies/)
        assert.match(copy[4],id==='delivered'?/One West Pier assist credited/:/No delivery was credited/)
      }
      if(id==='pier'||id==='mail'){
        assert.match(copy[3],/optional on free patrol/)
        assert.match(run.review.text,/No pickup assigned. Optional pickup closed/)
      }
      const seconds=[89100,1200,career.portReport.at,surveyPier?87900:{A:88164,B:86847,C:87300,pier:87600,mail:87300,sent:87900,missed:87900}[id],87360]
      for(const [j,key] of indices.entries()){
        assert.match(key,/^(0|[1-9]\d*)$/)
        const event=history[Number(key)]
        await stories.nth(j).click()
        const frame=await read('story '+j)
        run.frames.push(frame)
        assert.equal(frame.index,Number(key))
        assert.equal(frame.second,seconds[j])
        assert.equal(frame.second,event.second)
        assert.ok(copy[j].includes(frame.stamp))
        assert.equal(frame.detail,event.detail)
        if(j===3&&id!=='A'&&id!=='B')assert.ok(copy[j].includes(frame.detail))
        assert.equal(frame.titleText,event.title)
        assert.equal(frame.focus,'eventSeek')
        if(!j)await shot(id+'-event')
        if(j===indices.length-1)await shot(id+'-outcome')
        await enter('#backToReview')
        const back=await read('return '+j)
        assert.equal(back.text,run.news.text)
        assert.equal(back.storyFocus,key)
        assert.ok(await stories.nth(j).evaluate(n=>n===document.activeElement))
      }
      await enter('#newsBack')
      const back=await read('review again')
      assert.equal(back.text,run.review.text)
      run.backFocus=back.focus
      assert.equal(back.focus,'headlines')
      await p.reload()
      await enter('#continueCareer')
      await enter('#headlines')
      assert.equal((await read('reload')).text,run.news.text)
      await enter('#newsBack')
      await install(first)
      await enter('#reviewHome')
      await enter('#continueCareer')
      assert.ok(!await p.isVisible('#headlines'))
      await enter('#serviceRecord')
      run.earlier=await p.innerText('#captainReview')
      assert.ok(!await p.isVisible('#headlines'))
      assert.doesNotMatch(run.earlier,/final headlines/i)
      assert.equal(await slot(),first)
      await enter('#portBack')
      if(cases[i+1])await install(cases[i+1].ending)
      await enter('#panel [data-act=home]')
      console.log(width,id,indices,run.backFocus,report.losses.length)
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
