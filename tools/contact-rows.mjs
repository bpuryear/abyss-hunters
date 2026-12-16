// BUILD=/tmp/contacts-before.html OUT=/tmp/contacts-old node tools/contact-rows.mjs --baseline
// OUT=results/contact-rows node tools/contact-rows.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
const fixture='[103,7,204,[[0,"ocean207-2",0,"manual"],[0,"speed",0],[0,"survey","Visual"],[60,"survey","Visual"],[84,"survey","Visual"],[108,"survey","Visual"],[192,"survey","Visual"]],232933716]'
const matrix=process.argv.includes('--widths')
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/contact-rows'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  method:'Tab through Contacts. CSS pixel gaps between vertically overlapping cells, outline within scroll viewport, Close checked at four inset corners.',
  runs:[],losses:[],errors:[]}

function measure(){
  const q=sel=>document.querySelector(sel),desk=q('#patrolDesk'),body=q('#deskBody'),close=q('#deskClose')
  const rect=el=>el.getBoundingClientRect()
  const visible=el=>{
    const {left,right,top,bottom}=rect(el)
    return [left+3,right-3].every(x=>[top+3,bottom-3].every(y=>el.contains(document.elementFromPoint(x,y))))
  }
  const s={close:visible(close),deskScroll:desk.scrollTop,bodyScroll:body.scrollTop,
    controls:{clock:q('#clock').innerText.split(' ')[0],rate:q('[data-rate].active').dataset.rate,
      paused:!!q('[data-act=pause].active'),orders:['heading','speed','depth'].map(k=>+q('#'+k).value),
      modal:!!q('dialog[open]'),page:desk.hidden?null:desk.dataset.page}}
  const f=document.activeElement
  if(!f.matches('#unitList button[data-unit]'))return s
  const b=rect(body),d=rect(desk),r=rect(f),style=getComputedStyle(f)
  const pad=Math.max(0,parseFloat(style.outlineWidth)+parseFloat(style.outlineOffset))
  const cells=[...f.children].filter(el=>el.getClientRects().length).map(el=>{
    const {top,left,right,bottom}=rect(el)
    return {tag:el.tagName,text:el.innerText,top,left,right,bottom,
      overflow:el.scrollWidth>el.clientWidth||el.scrollHeight>el.clientHeight||
        left<r.left||right>r.right||top<r.top||bottom>r.bottom}
  })
  const gaps=[]
  for(const [i,a] of cells.entries())for(const c of cells.slice(i+1)){
    if(Math.min(a.bottom,c.bottom)>Math.max(a.top,c.top))
      gaps.push(Math.max(a.left,c.left)-Math.min(a.right,c.right))
  }
  const bs=getComputedStyle(body)
  return {...s,name:f.querySelector('strong').innerText.toUpperCase().replace(/^◆\s*/,''),cells,gaps,
    width:r.width,available:body.clientWidth-parseFloat(bs.paddingLeft)-parseFloat(bs.paddingRight),
    overflow:f.scrollWidth>f.clientWidth||body.scrollWidth>body.clientWidth||cells.some(c=>c.overflow),
    ring:f.matches(':focus-visible')&&parseFloat(style.outlineWidth)>0&&visible(f)&&
      r.top-pad>=Math.max(b.top,d.top)&&r.bottom+pad<=Math.min(b.bottom,d.bottom)&&
      r.left-pad>=Math.max(b.left,d.left)&&r.right+pad<=Math.min(b.right,d.right)}
}

try{
  const cases=matrix?[1280,1440,1920].flatMap(width=>[[width,100,1],[width,120,2]]):
    [[1280,100,1],[1440,120,2]]
  for(const [width,scale,dpr] of cases){
    const height=width===1920?1080:width===1440?900:720
    const run={width,height,scale,dpr,rows:[]}
    report.runs.push(run)
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:key,value:fixture}]}
    ]}})
    p.on('pageerror',e=>report.errors.push(e.message))
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const shot=stage=>!matrix&&p.screenshot({path:out+'/'+width+'-'+stage+'.jpg',quality:88,scale:'css'})
    const check=(ok,stage,issue)=>{if(!ok)report.losses.push({width,scale,stage,issue})}
    await p.goto(url)
    await p.click('[data-act=settings]:visible')
    await p.selectOption('#scale',String(scale))
    await p.keyboard.press('Escape')
    await p.click('[data-act=continueBattle]')
    await p.waitForSelector('#game.patrolShell #map:visible')
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),16*scale/100)
    await p.mouse.move(1,1)
    await p.locator('#stationsToggle').press('Enter')
    await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
    run.top=await p.evaluate(measure)
    await shot('top')
    assert.deepEqual(run.top.controls,{clock:'03:24',rate:'1',paused:true,orders:[36,0,38],modal:false,page:'Contacts'})
    assert.equal(await p.locator('#deskBody #unitList button[data-unit]').count(),5)
    assert.ok(run.top.close)
    for(let i=1;i<=30&&run.rows.length<5;i++){
      await p.keyboard.press('Tab')
      const row=await p.evaluate(measure)
      assert.deepEqual(row.controls,run.top.controls)
      check(row.close,row.name||'Tab '+i,'Close clipped')
      if(!row.name)continue
      run.rows.push(row)
      if(row.name==='TRAFFIC')await shot('traffic')
      check(Math.abs(row.width-row.available)<1,row.name,'width')
      check(row.gaps.every(g=>g>=8),row.name,'gap')
      check(!row.overflow,row.name,'overflow')
      check(row.ring,row.name,'ring')
      console.log(width,row.name,row.width,row.available,row.gaps,row.ring,row.close)
    }
    assert.deepEqual(run.rows.map(r=>r.name),['PETREL','KELDA','SKELD','TERN','TRAFFIC'])
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),fixture)
    if(matrix)run.rows=run.rows.map(({name,width,gaps,ring,close,overflow})=>({name,width,gaps,ring,close,overflow}))
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  report.passed=report.losses.length===0
  if(!baseline)assert.deepEqual(report.losses,[])
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
