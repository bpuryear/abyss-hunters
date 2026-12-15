// New browser profile at each size. Set BUILD and OUT for prior releases.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const baseline=!!process.env.BUILD
const out=process.env.OUT||'docs/evidence/core180/'+(baseline?'before':'play')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={baseline,sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
try{
  for(const [width,height] of [[1152,720],[1440,900],[1920,1080]]){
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
    async function click(selector){
      const r=await p.locator(selector+':visible').boundingBox()
      assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,selector)
      await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
      await p.mouse.move(1,1)
      await tick()
    }
    async function launch(){
      await click('[data-act=ocean]')
      await p.waitForSelector('#sea:visible')
      await key('Space')
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      await tick(300)
    }
    async function measure(name,shot=false){
      const row=await p.evaluate(()=>{
        const panel=document.querySelector('#battle')
        const box=el=>{
          const {x,y,width,height}=el.getBoundingClientRect()
          return {x,y,width,height}
        }
        const controls=[...panel.querySelectorAll('button,select,input')].filter(el=>el.offsetHeight&&getComputedStyle(el).visibility==='visible').map(el=>{
          const r=box(el)
          return {id:el.id||el.dataset.act||el.dataset.unit,label:el.innerText,box:r,
            hit:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
        })
        return {clock:document.querySelector('#clock').innerText,paused:!!document.querySelector('[data-act=pause].active'),
          exterior:document.querySelector('#game').classList.contains('exterior'),panel:box(panel),controls,
          expanded:document.querySelector('#moreDetails')?.getAttribute('aria-expanded')}
      })
      run.states.push({name,...row})
      if(shot)await p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:68})
      assert.equal(row.exterior,name!=='chart')
      assert.ok(row.paused)
      assert.equal(row.clock,run.states[0].clock)
      assert.ok(row.panel.height>0)
      console.log(width,name,row.panel.height,row.controls.length,row.expanded)
      return row
    }
    await launch()
    const initial=await measure('initial',true)
    if(!baseline){
      const previous=JSON.parse(await readFile('docs/evidence/core180/before/report.json','utf8'))
      const prior=previous.runs.find(r=>r.width===width&&r.height===height).states[0]
      assert.ok(initial.panel.height<prior.panel.height)
      const toggle=()=>click('#moreDetails')
      await toggle()
      const full=await measure('full',true)
      assert.ok(full.panel.height>initial.panel.height)
      assert.ok(full.controls.length>initial.controls.length)
      assert.ok(full.controls.some(c=>c.id==='moreDetails'&&c.hit))
      const same=(actual,expected)=>{
        assert.equal(actual.panel.height,expected.panel.height)
        assert.deepEqual(actual.controls.map(c=>c.id||c.label),expected.controls.map(c=>c.id||c.label))
        assert.equal(actual.expanded,expected.expanded)
      }
      await toggle()
      same(await measure('closed'),initial)
      await toggle()
      await key('v')
      await measure('chart')
      await key('v')
      same(await measure('returned'),full)
      await p.reload()
      await launch()
      same(await measure('saved'),full)
      await toggle()
      await p.reload()
      await launch()
      same(await measure('reset'),initial)
      const controls=run.controls={}
      const heading=()=>p.inputValue('#heading')
      controls.initial=await heading()
      await click('#headingControls button:last-child')
      controls.changed=await heading()
      assert.equal(+controls.changed,+controls.initial+1)
      await click('#seaTab')
      assert.equal(await p.getAttribute('#seaTab','aria-pressed'),'true')
      assert.ok(await p.isVisible('#conditions')&&!await p.isVisible('#liveLeg'))
      controls.conditions=await p.innerText('#conditions')
      assert.ok(controls.conditions.trim())
      await click('#ordersTab')
      assert.equal(await p.getAttribute('#ordersTab','aria-pressed'),'true')
      assert.ok(!await p.isVisible('#conditions')&&await p.isVisible('#liveLeg'))
      await click('#bridgeDamage')
      await p.waitForSelector('#damageSheet:visible')
      controls.damage=true
      await key('Escape')
      assert.ok(!await p.isVisible('#panel')&&await p.isVisible('#viewRibbon b'))
      const angle=()=>p.innerText('#viewRibbon b')
      controls.before=await angle()
      const r=await p.locator('#sea').boundingBox()
      const x=r.x+r.width*.5,y=r.y+r.height*.4
      await p.mouse.move(x,y)
      await p.mouse.down()
      await p.mouse.move(x+120,y,{steps:5})
      await p.mouse.up()
      await tick(350)
      await tick(350)
      controls.after=await angle()
      assert.match(controls.after,/^[0-9]{3}°$/)
      assert.notEqual(controls.after,controls.before)
      assert.equal(await heading(),controls.changed)
      assert.equal(await p.innerText('#clock'),initial.clock)
      console.log(width,controls)
    }
    await p.close()
  }
  assert.deepEqual(log.errors,[])
  log.passed=true
}finally{
  await browser.close()
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
}
