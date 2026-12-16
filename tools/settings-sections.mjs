// BUILD=/tmp/settings-before.html OUT=/tmp/settings-old node tools/settings-sections.mjs --baseline
// OUT=results/settings-sections node tools/settings-sections.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
// --baseline covers the original dialog and both five-section menus before Quick tips.
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/settings-sections'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Title and pause Settings at 1440×900. Keyboard section navigation, preference persistence, unchanged patrol.',
  stages:{},losses:[],errors:[]}

const sections=['controls','display','audio','accessibility','help']
const bindings=['bind-pause','bind-view','bind-log','bind-rate']
const p=await browser.newPage({viewport:{width:1440,height:900},storageState:{cookies:[],origins:[
  {origin:new URL(url).origin,localStorage:[{name:key,value:fixture}]}
]}})
p.on('pageerror',e=>report.errors.push(e.message))
await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
const press=k=>p.keyboard.press(k)
const check=(ok,msg)=>{if(!ok)report.losses.push(msg)}
async function capture(stage,section){
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  const state=report.stages[stage]=await p.evaluate(({section,sections})=>{
    const q=sel=>document.querySelector(sel),panel=q('#panel'),f=document.activeElement
    const target=q('#settings-'+section)
    function visible(el){
      if(!el?.checkVisibility({visibilityProperty:true}))return false
      const {left,right,top,bottom}=el.getBoundingClientRect()
      return [left+3,right-3].every(x=>[top+3,bottom-3].every(y=>el.contains(document.elementFromPoint(x,y))))
    }
    const heading=target?.querySelector('h2,h3,h4')||target,scroll=q('#settingsScroll')||panel
    return {focus:f.id||f.dataset.section||f.dataset.act||f.tagName,ring:f.matches(':focus-visible'),
      links:[...panel.querySelectorAll('button[data-section]')].map(el=>el.dataset.section),
      sections:sections.filter(id=>q('#settings-'+id)?.checkVisibility()),
      targetFocused:!!target?.contains(f),headingVisible:visible(heading),heading:heading?.innerText.split('\n')[0],
      scroll:scroll.scrollTop,overflow:Math.max(panel.scrollWidth-panel.clientWidth,scroll.scrollWidth-scroll.clientWidth),
      current:q('[data-section][aria-current]')?.dataset.section,automaticDisabled:q('#followHits')?.disabled,
      label:q('#volumeLevel')?.innerText,preview:visible(q('#sampleCaption')),sample:q('#sampleCaption')?.checkVisibility(),
      sampleText:q('#sampleCaption')?.innerText,
      values:{quality:q('#quality')?.value,volume:q('#volume')?.value,scale:q('#scale')?.value,
        captions:q('#captions')?.checked,highContrast:q('#highContrast')?.checked,reduceMotion:q('#reduceMotion')?.checked},
      root:document.documentElement.className,font:parseFloat(getComputedStyle(document.documentElement).fontSize),
      game:q('#game').hidden?null:{clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
        rate:q('[data-rate].active').dataset.rate,orders:['heading','speed','depth'].map(id=>+q('#'+id).value)}}
  },{section,sections})
  state.values.shortcuts=await p.locator('#settings-controls select').evaluateAll(els=>Object.fromEntries(els.map(el=>[el.id,el.value])))
  await p.screenshot({path:out+'/'+stage+'.jpg',quality:90})
  check(!state.overflow,stage+' horizontal overflow')
  if(section){
    check(state.targetFocused&&state.ring,stage+' focus did not enter section')
    check(state.current===section,stage+' current section marker')
    check(state.headingVisible,stage+' heading clipped')
    check(state.sections.length===5,stage+' sections not on one page')
  }
  if(state.game)assert.deepEqual(state.game,{clock:'03:24',paused:true,rate:'1',orders:[36,0,38]})
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),fixture)
  console.log(stage,state.focus,state.headingVisible,state.scroll)
  return state
}
async function jump(mode,id){
  const button=p.locator('#panel button[data-section='+id+']')
  for(let i=0;i<20&&!await p.evaluate(()=>document.activeElement.dataset.section);i++)await press('Shift+Tab')
  for(let i=0;i<5&&!await button.evaluate(el=>el===document.activeElement);i++)await press('ArrowDown')
  assert.ok(await button.evaluate(el=>el===document.activeElement))
  await press('Enter')
  return capture(mode+'-'+id,id)
}
try{
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.mouse.move(1,1)
  const title=()=>p.locator('#home [data-act=settings]').press('Enter')
  await title()
  const initial=await capture('title')
  check(initial.links.join()===sections.join(),'Missing section navigation')
  check(initial.values.highContrast===false&&initial.values.reduceMotion===false,'Missing accessibility checkboxes or unexpected defaults')
  const sectioned=!baseline||initial.links.length>0
  if(sectioned){
    assert.deepEqual(initial.links,sections)
    const hasKeys=!baseline||Object.keys(initial.values.shortcuts).length>0
    if(hasKeys)assert.deepEqual(Object.keys(initial.values.shortcuts),bindings)
    report.tabOrder=[]
    async function focusAt(id){
      const state=await p.evaluate(()=>{
        const el=document.activeElement
        return {focus:el.id||el.dataset.section||el.dataset.act,section:el.closest('section')?.id,
          current:document.querySelector('[data-section][aria-current]').getAttribute('aria-controls'),
          tag:el.tagName,ring:el.matches(':focus-visible')}
      })
      report.tabOrder.push(state)
      assert.equal(state.focus,id)
      assert.ok(state.ring,id+' keyboard focus')
      if(state.section)assert.equal(state.current,state.section,id)
      if(bindings.includes(id))assert.equal(state.tag,'SELECT')
      if(sections.includes(id)||['resetKeys','replayTips','close'].includes(id))assert.equal(state.tag,'BUTTON')
      if(id==='replayTips')assert.equal(state.section,'settings-help')
    }
    for(const id of sections){
      if(id!==sections[0])await press('Tab')
      await focusAt(id)
    }
    await jump('title','controls')
    const keys=hasKeys?[...bindings,'resetKeys']:[]
    const help=baseline?[]:['replayTips']
    for(const id of [...keys,'assist','convoyStops','quality','followHits','statsOn','volume','muted','scale','highContrast','reduceMotion','captions',...help,'close']){
      await press('Tab')
      await focusAt(id)
    }
    await jump('title','display')
  }
  await p.selectOption('#quality','economy')
  if(sectioned)await jump('title','audio')
  await p.locator('#volume').press('ArrowLeft')
  if(sectioned)await p.check('#muted')
  if(sectioned)await jump('title','accessibility')
  await p.selectOption('#scale','120')
  if(sectioned){
    for(const id of ['highContrast','reduceMotion'])await p.locator('#'+id).press('Space')
    const enabled=await capture('enabled')
    assert.equal(enabled.values.captions,false)
    assert.equal(enabled.sample,false)
    await press('Tab')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'captions')
    await press('Space')
    const captions=await capture('captions')
    assert.ok(captions.values.captions&&captions.sample)
    assert.match(captions.sampleText,/Crew.*Order acknowledged/i)
    if(!captions.preview){
      const box=await p.locator('#settingsScroll').boundingBox()
      await p.mouse.move(box.x+box.width/2,box.y+box.height/2)
      await p.mouse.wheel(0,145)
      await p.waitForFunction(()=>{
        const el=document.querySelector('#sampleCaption'),r=el.getBoundingClientRect()
        return r.bottom<=document.querySelector('#settingsScroll').getBoundingClientRect().bottom
      })
    }
    assert.ok((await capture('preview')).preview)
    await jump('title','help')
  }
  const changed=await capture('changed')
  assert.equal(changed.font,19.2)
  assert.equal(changed.values.quality,'economy')
  assert.equal(+changed.values.volume,+initial.values.volume-1)
  if(sectioned){
    assert.ok(changed.values.highContrast&&changed.values.reduceMotion)
    assert.ok(changed.automaticDisabled)
    assert.equal(changed.label,changed.values.volume+'%')
    for(const name of ['highContrast','reduceMotion'])assert.ok(changed.root.split(' ').includes(name))
  }
  await press('Escape')
  await p.waitForSelector('#panel',{state:'hidden'})
  await p.reload()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await title()
  const restored=await capture('reloaded')
  assert.deepEqual(restored.values,changed.values)
  assert.equal(restored.font,19.2)
  assert.equal(restored.root,changed.root)
  if(sectioned)assert.ok(restored.sample)
  await press('Escape')
  await p.waitForSelector('#panel',{state:'hidden'})
  await p.click('[data-act=continueBattle]:visible')
  await p.waitForSelector('#game.patrolShell #map:visible')
  await press('Escape')
  await p.locator('#panel [data-act=settings]').press('Enter')
  const paused=await capture('pause')
  assert.deepEqual(paused.values,changed.values)
  if(sectioned)for(const id of sections)await jump('pause',id)
  await press('Escape')
  await p.waitForSelector('#panel [data-act=saveLoad]:visible')
  const back=await capture('returned')
  assert.equal(back.focus,'settings')
  if(sectioned){
    await press('Escape')
    await p.mouse.click(965,435)
    await p.click('#detourPreview [data-act=confirmHeading]')
    await p.waitForSelector('#crewCaption:visible',{timeout:4000})
    report.cue=await p.innerText('#crewCaption')
    assert.equal(report.cue,'Crew · Order acknowledged')
    await p.screenshot({path:out+'/crew.jpg',quality:90})
    await p.waitForFunction(()=>!document.querySelector('#crewCaption').textContent,{},{timeout:5000})
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),fixture)
  }
  assert.deepEqual(report.errors,[])
  report.passed=report.losses.length===0
  if(sectioned)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
