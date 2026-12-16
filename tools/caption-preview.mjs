import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const baseline=process.argv.includes('--baseline'),out=process.env.OUT||'results/caption-preview'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
try{
  for(const [width,height] of [[1280,720],[1440,900],[1920,1080]]){
    const options={muted:true,scale:120,reduceMotion:true,highContrast:width===1440}
    const run={width,height,options,steps:[]}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:fixture},{name:'options',value:JSON.stringify(options)}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const press=k=>p.keyboard.press(k)
    await p.goto(url)
    const patrol=()=>p.evaluate(()=>({clock:document.querySelector('#clock').innerText,
      paused:!!document.querySelector('[data-act=pause].active'),
      orders:['heading','speed','depth'].map(id=>document.getElementById(id).value)}))
    for(const source of ['title','pause']){
      const fromTitle=source==='title'
      await p.locator((fromTitle?'#home':'#panel')+' [data-act=settings]').press('Enter')
      await p.locator('[data-section=accessibility]').press('Enter')
      for(let i=0;i<4;i++)await press('Tab')
      assert.ok(await p.locator('#captions:focus-visible').count())
      for(const input of ['keyboard','label'])for(const enabled of [true,false]){
        if(input==='keyboard')await press('Space')
        else await p.locator('label:has(#captions)').click({position:{x:35,y:20}})
        const state=await p.evaluate(()=>{
          const q=s=>document.querySelector(s),field=q('#captions'),box=q('#settingsPreview')
          const fits=e=>{
            const r=e.getBoundingClientRect()
            return [r.left+3,r.right-3].every(x=>[r.top+3,r.bottom-3].every(y=>e.contains(document.elementFromPoint(x,y))))
          }
          const saved=JSON.parse(localStorage.options)
          return {checked:field.checked,saved:saved.captions,muted:saved.muted,focus:document.activeElement.id,
            control:fits(field),preview:fits(box),ring:field.matches(':focus-visible'),
            height:box.clientHeight,top:box.getBoundingClientRect().top,sample:q('#sampleCaption').checkVisibility(),
            text:box.innerText,description:q('#captionHelp')?.textContent,linked:field.getAttribute('aria-describedby'),
            overflow:q('#settingsScroll').scrollWidth-q('#settingsScroll').clientWidth}
        })
        run.steps.push({source,input,enabled,...state})
        console.log(width,source,enabled,state.preview,state.control,state.focus)
        if(width===1280&&fromTitle&&input==='keyboard')await p.screenshot({path:out+'/'+(enabled?'on':'off')+'.jpg',quality:88})
        assert.equal(state.focus,'captions')
        assert.ok(state.muted&&state.control&&!state.overflow)
        for(const flag of ['checked','saved','sample'])assert.equal(state[flag],enabled)
        if(!baseline){
          assert.ok(state.preview)
          if(input==='keyboard')assert.ok(state.ring)
          assert.equal(state.height,run.steps[0].height)
          if(!enabled){
            assert.doesNotMatch(state.text,/Captions off/)
            assert.equal(state.top,run.steps.at(-2).top)
          }
          assert.match(state.text,/Preview/)
          assert.match(state.text,/Water 45% · Draining/)
          assert.equal(state.text.includes('Crew · Order acknowledged'),enabled)
          assert.equal(state.linked,'captionHelp')
          assert.match(state.description,/muted/)
        }
      }
      await press('Escape')
      if(fromTitle){
        await p.locator('[data-act=continueBattle]').press('Enter')
        await p.waitForSelector('#game.patrolShell #map:visible')
        run.before=await patrol()
        assert.equal(run.before.clock,'03:24')
        assert.ok(run.before.paused)
        await press('Escape')
      }else{
        assert.ok(await p.locator('#panel [data-act=settings]:focus').count())
        await press('Escape')
        assert.deepEqual(await patrol(),run.before)
      }
    }
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),fixture)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
