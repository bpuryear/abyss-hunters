// BUILD=/tmp/watch-old.html OUT=/tmp/search-before node tools/watch-search.mjs --baseline
// OUT=results/watch-search node tools/watch-search.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

// Same 03:24 journal as crossing-watch.mjs. Only inspect the visible history.
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const baseline=process.argv.includes('--baseline')
const backBaseline=process.argv.includes('--before-back-keys')
const fixed=process.argv.includes('--fixed-type')
const prior=baseline||fixed||process.argv.includes('--before-return')
const out=process.env.OUT||'results/watch-search'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,backBaseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
try{
  for(const viewport of [{width:1152,height:720},{width:1440,height:900}])for(const scale of baseline?[100]:[100,120]){
    const p=await browser.newPage({viewport,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:fixture}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const run={viewport,scale,states:{}}
    report.runs.push(run)
    const press=k=>p.keyboard.press(k)
    const rows=p.locator('#allLog [data-time]:visible')
    const search=p.locator('#reportSearch[type=search]')
    const slider=p.locator('#logClock')
    const focused=el=>el.evaluate(node=>node===document.activeElement&&node.matches(':focus-visible'))
    const history=()=>rows.evaluateAll(list=>list.map(row=>[Number(row.dataset.time),row.innerText]))
    async function checkHelm(){
      const state=await p.evaluate(()=>({
        clock:document.querySelector('#clock').innerText.split(' ')[0],
        paused:!!document.querySelector('[data-act=pause].active'),
        rate:document.querySelector('[data-rate].active')?.dataset.rate,
        orders:['heading','speed','depth'].map(id=>Number(document.getElementById(id).value)),
        exterior:document.querySelector('#game').classList.contains('exterior')
      }))
      assert.deepEqual(state,{clock:'03:24',paused:true,rate:'1',orders:[36,0,38],exterior:false})
      return state
    }
    async function capture(stage,time,expected){
      const state=await p.evaluate(()=>{
        const q=sel=>document.querySelector(sel),f=document.activeElement
        const close=q('#panel>[data-act=close]'),box=close.getBoundingClientRect()
        return {age:q('#watchAge')?.textContent,reading:q('#watchReading output b').textContent,
          cursor:q('#logClock').getAttribute('aria-valuetext'),back:close.innerText,
          backVisible:box.bottom<=innerHeight&&close.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)),
          focus:f.id||f.getAttribute('aria-label')||f.tagName,
          query:q('#reportSearch')?.value,time:Number(q('#logClock').value),
          height:q('#allLog').clientHeight,scroll:q('#allLog').scrollTop,
          metrics:['#reportSearch','#searchCount','#allLog [data-time]:not([hidden])'].map(sel=>{
            const el=q(sel)
            if(!el)return null
            const {x,y,width,height}=el.getBoundingClientRect()
            return {size:parseFloat(getComputedStyle(el).fontSize),x,y,width,height,
              fits:el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1&&
                x>=0&&y>=0&&x+width<=innerWidth&&y+height<=innerHeight}
          }),
          searchY:q('#reportSearch')?.getBoundingClientRect().y,
          heading:q('#watchHistory h3').innerText}
      })
      state.rows=await history()
      state.helm=await checkHelm()
      run.states[stage]=state
      await p.screenshot({path:out+'/'+viewport.width+'-'+scale+'-'+stage+'.jpg',quality:88})
      assert.equal(state.time,time,stage)
      assert.deepEqual(state.rows,expected,stage)
      if(!prior){
        assert.equal(state.back,backBaseline?'Back to 03:24 · Stay paused':'Close Watch · Stay paused')
        assert.ok(state.backVisible)
        assert.equal(state.reading,time===204?'Now 03:24':'Review 00:12')
        assert.equal(state.age,time===204?'Current depth':'03:12 earlier')
        assert.equal(state.cursor,time===204?'03:24, current':'00:12, 03:12 earlier, patrol held at 03:24')
      }
      if(!baseline){
        const [input,count]=state.metrics
        assert.ok(input.fits&&count.fits,stage+' '+JSON.stringify(state.metrics))
        assert.equal(input.x,run.states.open.metrics[0].x)
        assert.equal(state.height,run.states.open.height)
        for(const [i,px] of [14,12,14].entries()){
          const metric=state.metrics[i]
          if(metric)assert.ok(Math.abs(metric.size-px*(fixed?1:scale/100))<.01,stage+' '+JSON.stringify(metric))
        }
        assert.equal(state.searchY,run.states.open.searchY)
        if(!expected.length)assert.match(await p.innerText('#watchHistory footer'),/Esc to show all/)
      }
      if(state.query)assert.equal(await p.innerText('#searchCount'),expected.length?expected.length+' of '+all.length:'No matches')
    }
    await p.goto(url)
    await p.click('[data-act=settings]')
    await p.selectOption('#scale',String(scale))
    await press('Escape')
    await p.click('[data-act=continueBattle]')
    await p.waitForSelector('[data-act=pause].active')
    if(await p.locator('#game.patrolShell').count()){
      await p.click('#patrolTaskNow')
      assert.match(await p.innerText('#orderDetails'),/Patrol 116:36 left/)
      await p.keyboard.press('Escape')
    }else assert.equal(await p.innerText('#clock'),'03:24 / 120:00')
    await p.mouse.move(1,1)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    await press('k')
    await slider.waitFor()
    assert.ok(await focused(slider))
    const all=await history()
    const visual=all.filter(([,text])=>/^Visual · .* reported$/.test(text))
    assert.deepEqual(visual.map(([time])=>time),[204,120,96,72,12])
    const oldest=visual.at(-1)
    const target=rows.and(p.locator('[data-time="12"]')).filter({hasText:oldest[1]})
    assert.equal(await target.count(),1)
    await capture('open',204,all)
    if(baseline){
      assert.equal(await search.count(),0)
      // Measure the forward keyboard path, not a player's search time.
      run.tabs=0
      while(!await focused(target)&&run.tabs<all.length+10){
        await press('Tab')
        run.tabs++
      }
      assert.ok(await focused(target))
      await press('Enter')
      await capture('oldest',12,all)
    }else{
      await press('/')
      assert.ok(await focused(search))
      async function type(query){
        await press('Control+a')
        await p.keyboard.type(query)
        assert.ok(await focused(search))
        assert.equal(await search.inputValue(),query)
        await checkHelm()
      }
      await type('visual')
      await capture('visual',204,visual)
      await press('Enter')
      assert.ok(await focused(rows.first()))
      assert.equal(await slider.inputValue(),String(visual[0][0]))
      await press('Escape')
      assert.ok(await focused(search))
      assert.equal(await search.inputValue(),'')
      await type('00:12')
      const at12=all.filter(([time])=>time===12)
      await capture('time',204,at12)
      await press('Enter')
      assert.ok(await focused(rows.first()))
      await capture('oldest',12,at12)
      await p.getByRole('button',{name:'Latest',exact:true}).press('Enter')
      assert.ok(await focused(slider))
      assert.equal(await search.inputValue(),'')
      await capture('latest',204,all)
      await press('/')
      const name=oldest[1].split(' · ')[1].replace(/ reported$/,'')
      const mixed=name[0].toLowerCase()+name.slice(1).toUpperCase()
      await type(mixed)
      await capture('name',204,all.filter(([,text])=>text.toLowerCase().includes(name.toLowerCase())))
      assert.equal(await rows.count(),3)
      await press('Enter')
      assert.ok(await focused(rows.first()))
      assert.equal(await slider.inputValue(),'204')
      await press('Escape')
      assert.ok(await focused(search))
      // Include view, Watch, station and pause shortcuts in an unmatched query.
      await type('vk d t q absent')
      await press('Enter')
      assert.ok(await focused(search))
      await capture('none',204,[])
      await press('Escape')
      assert.ok(await focused(search))
      assert.equal(await search.inputValue(),'')
      await capture('cleared',204,all)
    }
    await press('Escape')
    await p.waitForSelector('#panel[open]',{state:'hidden'})
    await p.waitForSelector('#map:visible')
    await checkHelm()
    if(!prior){
      const opener=p.locator('#patrolTaskNow')
      const back=p.locator('#panel>[data-act=close]')
      const fromBack=async()=>{
        await opener.focus()
        await press('k')
        await press('/')
        await p.keyboard.type('00:12')
        await press('Enter')
        assert.ok(await focused(target))
        await press('Tab')
        assert.ok(await focused(back))
      }
      await fromBack()
      await capture('back',12,all.filter(([t])=>t===12))
      await press('/')
      run.slashFromBack=await focused(search)
      if(run.slashFromBack){
        assert.equal(await search.inputValue(),'00:12')
        await press('Enter')
        await press('Tab')
        assert.ok(await focused(back))
      }
      await p.keyboard.down('Escape')
      if(!backBaseline)await p.keyboard.down('Escape')
      await p.keyboard.up('Escape')
      run.openAfterEscape=await p.isVisible('#panel[open]')
      assert.equal(run.slashFromBack,!backBaseline)
      assert.equal(run.openAfterEscape,!backBaseline)
      if(!backBaseline){
        assert.ok(await focused(search))
        assert.equal(await search.inputValue(),'')
        await capture('backCleared',12,all)
        assert.ok(await target.evaluate(el=>{
          const r=el.getBoundingClientRect()
          return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }))
        await press('Escape')
      }
      await p.waitForSelector('#panel[open]',{state:'hidden'})
      await checkHelm()
      assert.ok(await focused(opener))
      await fromBack()
      await p.click('#panelTitle')
      assert.equal(await p.evaluate(()=>document.activeElement.id),'panel')
      await press('Escape')
      run.openAfterTitleEscape=await p.isVisible('#panel[open]')
      assert.equal(run.openAfterTitleEscape,!backBaseline)
      if(!backBaseline){
        assert.ok(await focused(search))
        assert.equal(await search.inputValue(),'')
        assert.equal(await slider.inputValue(),'12')
        await press('Escape')
      }
      await p.waitForSelector('#panel[open]',{state:'hidden'})
      await fromBack()
      await press('Enter')
      await p.waitForSelector('#panel[open]',{state:'hidden'})
      assert.ok(await focused(opener))
      await checkHelm()
      await press('Enter')
      await p.waitForSelector('#orderDetails:visible')
      await press('Escape')
      await p.waitForSelector('#orderDetails:visible',{state:'hidden'})
      await checkHelm()
    }
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),fixture)
    console.log(viewport.width,{reports:all.length,oldest,tabs:run.tabs,listHeight:run.states.open.height})
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
