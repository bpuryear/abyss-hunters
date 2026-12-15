// New browser profile at each size. Set BASELINE=1 with BUILD and OUT for prior releases.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const body=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'docs/evidence/core177/play'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const log={sha256:createHash('sha256').update(body).digest('hex'),browser:browser.version(),runs:[],errors:[]}
try{
  for(const [width,height] of [[1152,720],[1440,900]]){
    const keyboard=width===1152
    const run={width,height,start:keyboard?'Enter':'click',resume:keyboard?'click':'arrows + Enter'}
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
    async function mouse(id,hover=false){
      const r=await button(id).boundingBox()
      assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,id)
      await p.mouse[hover?'move':'click'](r.x+r.width/2,r.y+r.height/2)
      await tick()
    }
    async function shot(name){
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      await p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:74})
    }
    async function home(name,id){
      await shot(name)
      run[name]=await p.evaluate(()=>{
        const all=[...document.querySelectorAll('#home nav button')].filter(e=>e.offsetHeight)
        const clipped=all.filter(e=>{
          const r=e.getBoundingClientRect()
          return r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||
            !e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }).map(e=>e.dataset.act)
        return {preferred:document.querySelector('#home .preferred')?.dataset.act,clipped,menu:document.querySelector('#home nav').innerText}
      })
      assert.equal(run[name].preferred,id)
      assert.deepEqual(run[name].clipped,[])
    }
    const paused=()=>p.isVisible('[data-act=pause].active')
    const chart=async name=>{
      assert.ok(await paused()&&await p.isVisible('#map')&&!await p.isVisible('#sea'))
      await shot(name)
      return p.evaluate(()=>['clock','mission','heading','speed','depth'].map(id=>{
        const el=document.getElementById(id)
        return el.value??el.innerText
      }))
    }
    await home('home','ocean')
    if(keyboard)await key('Enter')
    else await mouse('ocean')
    await p.waitForSelector('#sea:visible')
    assert.ok(!await paused())
    await key('Space')
    await key('v')
    assert.ok(await paused())
    await key('Space')
    await tick(3000)
    await key('Space')
    run.before=await chart('chart')
    assert.doesNotMatch(run.before[0],/^00:00/)
    await key('Escape')
    await mouse('quit')
    if(!process.env.BASELINE){
      run.leaveFocus=await p.evaluate(()=>document.activeElement.textContent)
      assert.equal(run.leaveFocus,'Cancel')
    }
    await mouse('leaveBattle')
    await p.waitForSelector('#home:visible')
    await p.mouse.move(1,1)
    await p.reload()
    await p.waitForSelector('[data-act=continueBattle]:visible')
    if(keyboard)await mouse('continueBattle',true)
    else for(let i=0;i<16&&!await p.isVisible('[data-act=continueBattle]:focus');i++)await key('ArrowDown')
    await home('preview','continueBattle')
    if(!process.env.BASELINE){
      assert.match(run.preview.menu,/Sable · Norwegian Sea/)
      assert.ok(run.preview.menu.includes(run.before[0].slice(0,5)+' elapsed'))
      assert.match(run.preview.menu,/remaining/)
      assert.match(run.preview.menu,/paused chart/)
    }
    if(keyboard)await mouse('continueBattle')
    else await key('Enter')
    await tick(1100)
    run.after=await chart('restored')
    assert.deepEqual(run.after,run.before)
    assert.deepEqual(log.errors,[])
    console.log(width,run.after)
    await p.close()
  }
  log.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
  await browser.close()
}
