// BUILD=/tmp/title-before.html OUT=/tmp/title-old node tools/title-navigation.mjs --baseline
// OUT=results/title-navigation node tools/title-navigation.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/title-navigation'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Offline title. Count visible nav buttons and measure brief and button bounds in CSS pixels.',
  runs:[],losses:[],errors:[]}

function measure(){
  const nav=document.querySelector('#home nav'),brief=nav.querySelector('.menuBrief')
  const id=el=>el.id||el.dataset.act||el.tagName
  const box=el=>{
    const {left,right,top,bottom}=el.getBoundingClientRect()
    return {left,right,top,bottom}
  }
  const actions=[...nav.querySelectorAll('button')].filter(el=>el.checkVisibility({visibilityProperty:true,opacityProperty:true})).map(el=>({
    id:id(el),label:el.textContent.trim(),...box(el)
  }))
  const issues=[]
  const bounds=(r,name)=>{
    if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||r.right<=r.left||r.bottom<=r.top)
      issues.push(name+' outside viewport')
  }
  const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
  const rect=box(brief)
  bounds(rect,'brief')
  if(!brief.innerText.trim())issues.push('empty brief')
  for(const el of brief.children){
    if(!el.checkVisibility({visibilityProperty:true})||!el.innerText.trim())continue
    const range=document.createRange()
    range.selectNodeContents(el)
    for(const r of range.getClientRects()){
      bounds(r,el.id)
      if(r.left<rect.left-1||r.right>rect.right+1||r.top<rect.top-1||r.bottom>rect.bottom+1)
        issues.push(el.id+' outside brief')
    }
  }
  for(const [i,a] of actions.entries()){
    bounds(a,a.id)
    if(overlap(a,rect))issues.push(a.id+' overlaps brief')
    for(const b of actions.slice(i+1))if(overlap(a,b))issues.push(a.id+' overlaps '+b.id)
  }
  return {count:actions.length,actions,focus:id(document.activeElement),brief:brief.innerText,rect,issues}
}

const cases={fresh:[null,null],manual:[fixture,null],backup:['broken',fixture],corrupt:['broken',null]}
try{
  for(const [width,height,scale] of [[1280,720,100],[960,600,100],[1152,720,120]]){
    const run={width,height,scale,stages:{}}
    report.runs.push(run)
    for(const [mode,slots] of Object.entries(cases)){
      const context=await browser.newContext({viewport:{width,height}})
      const p=await context.newPage()
      p.on('pageerror',e=>report.errors.push(e.message))
      await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
      const press=k=>p.keyboard.press(k)
      const nav=p.locator('#home nav')
      const resume=nav.locator('[data-act=continueBattle]')
      const ax=await context.newCDPSession(p)
      async function capture(stage){
        const s=run.stages[stage]=await p.evaluate(measure)
        if(!baseline&&s.actions.some(a=>a.id==='continueBattle'&&a.label==='Continue')){
          const {nodes}=await ax.send('Accessibility.getFullAXTree')
          const button=nodes.find(n=>n.role.value==='button'&&n.name?.value==='Continue')
          const description=s.description=button.description?.value
          assert.ok(description?.startsWith(s.brief.startsWith('Backup')?'Backup.':'Manual save.'),description)
          assert.match(description,/03:24 elapsed.*Assignment due 22:00/)
          const notice=await p.innerText('#backupNotice')
          if(notice)assert.ok(description.includes(notice))
          else assert.doesNotMatch(description,/damaged|Unsupported|integrity check failed|No checkpoint/)
        }
        await p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:88})
        for(const issue of s.issues)report.losses.push({width,stage,issue})
        return s
      }
      await p.addInitScript(({key,slots,scale})=>{
        sessionStorage.clear()
        localStorage.clear()
        localStorage.setItem('options',JSON.stringify({scale}))
        slots.forEach((v,i)=>{if(v)localStorage.setItem(key+(i?'.backup':''),v)})
      },{key,slots,scale})
      await p.goto(url)
      await nav.waitFor()
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
      if(mode!=='fresh')await resume.focus()
      const s=await capture(mode)
      console.log(width,mode,s.count,s.issues)
      if(baseline){
        if(mode==='fresh'&&s.count!==4)report.losses.push({width,stage:mode,issue:s.count+' visible actions'})
        await context.close()
        continue
      }
      if(mode==='fresh'){
        assert.deepEqual(s.actions.map(a=>a.id),['newPatrol','campaignMenu','referenceMenu','settings'])
        assert.deepEqual(s.actions.map(a=>a.label),['New patrol','Campaign','Reference','Settings'])
        await press('Enter')
        const patrol=await capture('patrol')
        for(const [id,text] of [['ocean','Quick'],['planner','Custom'],['training','Training']])
          assert.ok(patrol.actions.some(a=>a.id===id&&a.label.includes(text)),id)
        await press('ArrowDown')
        assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'planner')
        await press('ArrowUp')
        assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'ocean')
        await press('ArrowDown')
        await press('ArrowDown')
        assert.equal(await p.evaluate(()=>document.activeElement.id),'training')
        await press('ArrowRight')
        const training=await capture('training')
        assert.ok(training.actions.some(a=>a.id==='single'))
        await press('Escape')
        assert.equal(await p.evaluate(()=>document.activeElement.id),'training')
        await press('Escape')
        assert.equal(await p.evaluate(()=>document.activeElement.id),'newPatrol')
        for(const [id,child] of [['campaignMenu','campaign'],['referenceMenu','periods']]){
          await press('ArrowDown')
          assert.equal(await p.evaluate(()=>document.activeElement.id),id)
          await press('ArrowRight')
          const sub=await capture(id)
          assert.ok(sub.actions.some(a=>a.id===child))
          if(id==='campaignMenu')await press('ArrowLeft')
          else await nav.locator('#titleBack').click()
          assert.equal(await p.evaluate(()=>document.activeElement.id),id)
        }
        await press('ArrowDown')
        assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'settings')
        await press('Enter')
        await p.waitForSelector('#scale:visible')
        await press('Escape')
        await p.waitForSelector('#panel',{state:'hidden'})
      }else{
        assert.equal(s.count,5)
        const label=s.actions.find(a=>a.id==='continueBattle').label
        if(mode==='corrupt')assert.equal(label,'Battle save unavailable')
        else{
          assert.equal(label,'Continue')
          assert.match(s.brief,mode==='manual'?/Manual save/:/Backup/)
          assert.match(s.brief,/03:24/)
        }
        if(mode==='backup'){
          const notice='Manual save · Checkpoint data is damaged.'
          assert.ok(s.brief.includes(notice))
          assert.match(s.brief,/Assignment due 22:00/)
          await press('ArrowDown')
          assert.equal(await p.isVisible('#backupNotice'),false)
          await press('ArrowUp')
          assert.ok(await resume.evaluate(el=>el===document.activeElement))
          assert.equal(await p.innerText('#backupNotice'),notice)
          if(width===1280){
            // Change only this isolated browser context's primary from a second tab.
            const writer=await p.context().newPage()
            await writer.route(url,r=>r.fulfill({body:'<title>Save writer</title>',contentType:'text/html'}))
            await writer.goto(url)
            for(const [stage,value,reason] of [
              ['unsupported','[999,0,0,[],0]','Unsupported checkpoint version.'],
              ['checksum',fixture.replace('232933716','0'),'Checkpoint integrity check failed.'],
              ['missing',null,'No checkpoint found.'],
              ['repaired',fixture,''],
              ['damaged',slots[0],'Checkpoint data is damaged.']
            ]){
              await writer.evaluate(([k,v])=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v),[key,value])
              const text=reason?'Manual save · '+reason:''
              await p.waitForFunction(t=>document.querySelector('#backupNotice').textContent===t,text)
              const changed=await capture(stage)
              assert.equal(changed.focus,'continueBattle')
              assert.ok(changed.brief.startsWith(reason?'Backup':'Manual save'))
              assert.equal(await p.isVisible('#backupNotice'),!!reason)
              if(reason)assert.ok(changed.brief.includes(text))
              assert.match(changed.brief,/Assignment due 22:00/)
            }
            await writer.close()
          }
        }else assert.equal(await p.isVisible('#backupNotice'),false)
        await press('Enter')
        if(mode==='corrupt'){
          await p.waitForSelector('#panel[open]')
          assert.match(await p.innerText('#panel'),/unavailable/i)
          assert.match(await p.innerText('#panel'),/Checkpoint data is damaged/)
          await press('Escape')
        }else{
          await p.waitForSelector('#game [data-act=pause].active')
          assert.match(await p.innerText('#clock'),/^03:24/)
          await p.waitForSelector('#map:visible')
        }
        assert.deepEqual(await p.evaluate(key=>[localStorage.getItem(key),localStorage.getItem(key+'.backup')],key),slots)
      }
      await context.close()
    }
  }
  assert.deepEqual(report.errors,[])
  report.passed=report.losses.length===0
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
