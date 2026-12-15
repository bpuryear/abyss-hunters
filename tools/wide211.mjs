// node tools/wide211.mjs after building dist/Abyss.html
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

// Same paused repair as quiet210. At 1700px and above the helm hides its damage panel.
const fixture='[95,28,415,[[0,"ocean199-2",0,"manual"],[415,"support",0],[415,"repair",null],[415,"survey","Visual"]],3684468380]'
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core211/wide'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),fixture,runs:[],errors:[]}
function inspect(){
  const q=id=>document.querySelector(id)
  const text=el=>el.innerText.replace(/\s+/g,' ').trim()
  function clear(el,r,x,y){
    return el.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height))
  }
  function button(selector){
    const el=q(selector),r=el.getBoundingClientRect()
    const usable=!el.disabled&&r.width>0&&r.height>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
      [[.1,.1],[.9,.1],[.5,.5],[.1,.9],[.9,.9]].every(([x,y])=>clear(el,r,x,y))
    return {selector,label:text(el),usable,x:r.x,y:r.y,width:r.width,height:r.height}
  }
  // Test the first and last glyph regions on each line for clipping and overlays.
  function reading(selector){
    const el=q(selector),range=document.createRange()
    range.selectNodeContents(el)
    const lines=[...range.getClientRects()].filter(r=>r.width&&r.height)
    const visible=el.checkVisibility({opacityProperty:true,visibilityProperty:true})&&lines.length>0&&
      lines.every(r=>[.05,.5,.95].every(x=>clear(el,r,x,.5)))
    return {text:text(el),visible}
  }
  return {bridge:!!q('#game.bridge'),clock:text(q('#clock')),paused:!!q('[data-act=pause].active'),
    orders:['heading','speed','depth'].map(id=>q('#'+id).value),locked:q('#speed').disabled,
    controls:[button('#bridgeDamage'),button('[data-act=supportDeck]')],
    readings:{heading:reading('#headingVal'),speed:reading('#speedVal'),
      order:reading('#helm .instrument:has(#speedVal) .ordered span'),support:reading('#supportStatus')}}
}
async function play(viewport){
  const p=await browser.newPage({viewport})
  const run={viewport,opened:[]}
  report.runs.push(run)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(raw=>localStorage.setItem('abyss.single.1',raw),fixture)
  await p.goto('http://localhost/play')
  await p.click('[data-act=continueBattle]')
  await p.waitForSelector('#map:visible')
  await p.keyboard.press('v')
  await p.waitForSelector('#sea:visible')
  await p.mouse.move(1,1)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const start=run.start=await p.evaluate(inspect)
  await p.screenshot({path:out+'/repair-'+viewport.width+'.jpg',quality:56})
  assert.ok(start.bridge&&start.paused&&start.locked)
  assert.match(start.clock,/^06:55 /)
  assert.equal(start.orders[1],'0')
  for(const [key,v] of Object.entries(start.readings))assert.ok(v.visible,key+' obscured at '+viewport.width)
  assert.equal(start.readings.heading.text,'036°')
  assert.equal(start.readings.speed.text,'9 kn')
  assert.equal(start.readings.order.text,'Set 0 kn Repair 60s')
  assert.match(start.readings.support.text,/45\s*s/i)
  for(const [i,deck] of ['main','support'].entries()){
    const control=start.controls[i]
    assert.ok(control.usable,control.selector)
    await p.click(control.selector)
    const sheet='#panel[open] #damageSheet[data-deck='+deck+'][data-ready=true]'
    await p.waitForSelector(sheet)
    run.opened.push(await p.getAttribute(sheet,'data-deck'))
    await p.keyboard.press('Escape')
    await p.waitForSelector('#panel[open]',{state:'hidden'})
    await p.mouse.move(1,1)
    assert.deepEqual(await p.evaluate(inspect),start)
  }
  await p.context().close()
}
try{
  for(const viewport of [{width:1700,height:720},{width:1920,height:1080}])await play(viewport)
  assert.deepEqual(report.errors,[])
  report.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
