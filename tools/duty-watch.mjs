import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {captainKey} from '../captain-save.js'
import {clock} from '../operations.js'
import {dutyPairs} from './duty-pairs.mjs'

const baseline=process.argv.includes('--baseline')
const joined=process.argv.includes('--joined')
const concurrent=joined||process.argv.includes("--concurrent")
const out=process.env.OUT||(joined?'results/escort-joined':concurrent?"results/concurrent-duty":"results/duty-watch"),url='http://localhost/play'
const html=await readFile(process.env.BUILD||'dist/Abyss.html')
const hash=x=>createHash('sha256').update(x).digest('hex')
const pairs=concurrent?(await import('./concurrent-pairs.mjs')).concurrentPairs(joined):dutyPairs()
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--mute-audio']})
const report={sha256:hash(html),browser:browser.version(),runs:[],errors:[]}
if(joined)report.baseline=baseline
async function run({seed,transfer,time,date,before,after},small){
  const camera=small&&!concurrent
  const width=small?1440:1920,height=small?900:1080,scale=small?120:100
  const name=[seed,joined?'joined':transfer?'transfer':'retained',camera?'camera':small?'laptop':'chart'].join('-')
  const row={name,width,height,scale,date,time,before:hash(before)}
  report.runs.push(row)
  const p=await browser.newPage({viewport:{width,height},offline:true,storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:[{name:captainKey,value:before},{name:'options',value:JSON.stringify({scale,muted:true,reduceMotion:true})}]}
  ]}})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body:html,contentType:'text/html'}):r.abort())
  const use=q=>p.locator(q+':visible').press('Enter'),press=k=>p.keyboard.press(k)
  const raw=()=>p.evaluate(key=>localStorage.getItem(key),captainKey)
  const entry=p.locator('#allLog [data-time="'+time+'"]').filter({hasText:'Tern'})
  try{
    const start=new Date('2026-01-01')
    await p.clock.install({time:start})
    await p.goto(url)
    await p.clock.pauseAt(new Date(+start+60000))
    await use('#continueCareer')
    assert.equal(await p.innerText('#clock'),clock(time-1))
    if(camera){
      await use(await p.isVisible('#cameraToggle')?'#cameraToggle':'#chartTools')
      await use('[data-act=foeCam]')
      await p.waitForSelector('#game.exterior #sea:visible')
      await p.clock.fastForward(100)
      assert.match(await p.innerText('#watch'),/Tern/i)
    }
    await use('[data-act=pause]')
    await p.clock.fastForward(1000)
    if(!await p.isVisible('[data-act=pause].active'))await use('[data-act=pause]')
    assert.equal(await p.innerText('#clock'),clock(time))
    if(camera)assert.match(await p.innerText('#watch'),/At anchor/i)
    await press('k')
    await p.waitForSelector('#allLog:visible')
    row.line=await entry.innerText()
    console.log(name,row.line)
    if(joined)assert.match(row.line,/Tern has joined Petrel on patrol/)
    else if(concurrent)assert.match(row.line,transfer?/Kelda reached port.*sail for Petrel/:/still escorting Kelda.*continues alone/)
    else assert.match(row.line,transfer?/temporary duty with Petrel.*vacant/:/No escort was available for Petrel/)
    assert.ok(await entry.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().bottom<=el.parentElement.getBoundingClientRect().bottom+1))
    await p.screenshot({path:out+'/'+name+'.jpg',quality:88})
    const query=joined?'joined Petrel':concurrent?(transfer?'sail for Petrel':'continues alone'):transfer?'vacant':'available for Petrel'
    async function compact(stage){
      const panel=await p.locator('#panel').boundingBox()
      const side=panel.x+panel.width/2<width/2?'left':'right'
      const boxes={},overlaps=[]
      for(const selector of ['#helm','#boatBar','#helm .helmIdentity','#headingEdit','#speedEdit','#depthEdit','#top .timer','#top .stations','#chartTools','#mastBank']){
        const box=await p.locator(selector).boundingBox()
        assert.ok(box,selector)
        boxes[selector]=box
        if(panel.x<box.x+box.width&&box.x<panel.x+panel.width&&
           panel.y<box.y+box.height&&box.y<panel.y+panel.height)overlaps.push(selector)
      }
      const reportBox=await entry.boundingBox()
      const list=await p.locator('#allLog').boundingBox()
      row[stage]={side,panel,boxes,overlaps,reportBox,list}
      assert.ok(await entry.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1))
      for(const box of [panel,list]){
        assert.ok(reportBox.y>=box.y-1&&reportBox.y+reportBox.height<=box.y+box.height+1)
      }
      assert.ok(panel.x>=0&&panel.x+panel.width<=width&&panel.y>=0&&panel.y+panel.height<=height)
      assert.equal(await p.innerText('[data-log-edge]'),side==='left'?'Move right':'Move left')
      if(!baseline)assert.deepEqual(overlaps,[],name+' '+stage)
    }
    if(joined){
      await compact('default')
      if(!baseline)assert.equal(row.default.side,'left')
      await use('[data-log-edge]')
      await p.clock.fastForward(500)
      await p.screenshot({path:out+'/'+name+'-moved.jpg',quality:88})
      await compact('moved')
      assert.notEqual(row.default.side,row.moved.side)
    }
    await p.fill('#reportSearch',query)
    assert.equal(await p.locator('#allLog [data-time]:visible').count(),1)
    if(joined){
      for(const stage of ['expanded','compact']){
        await use('[data-log-size]')
        await p.clock.fastForward(500)
        await p.screenshot({path:out+'/'+name+'-'+stage+'.jpg',quality:88})
        assert.equal(await p.innerText('[data-log-size]'),stage==='expanded'?'Compact':'Expand')
        assert.equal(await p.inputValue('#reportSearch'),query)
        assert.equal(await p.locator('#allLog [data-time]:visible').count(),1)
        assert.ok(await entry.isVisible())
        if(stage==='expanded')row.expanded=await p.locator('#panel').boundingBox()
      }
      await compact('compact')
      assert.ok(row.expanded.width>row.moved.panel.width)
      assert.equal(row.compact.panel.width,row.moved.panel.width)
      assert.equal(row.compact.side,row.moved.side)
      row.filter=query
      await p.focus('#reportSearch')
    }
    await press('Escape')
    await press('Escape')
    if(concurrent){
      assert.match(await p.innerText('#helm .helmIdentity'),/^Sable · Manual$/i)
      row.helm={}
      for(const id of ['headingEdit','speedEdit','depthEdit','ownSystems','ownWeapons']){
        const button=p.locator('#'+id)
        await button.click({trial:true,timeout:5000})
        row.helm[id]=await button.boundingBox()
      }
    }
    await press('Escape')
    await use('[data-act=leaveCareer]')
    await use('[data-act=saveCaptainExit]')
    await p.waitForSelector('#continueCareer:visible')
    assert.equal(await raw(),after)
    row.after=hash(after)
    await p.reload()
    await use('#continueCareer')
    await press('k')
    assert.equal(await entry.innerText(),row.line)
    assert.equal(await raw(),after)
    row.restored=true
  }catch(e){
    await p.screenshot({path:out+'/'+name+'-failure.jpg'})
    throw e
  }finally{await p.close()}
}
try{
  for(const pair of pairs)for(const camera of [false,true])await run(pair,camera)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
