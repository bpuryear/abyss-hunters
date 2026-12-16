// Compare the review screens from one recorded first return. For live helm play see captain-survey.mjs.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey,loadCaptain,nextCaptain,endCaptain,stayCaptain} from '../captain-save.js'
import {startCareerPatrol} from '../captain-patrol.js'
import {order,step} from '../sim.js'
import {respond} from '../combat-watch.js'

const out=process.env.OUT||'results/captain-passage'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const {port}=JSON.parse(await readFile(new URL('../docs/evidence/morrow-history/report.json',import.meta.url)))
function ending(choice){
  let raw=port
  const storage={getItem:()=>raw,setItem:(k,v)=>{raw=v}}
  const first=loadCaptain(storage).career
  if(choice==='stay'){
    assert.ok(stayCaptain(first,port,storage).ok)
    assert.ok(endCaptain(loadCaptain(storage).career,null,raw,storage).ok)
  }else{
    const mission=['sent','missed'].includes(choice)?'survey':choice
    const career=nextCaptain(first,mission),s=startCareerPatrol(mission,false,8,true)
    if(choice==='sent')order(s,'heading',22)
    else order(s,'speed',0)
    while(!s.result&&s.time<2700){
      if(choice==='sent'&&s.time===480)order(s,'speed',0)
      step(s)
      respond(s)
    }
    assert.ok(endCaptain(career,s,raw,storage).ok)
  }
  assert.deepEqual(loadCaptain(storage).career.portReport,first.portReport)
  return raw
}

await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const url='http://localhost/play'
const report={browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),port,runs:[],errors:[]}
try{
  for(const [width,height,scale] of [[1440,900,120],[1920,1080,100]]){
    for(const choice of ['missed','sent','explore','replacement','stay']){
      const raw=ending(choice)
      const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
        {origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({scale})},{name:captainKey,value:raw}]}
      ]}})
      p.on('pageerror',e=>report.errors.push(e.message))
      await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
      await p.goto(url)
      await p.locator('#continueCareer').press('Enter')
      const text=await p.innerText('#captainReview')
      assert.match(text,/passengers were still waiting when Sable returned/)
      assert.doesNotMatch(text,/request remains open/)
      const totals=await p.locator('#reviewTotals').evaluate(el=>({...el.dataset}))
      assert.equal(totals.assisted,'0')
      assert.equal(totals.completed,choice==='sent'?'1':'0')
      assert.ok(text.includes(choice==='sent'?'19 June · 06:39 UTC · Morrow cleared West':'19 June · 06:25 UTC · Morrow stayed at Linden Roads'))
      const box=await p.locator('#reviewHome').boundingBox()
      assert.ok(box.y+box.height<=height)
      await p.screenshot({path:out+'/'+width+'-'+choice+'.jpg',quality:90})
      await p.locator('#openTimeline').press('Enter')
      const events=[]
      while(true){
        const frame=p.locator('#eventFrame')
        if(await frame.getAttribute('data-second')==='87900')events.push(await frame.innerText())
        if(await p.locator('#nextEvent').isDisabled())break
        await p.locator('#nextEvent').press('Enter')
      }
      assert.equal(events.length,1)
      assert.ok(events[0].includes(choice==='sent'?'Morrow sailed':'Morrow stayed at Linden Roads'))
      report.runs.push({choice,width,height,scale,raw,text,totals,departure:events[0]})
      await p.close()
    }
  }
  assert.deepEqual(report.errors,[])
  await writeFile(out+'/comparison.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
