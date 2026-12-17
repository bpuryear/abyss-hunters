// BUILD=dist/Abyss.html OUT=results/view-quick node tools/view-quick.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const viewport={width:1920,height:1080},url='http://localhost/play'
const body=await readFile(process.env.BUILD||'dist/Abyss.html'),out=process.env.OUT||'results/view-quick'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={viewport,browser:browser.version(),sha256:createHash('sha256').update(body).digest('hex'),
  runs:[],errors:[],passed:false}
try{
  const p=await browser.newPage({viewport})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  const press=k=>p.keyboard.press(k),enter=s=>p.locator(s+':visible').press('Enter')
  const shot=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:91})
  await p.goto(url)
  await enter('#home [data-act=settings]')
  await p.selectOption('#scale','120')
  await p.selectOption('#bind-view','Digit8')
  await enter('#applyKey')
  await press('Escape')
  await p.reload()
  const {keys,scale}=await p.evaluate(()=>JSON.parse(localStorage.getItem('options')))
  report.settings={keys,scale}
  assert.equal(scale,120)
  assert.equal(keys.view,'Digit8')
  assert.equal(keys.log,'KeyK')
  await enter('#newPatrol')
  report.titleHint=await p.innerText('#menuHint')
  assert.match(report.titleHint,/8 opens the chart/i)
  await enter('#home [data-act=ocean]')
  await p.waitForSelector('#game.exterior #sea:visible')
  await p.waitForSelector('#dismissTips:visible')
  assert.ok(!await p.isVisible('[data-act=pause].active'))
  await p.locator('#dismissTips').click()
  await press('Space')
  await p.waitForSelector('[data-act=pause].active')
  await enter('#speedEdit')

  async function sample(stage,sea,watch=false){
    const data=await p.evaluate(()=>{
      const q=s=>document.querySelector(s),f=document.activeElement
      const rect=e=>e.getBoundingClientRect()
      const strip=rect(q('#top .stations')),helm=rect(q('#helm')),hint=rect(q('#hint'))
      const controls=[...document.querySelectorAll('#top .stations button')].filter(e=>e.checkVisibility()).map(e=>{
        const r=rect(e),key=e.querySelector('kbd'),box=key&&rect(key)
        const inside=box&&box.width>0&&box.height>0&&box.left>=r.left&&box.right<=r.right&&box.top>=r.top&&box.bottom<=r.bottom
        const hit=[r.left+2,r.x+r.width/2,r.right-2].every(x=>e.contains(document.elementFromPoint(x,r.y+r.height/2)))
        return {id:e.dataset.act||e.id,title:e.title,label:e.firstChild.textContent,key:key?.innerText,
          shortcut:e.getAttribute('aria-keyshortcuts'),inside,hit,left:r.left,right:r.right}
      }).sort((a,b)=>a.left-b.left)
      return {controls,sea:q('#game').classList.contains('exterior'),watch:q('#panel[open] #watchHistory')?.checkVisibility()||false,
        focus:f.id,ring:f.matches(':focus-visible')&&parseFloat(getComputedStyle(f).outlineWidth)>0,
        clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),rate:q('[data-act=rate]').innerText,
        orders:['heading','speed','depth'].map(k=>q('#'+k).value),tip:q('#quickHint').checkVisibility(),
        helmGap:strip.left-helm.right,hintGap:hint.height?strip.top-hint.bottom:null}
    })
    report.runs.push({stage,...data})
    console.log(stage,data.clock,data.focus,data.controls.map(c=>[c.label,c.key]))
    if(stage!=='oldKey')await shot(stage)
    assert.equal(data.sea,sea)
    assert.equal(data.watch,watch)
    assert.equal(data.focus,watch?'logClock':'speed')
    assert.ok(data.ring)
    assert.ok(data.paused&&!data.tip)
    assert.equal(data.rate,'1×')
    assert.equal(data.clock,report.runs[0].clock)
    assert.deepEqual(data.orders,report.runs[0].orders)
    assert.ok(data.helmGap>=8&&(data.hintGap===null||data.hintGap>=8))
    assert.deepEqual(data.controls.map(c=>c.label),[sea?'Chart':'Exterior','Watch','Stations'])
    for(const [i,c] of data.controls.entries()){
      // Watch is modal. Chromium deliberately makes controls behind it inert.
      if(!watch)assert.ok(c.hit,c.id)
      if(i)assert.ok(c.left>=data.controls[i-1].right)
      if(i===2)continue
      const expected=i?'K':'8'
      assert.ok(c.inside)
      assert.equal(c.key,expected)
      assert.equal(c.shortcut,expected)
      assert.ok(c.title.endsWith('('+expected+')'))
    }
  }
  await sample('speed',true)
  await press('v')
  await sample('oldKey',true)
  await press('8')
  await sample('chart',false)
  await press('8')
  await sample('sea',true)
  await press('k')
  await sample('watch',true,true)
  await press('Escape')
  await sample('back',true)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
