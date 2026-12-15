// New browser profile at each size. Set BASELINE=1 with BUILD and OUT for prior releases.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=process.env.BASELINE==='1'
const out=process.env.OUT||'docs/evidence/core178/'+(baseline?'baseline':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
try{
  for(const [width,height] of [[1152,720],[1440,900]]){
    const run={width,height,states:[]}
    log.runs.push(run)
    const p=await browser.newPage({viewport:{width,height}})
    p.on('pageerror',e=>log.errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
    await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
    const now=new Date('2026-01-01')
    await p.clock.install({time:now})
    await p.goto('http://localhost/play')
    await p.clock.pauseAt(new Date(+now+60000))
    const tick=(ms=150)=>p.clock.fastForward(ms)
    const key=async k=>{await p.keyboard.press(k);await tick()}
    const button=id=>p.locator('[data-act='+id+']:visible').last()
    async function mouse(id){
      const r=await button(id).boundingBox()
      assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,id)
      await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
      await tick()
    }
    async function shot(name){
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      await p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:70})
    }
    async function check(name,sea,fold,compact,capture=true){
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      await tick()
      const row=await p.evaluate(()=>{
        const el=id=>document.getElementById(id)
        const act=id=>document.querySelector('[data-act='+id+']')
        const visible=e=>e.getClientRects().length>0
        const controls=[...el('top').querySelectorAll('button')].filter(visible)
        const clipped=controls.filter(e=>{
          const r=e.getBoundingClientRect()
          return r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||
            e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1||
            [.12,.5,.88].some(f=>!e.contains(document.elementFromPoint(r.left+r.width*f,r.top+r.height/2)))
        }).map(e=>e.dataset.act||e.dataset.rate)
        return {sea:visible(el('sea')),sidebar:visible(el('battle')),dials:visible(el('helm').querySelector('.control-line')),
          fold:el('game').classList.contains('folded'),compact:el('helm').classList.contains('compact'),
          expanded:['fold','helmSize'].map(id=>act(id).getAttribute('aria-expanded')),
          active:['chart','external'].map(id=>act(id).getAttribute('aria-pressed')),
          paused:act('pause').classList.contains('active'),orders:[el('clock').innerText,...['heading','speed','depth'].map(id=>el(id).value)],
          helmHeight:el('helm').offsetHeight,chartWidth:el('map').offsetWidth,clipped,
          buttons:controls.map(e=>e.innerText||e.getAttribute('aria-label'))}
      })
      run.states.push({name,...row})
      if(capture)await shot(name)
      assert.deepEqual([row.sea,row.fold,row.compact,row.paused],[sea,fold,compact,true],name)
      assert.deepEqual([row.sidebar,row.dials],[!fold,!compact],name)
      assert.deepEqual(row.expanded,[!fold,!compact].map(String))
      assert.deepEqual(row.active,[!sea,sea].map(String))
      assert.deepEqual(row.orders,run.states[0].orders)
      return row
    }
    async function open(){
      await mouse('ocean')
      await p.waitForSelector('#sea:visible')
      await key('Space')
      await key('v')
    }
    await open()
    const initial=await check('chart',false,false,false)
    await mouse('fold')
    const closed=await check('closed',false,true,false,false)
    assert.ok(closed.chartWidth>initial.chartWidth)
    await mouse('helmSize')
    const simple=await check('compact',false,true,true)
    assert.ok(simple.helmHeight<initial.helmHeight)
    await key('v')
    await check('sea',true,true,true)
    await key('o')
    await check('panel',true,false,true)
    await key('o')
    await p.reload()
    await open()
    await check('saved',false,true,true,false)
    await key('h')
    await key('o')
    await mouse('external')
    await check('restored',true,false,false)
    await mouse('chart')
    await check('return',false,false,false,false)
    await p.reload()
    await open()
    await check('reset',false,false,false,false)
    run.focus=[]
    for(const [from,to] of [['chart','external'],['external','chart']]){
      await button(from).focus()
      await key('v')
      assert.equal(await button(to).getAttribute('aria-pressed'),'true')
      const focused=await p.evaluate(()=>document.activeElement.dataset.act)
      run.focus.push({from,to,focused})
      assert.equal(focused,baseline?from:to)
    }
    const reading=()=>p.evaluate(()=>{
      const text=id=>document.getElementById(id).innerText.trim().replace(/\s+/g,' ')
      return {distance:text('range'),eta:text('eta'),helm:text('helmMode'),clock:text('clock'),
        course:document.querySelector('[data-act=course]').innerText,
        speed:document.querySelector('#speed').value,heading:document.querySelector('#heading').value}
    })
    run.before=await reading()
    assert.match(run.before.helm,/manual/i)
    assert.equal(run.before.distance,baseline?'8.09 km':'7.76 km')
    assert.equal(run.before.eta,baseline?'No ETA':'Won’t reach exit')
    await mouse('course')
    run.guided=await reading()
    assert.match(run.guided.helm,/auto/i)
    assert.match(run.guided.eta,/^ETA [0-9]{2}:[0-9]{2}$/)
    assert.equal(run.guided.distance,run.before.distance)
    assert.equal(run.guided.speed,'16')
    await shot('guided')
    await mouse('course')
    run.manual=await reading()
    assert.match(run.manual.helm,/manual/i)
    assert.equal(run.manual.clock,run.before.clock)
    for(const field of ['distance','speed','heading'])assert.equal(run.manual[field],run.guided[field])
    console.log(width,run.states.map(r=>[r.name,r.clipped]))
    await p.close()
  }
  assert.deepEqual(log.errors,[])
  for(const run of log.runs)for(const row of run.states)assert.deepEqual(row.clipped,[],row.name)
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
  await browser.close()
}
