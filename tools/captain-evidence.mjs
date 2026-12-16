// BUILD=dist/Abyss.html OUT=results/captain-evidence node tools/captain-evidence.mjs
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'

const out=process.env.OUT||'results/captain-evidence',body=await readFile(process.env.BUILD||'dist/Abyss.html')
const fixture=async path=>JSON.parse(await readFile(new URL('../docs/evidence/'+path,import.meta.url)))
const {runs,port}=await fixture('morrow-passage/comparison.json')
const {cases}=await fixture('service-ledger/report.json')
const a=cases.find(c=>c.id==='A'),b=cases.find(c=>c.id==='B')
const url='http://localhost/play'
const second={
  sent:['Weather report sent',86949],missed:['Survey window closed',87600],
  explore:['Second departure',86400],replacement:['Pier pickup closed',87600],
  delivered:['Return to Faslane',86400+JSON.parse(a.second).career.secondReport.time],
  aboard:['Reykjavík accord',89100]
}
const labels={
  'Weather report sent':'report','Survey window closed':'deadline','Pier pickup closed':'deadline','Second departure':'departure',
  'Reykjavík accord':'accord','Return to Faslane':'return','No relief vessel available':'notice',
  'Lark covered the ferry':'transfer','Passengers aboard':'transfer'
}
const none=['No relief vessel available',900],lark=['Lark covered the ferry',900],sable=['Passengers aboard',451]
function packets(width){
  const group=runs.filter(r=>r.width===width)
  assert.equal(group.length,5)
  return [
    ...group.map(({choice,raw})=>({name:choice,raw,targets:choice==='stay'?[none]:[none,second[choice]]})),
    {name:'earlier',raw:port,targets:[none]},
    {name:'interim',raw:a.second,targets:[lark,second.delivered]},
    {name:'delivered',raw:a.ending,targets:[lark,second.delivered]},
    {name:'aboard',raw:b.ending,targets:[sable,second.aboard]}
  ]
}
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],losses:[],passed:false}

function inspect(panel){
  const frame=panel.querySelector('#eventFrame'),active=document.activeElement
  const style=getComputedStyle(active),issues=[]
  for(const e of panel.querySelectorAll('button,input')){
    const r=e.getBoundingClientRect()
    if(!r.width||!r.height)continue
    if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||
       !e.disabled&&!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||
       e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1)issues.push(e.id)
  }
  if(panel.scrollHeight>panel.clientHeight+1||panel.scrollWidth>panel.clientWidth+1)issues.push('panel overflow')
  const result={focus:active.id,ring:active.matches(':focus-visible')&&style.outlineStyle!=='none'&&
    parseFloat(style.outlineWidth)>0,issues}
  if(!frame)return {...result,text:panel.innerText}
  return {...result,title:frame.querySelector('h3').innerText,second:Number(frame.dataset.second),
    stamp:frame.querySelector('.captainDate').innerText,detail:frame.querySelector('p').innerText,
    position:panel.querySelector('#eventSeek').valueAsNumber}
}
async function play(width,height,scale){
  const list=packets(width)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},
      {name:captainKey,value:list[0].raw}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.setDefaultTimeout(30000)
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const press=k=>p.keyboard.press(k),enter=s=>p.locator(s+':visible').press('Enter')
  const slot=()=>p.evaluate(k=>localStorage.getItem(k),captainKey)
  async function tabTo(id){
    for(let n=0;n<9;n++){
      if(await p.isVisible('#'+id+':focus'))return n
      await press('Tab')
    }
    throw Error('Tab did not reach '+id)
  }
  try{
    await p.goto(url)
    for(const [i,{name,raw,targets}] of list.entries()){
      const {career}=JSON.parse(raw),ended=!!career.ending
      const run={width,height,scale,name,links:[]}
      report.runs.push(run)
      const shot=stage=>p.screenshot({path:out+'/'+width+'-'+name+'-'+stage+'.jpg',quality:87})
      const read=async stage=>{
        const view=await p.locator('#panel[open]').evaluate(inspect)
        if(view.issues.length)report.losses.push({width,name,stage,issues:view.issues})
        assert.equal(await slot(),raw)
        return view
      }
      await enter('#continueCareer')
      if(!ended)await enter('#serviceRecord')
      run.review=await read('review')
      await shot('review')
      assert.equal(await p.locator('.reviewLedger section').count(),targets.length)
      assert.equal(await p.locator('#captainReview [id^=patrolEvent]:visible').count(),targets.length)
      for(const [j,[title,time]] of targets.entries()){
        const source='patrolEvent'+(j+1)
        const link={source,tabs:await tabTo(source),label:await p.innerText('#'+source)}
        assert.equal(link.label,'View '+labels[title])
        run.links.push(link)
        await press('Enter')
        await p.waitForSelector('#eventFrame:visible')
        link.frame=await read(source)
        await shot('event'+(j+1))
        assert.equal(link.frame.focus,'eventSeek')
        assert.equal(await p.innerText('#backToReview'),ended?'Back to ceasefire':'Back to service record')
        assert.equal(link.frame.title,title)
        assert.equal(link.frame.second,time)
        const stamp=new Date(Date.UTC(1984,5,18,6,0,time))
        assert.equal(link.frame.stamp,stamp.getUTCDate()+' June · '+stamp.toISOString().slice(11,19)+' UTC')
        if(!ended){
          await p.locator('#eventSeek').press('End')
          link.last=await read('last')
          await shot('end'+(j+1))
          assert.equal(link.last.second,career.secondReport?86400+career.secondReport.time:career.portReport.time)
          assert.equal(link.last.title,'Return to Faslane')
          assert.ok(await p.isDisabled('#nextEvent'))
          if(!career.secondReport)assert.doesNotMatch(await p.innerText('#eventFrame'),/19 June|accord|second departure/i)
        }
        link.backTabs=await tabTo('backToReview')
        await press('Enter')
        const back=await read('back')
        link.returnFocus=back.focus
        link.visibleRing=back.ring
        assert.equal(back.text,run.review.text)
        assert.equal(back.focus,source)
        assert.ok(back.ring)
        if(!ended||name==='sent')await shot('back'+(j+1))
      }
      console.log(width,name,run.links.map(l=>l.frame.title),report.losses.length)
      if(!ended)await enter('#portBack')
      assert.equal(await slot(),raw)
      // Replace only the test fixture between cases, before the title redraw.
      if(list[i+1])await p.evaluate(([k,v])=>localStorage.setItem(k,v),[captainKey,list[i+1].raw])
      await enter(ended?'#reviewHome':'#panel [data-act=home]')
    }
  }catch(e){
    await p.screenshot({path:out+'/'+width+'-failure.jpg'})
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
