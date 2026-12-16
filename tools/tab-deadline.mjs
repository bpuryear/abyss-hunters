// BUILD=dist/Abyss.html OUT=results/tab-deadline node tools/tab-deadline.mjs
// For the pre-fix build add --baseline to require the missing traffic and deadline.
import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const backup=process.argv.includes('--backup')
const baseline=process.argv.includes('--baseline')
const out=process.env.OUT||'results/tab-deadline'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const url='http://localhost/play',key='abyss.single.1'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={baseline,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),runs:[],errors:[]}
await mkdir(out,{recursive:true})

// The #96 review journal, then one tick later with the same Visual order.
const cases=[
  ['21:59','98:01',12,'Assignment due 22:00','[99,7,1319,[[0,"ocean204-2",0,"manual"],[0,"speed",0],[1319,"survey","Visual"]],748680654]'],
  ['22:00','98:00',11,'Assignment expired','[99,7,1320,[[0,"ocean204-2",0,"manual"],[0,"speed",0],[1319,"survey","Visual"]],807670786]']
]

function visibleText(el){
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
  const range=document.createRange(),text=[]
  for(let n=walker.nextNode();n;n=walker.nextNode()){
    const parent=n.parentElement
    if(!parent.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue
    for(const match of n.data.matchAll(/\S+/gu)){
      range.setStart(n,match.index)
      range.setEnd(n,match.index+match[0].length)
      const r=range.getBoundingClientRect()
      if(!r.width||!r.height||r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)continue
      if(getComputedStyle(parent).pointerEvents==='none'||[r.left+1,r.right-1].every(x=>parent.contains(document.elementFromPoint(x,r.top+r.height/2))))text.push(match[0])
    }
  }
  return text.join(' ')
}

async function inspect([clock,left,seconds,assignment,journal],width,large){
  const name=clock.replace(':','')+'-'+width+(large?'-large':'')
  const context=await browser.newContext({viewport:{width,height:width===1280?720:900},storageState:{cookies:[],origins:[
    {origin:new URL(url).origin,localStorage:backup?[{name:key,value:"damaged"},{name:key+".backup",value:journal}]:[{name:key,value:journal}]}
  ]}})
  try{
    const page=await context.newPage()
    page.on('pageerror',e=>report.errors.push(e.message))
    await page.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
    const manual=page.locator('[data-act=continueBattle]'),tab=page.locator('[data-act=resumeTab]')
    const speed=page.locator('#speed')
    const unchanged=async()=>{
      assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),backup?'damaged':journal)
      if(backup)assert.equal(await page.evaluate(k=>localStorage.getItem(k),key+'.backup'),journal)
    }
    async function paused(kn){
      await page.locator('#map:visible').waitFor()
      await page.locator('[data-act=pause].active').waitFor()
      assert.equal(await speed.inputValue(),String(kn))
      assert.equal((await page.innerText('#clock')).split(' ')[0],clock)
      if(await page.isVisible('#patrolTaskNow')){
        await page.click('#patrolTaskNow')
        assert.match(await page.locator('#orderDetails').evaluate(visibleText),/Selected · East/)
        await page.keyboard.press('Escape')
        assert.equal(await page.innerText('#clock'),clock)
      }else assert.match(await page.locator('.dist').evaluate(visibleText),/East exit/)
      await unchanged()
    }
    await page.goto(url)
    await manual.click()
    await paused(0)
    if(await page.isVisible("[data-helm-edit=speed]"))await page.click("[data-helm-edit=speed]")
    await speed.press('ArrowRight')
    await paused(1)
    await page.reload()
    if(await page.isVisible('#chooseSave'))await page.click('#chooseSave')
    await tab.waitFor()
    await page.evaluate(()=>document.fonts.ready.then(()=>true))
    if(large)await page.locator('#home nav').evaluate(el=>{
      el.style.fontSize=parseFloat(getComputedStyle(el).fontSize)*1.2+'px'
    })
    if(!baseline){
      // The currently unfocused checkpoint must have its own description too.
      const ax=await context.newCDPSession(page)
      const {nodes}=await ax.send('Accessibility.getFullAXTree')
      for(const [button,kn] of [[manual,0],[tab,1]]){
        const name=await button.textContent()
        const desc=nodes.find(n=>n.role.value==='button'&&n.name?.value===name)?.description?.value
        assert.ok(desc?.includes(assignment)&&desc.includes('Report in '+seconds+' seconds'),desc)
        assert.ok(desc.startsWith('Sable · '),desc)
        assert.equal(desc.split('Assignment ').length,2)
        assert.ok(desc.includes('Speed '+kn+(kn?' knot ·':' knots ·')),desc)
        assert.equal(desc.includes('Manual save unchanged'),!!kn)
        assert.equal(desc.includes('Checkpoint data is damaged'),backup&&!kn)
      }
    }
    await unchanged()
    async function preview(button,kn,method){
      const brief=await page.locator('.menuBrief').evaluate(visibleText)
      const label=await button.evaluate(visibleText)
      const text=await page.locator('#home nav').evaluate(visibleText)
      const id=name+'-'+method+'-'+kn
      report.runs.push({id,label,brief})
      if(method==='hover')await page.screenshot({path:out+'/'+id+'.png'})
      assert.ok(label.includes(clock+' · '+kn+' kn'),label)
      assert.ok(brief.includes(clock+' elapsed · '+left+' left'),brief)
      assert.ok(brief.includes('Speed '+kn+' kn'),brief)
      assert.ok(brief.includes('East exit selected · Report in '+seconds+'s'),brief)
      if(kn)assert.match(text,/this tab only · Manual save unchanged/i)
      assert.match(label,kn?/Resume tab/:backup?/Backup/:/Manual save/)
      const blocked=await page.locator('#home nav button:visible').evaluateAll(buttons=>buttons.filter(b=>{
        const r=b.getBoundingClientRect()
        return !(r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=document.querySelector("#home footer").getBoundingClientRect().top&&
          b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
      }).map(b=>b.innerText))
      if(baseline)report.runs.at(-1).blocked=blocked
      else assert.deepEqual(blocked,[])
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      assert.equal(brief.includes(assignment),!(baseline&&kn),brief)
      assert.equal(brief.includes('East open'),!(baseline&&kn),brief)
      await unchanged()
    }
    await manual.hover()
    await preview(manual,0,'hover')
    await tab.hover()
    await preview(tab,1,'hover')
    await page.mouse.move(1,1)
    await tab.focus()
    for(const [key,button,kn] of [['Shift+Tab',manual,0],['Tab',tab,1]]){
      await page.keyboard.press(key)
      assert.ok(await button.evaluate(el=>el===document.activeElement))
      await preview(button,kn,'keyboard')
    }
    await page.keyboard.press('Enter')
    await paused(1)
    await page.screenshot({path:out+'/'+name+'-chart.png'})
    await page.reload()
    if(await page.isVisible('#chooseSave'))await page.click('#chooseSave')
    await manual.click()
    await paused(0)
    console.log(name,'passed')
  }finally{await context.close()}
}

try{
  for(const row of cases)for(const width of [1280,1440])for(const large of [true,false])await inspect(row,width,large)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
