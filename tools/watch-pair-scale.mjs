// OUT=results/watch-pair-scale node tools/watch-pair-scale.mjs
// BUILD=previous.html OUT=/tmp/watch-scale-before node tools/watch-pair-scale.mjs --baseline
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

// Same recorded 01:07 checkpoint as watch-pair.mjs.
const fixture='docs/evidence/core85/checkpoint85.txt'
const [,seed,,inputs]=JSON.parse(await readFile(fixture,'utf8'))
const raw=JSON.stringify([52,seed,67,inputs.filter(row=>row[0]===0),2558445550])
const short=process.argv.includes('--short')
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/watch-pair-scale'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={short,baseline,fixture,scale:120,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],losses:[]}
try{
  for(const [width,height] of short?[[760,600],[800,600],[960,540],[900,480],[1024,600],[1152,648]]:[[1152,720],[1440,900]]){
    const viewport={width,height}
    const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:raw}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const run={viewport,stages:{}}
    report.runs.push(run)
    const press=k=>p.keyboard.press(k)
    const search=p.locator('#reportSearch')
    const rows=p.locator('#allLog [data-time]:visible')
    const names=['Review 00:36 Tern inbound · West exit.','Review 00:36 Petrel · Damaged.']
    async function capture(stage,focus,time,filtered){
      const state=await p.evaluate(()=>{
        const q=s=>document.querySelector(s)
        function measure(el){
          const {left,top,right,bottom}=el.getBoundingClientRect()
          const style=getComputedStyle(el)
          const exposed=[left+2,right-2].every(x=>[top+2,bottom-2].every(y=>el.contains(document.elementFromPoint(x,y))))
          return {box:[left,top,right,bottom],px:parseFloat(style.fontSize),exposed,
            fits:el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1}
        }
        const f=document.activeElement,style=getComputedStyle(f)
        const pair=[...document.querySelectorAll('#allLog [data-time="36"]')]
        return {clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
          rate:q('[data-rate].active').dataset.rate,helm:['heading','speed','depth'].map(id=>q('#'+id).value),
          time:Number(q('#logClock').value),query:q('#reportSearch').value,
          heading:q('#watchHistory h3').innerText,count:q('#searchCount').innerText,
          focus:f.id||f.getAttribute('aria-label'),ring:f.matches(':focus-visible')&&
            (parseFloat(style.outlineWidth)>0||style.boxShadow!=='none'),
          clips:getComputedStyle(q('#watchHistory')).overflowX!=='visible',
          searchGutter:q('#watchHistory').getBoundingClientRect().right-q('#reportSearch').getBoundingClientRect().right,
          back:measure(q('#panel>[data-act=close]')),footer:measure(q('#watchHistory footer')),
          field:measure(q('#reportSearch')),status:measure(q('#searchCount')),title:measure(q('#watchHistory h3')),
          listHeight:q('#allLog').getBoundingClientRect().height,
          results:pair.map(row=>({...measure(row),name:row.getAttribute('aria-label')}))}
      })
      run.stages[stage]=state
      const id=width+'-'+stage
      await p.screenshot({path:out+'/'+id+'.jpg',quality:88})
      assert.match(state.clock,/^01:07/)
      assert.ok(state.paused&&state.rate==='1')
      assert.deepEqual(state.helm,run.stages.open.helm)
      assert.equal(state.time,time,id)
      assert.equal(state.focus,focus,id)
      assert.equal(state.query,filtered?'00:36':'',id)
      assert.equal(await rows.count(),filtered?2:4)
      assert.deepEqual(state.results.map(row=>row.name),names)
      if(filtered)assert.match(state.count,/^2 of 4$/i)
      if(time===36)assert.match(state.heading,/Reports\s*·\s*2 at 00:36/i)
      if(focus==='reportSearch'&&state.searchGutter<4&&state.clips)report.losses.push(id+' search outline clipped')
      if(!state.ring)report.losses.push(id+' focus outline')
      for(const [label,el] of Object.entries({back:state.back,footer:state.footer,field:state.field,status:state.status,title:state.title,
        tern:state.results[0],petrel:state.results[1]})){
        if(!el.exposed||!el.fits)report.losses.push(id+' clipped '+label)
      }
      const start=run.stages.open
      const moved=(a,b)=>a.some((v,i)=>Math.abs(v-b[i])>1)
      if(moved(state.field.box,start.field.box))report.losses.push(id+' search moved')
      if(Math.abs(state.listHeight-start.listHeight)>1)report.losses.push(id+' list resized')
      if(state.results.some((row,i)=>moved(row.box,start.results[i].box)))report.losses.push(id+' results moved')
    }
    await p.goto(url)
    await p.click('[data-act=settings]:visible')
    await p.selectOption('#scale','120')
    assert.equal(await p.inputValue('#scale'),'120')
    await press('Escape')
    await p.click('[data-act=continueBattle]')
    await p.waitForSelector('[data-act=pause].active')
    await p.mouse.move(1,1)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),19.2)
    await press('k')
    await search.waitFor()
    await capture('open','logClock',67,false)
    await press('/')
    assert.ok(await search.evaluate(el=>el===document.activeElement))
    await p.keyboard.type('00:36')
    await capture('filtered','reportSearch',67,true)
    await press('Enter')
    await capture('tern',names[0],36,true)
    await press('Tab')
    await press('Space')
    await capture('petrel',names[1],36,true)
    await press('Escape')
    await capture('cleared','reportSearch',36,false)
    if(short&&!baseline&&width===900){
      run.resize=[]
      const plot=p.locator('#depthRecord svg')
      for(const [h,wide] of [[720,false],[480,false],[480,true],[480,false]]){
        await p.setViewportSize({width,height:h})
        if(wide!==(await p.getAttribute('#watchHistory','data-side')==='wide'))await p.click('[data-log-size]')
        const expected='0 0 '+(wide?720:440)+' '+(h===480?94:126)
        await p.waitForFunction(v=>document.querySelector('#depthRecord svg').getAttribute('viewBox')===v,expected)
        assert.equal(await p.inputValue('#logClock'),'36')
        await p.locator('#logClock').press('End')
        const point=await plot.evaluate(svg=>{
          const {left,right}=svg.dataset
          const x=Number(left)+(right-left)*36/67
          const pos=new DOMPoint(x,40).matrixTransform(svg.getScreenCTM())
          return {x:pos.x,y:pos.y}
        })
        await p.mouse.click(point.x,point.y)
        assert.equal(await p.inputValue('#logClock'),'36')
        assert.equal(await p.innerText('#clock').then(t=>t.slice(0,5)),'01:07')
        run.resize.push({h,wide,expected,point})
      }
      await p.click('#panel>[data-act=close]')
    }else await press('Escape')
    await p.waitForSelector('#panel[open]',{state:'hidden'})
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw)
    console.log(viewport,run.stages.tern.count,run.stages.tern.field.box,report.losses.filter(s=>s.startsWith(String(width))))
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  if(!baseline)assert.deepEqual(report.losses,[])
  report.passed=!report.losses.length
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
