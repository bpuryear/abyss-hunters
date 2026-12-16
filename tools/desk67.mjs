// Run from the repository root. BUILD and OUT override the package and evidence paths.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('package.json'))('playwright-core')
const out=resolve(process.env.OUT||'docs/evidence/core67')
const body=await readFile(process.env.BUILD||'dist/Abyss.html')
await mkdir(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const summary={chromium:b.version(),sha256:createHash('sha256').update(body).digest('hex'),steps:[],errors:[]}
try{
  const width=1280,height=720
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>summary.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()==='http://localhost/play'?r.fulfill({body,contentType:'text/html'}):r.abort())
  const now=new Date('2026-01-01')
  await p.clock.install({time:now})
  await p.goto('http://localhost/play')
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  await p.clock.pauseAt(new Date(+now+60000))
  const tick=()=>p.clock.fastForward(150)
  const act=name=>p.locator('[data-act="'+name+'"]:visible').last()
  async function click(name){
    const el=act(name)
    const hit=()=>el.evaluate(e=>{
      const r=e.getBoundingClientRect()
      return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    })
    if(!await hit()){
      const box=await p.locator('aside').boundingBox()
      assert.ok(box,'Unreachable '+name)
      await p.mouse.move(box.x+box.width/2,box.y+box.height/2)
      for(let n=0;n<12&&!await hit();n++){
        const r=await el.boundingBox()
        await p.mouse.wheel(0,r.y<box.y?-160:160)
        await tick()
      }
    }
    assert.ok(await hit()&&await el.isEnabled(),'Blocked '+name)
    const r=await el.boundingBox()
    await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
    await tick()
  }
  async function shot(name,folded=false){
    await p.mouse.move(1,1)
    await tick()
    const state=await p.evaluate(()=>{
      const box=q=>{
        const el=document.querySelector(q)
        if(!el?.getClientRects().length)return null
        const {x,y,width,height}=el.getBoundingClientRect()
        return {x,y,width,height,scrollTop:el.scrollTop,scrollHeight:el.scrollHeight}
      }
      return {map:box('#map'),sidebar:box('#game aside'),roll:box('aside'),helm:box('#helm'),panel:box('#panel[open]'),
        order:box('#helmOrder'),log:box('[data-act=log]'),hull:box('#hullDock'),
        mode:document.querySelector('#helmMode').innerText,speed:document.querySelector('#speed').value,clock:document.querySelector('#clock').innerText}
    })
    summary.steps.push({name,...state})
    await p.screenshot({path:resolve(out,name+'.png')})
    console.log(name,state.map.width,state.roll?.scrollTop,state.mode,state.speed)
    assert.match(state.clock,/^00:00/)
    assert.ok(await p.isVisible('[data-act=pause].active'))
    assert.equal(await act('fold').getAttribute('aria-expanded'),String(!folded))
    assert.equal(!!state.sidebar,!folded)
    for(const rect of [state.map,state.sidebar,state.helm,state.panel].filter(Boolean)){
      assert.ok(rect.x>=-1&&rect.y>=-1&&rect.width>0&&rect.height>0&&rect.x+rect.width<=width+1&&rect.y+rect.height<=height+1,name+' clipped')
    }
    if(state.sidebar){
      assert.ok(state.map.x+state.map.width<=state.sidebar.x+1)
      if(process.env.STRICT==='1'){
        assert.equal(state.order,null)
        assert.ok(await p.isVisible('#helmMode'))
        assert.match(state.mode,/Sable · Manual helm/i)
        assert.equal(await p.innerText('#speedVal + .ordered:visible'),'Set '+state.speed+' kn')
        assert.ok(state.log.y+state.log.height<=state.hull.y+state.hull.height)
        assert.ok(state.hull.y+state.hull.height<=state.helm.y+1)
        assert.ok(await p.isHidden('#hullDock #faults'))
        assert.ok(await p.isVisible('#hullDock [data-act=inspectHullDamage]'))
      }
    }
    return state
  }
  async function checkLogAccess(view){
    if(!process.env.HISTORY)return
    assert.ok(await act('watchHistory').isVisible())
    const before=await p.innerText('#clock')
    await click('watchHistory')
    assert.equal(await p.inputValue('#logClock'),'0')
    await p.clock.fastForward(2500)
    assert.equal(await p.innerText('#clock'),before)
    await p.keyboard.press('Escape')
    await tick()
    assert.ok(await p.isHidden('#panel'))
    await p.keyboard.press('k')
    assert.ok(await p.isVisible('#logClock'))
    await p.keyboard.press('Escape')
    await tick()
    summary.steps.push({view,before,access:'button and K',held:true})
  }
  if(await p.isVisible('#newPatrol'))await p.locator('#newPatrol').press('Enter')
  await click('ocean')
  await p.waitForSelector('#sea:visible')
  if(!await p.isVisible('[data-act=pause].active'))await p.keyboard.press('Space')
  await click('chart')
  const initial=await shot('chart')
  assert.match(initial.mode,/manual/i)
  await click('fold')
  const folded=await shot('folded',true)
  assert.ok(folded.map.width>initial.map.width)
  await checkLogAccess('folded')
  await click('fold')
  const open=await shot('unfolded')
  assert.equal(open.map.width,initial.map.width)
  const refs=await p.evaluateHandle(()=>['#faults','#cutaway','[data-act=log]','#detailOrder','#repairEffect'].map(q=>document.querySelector(q)))
  async function verifyParents(exterior){
    const checks=await refs.evaluate(([faults,cutaway,log,detail,effect],exterior)=>{
      const host=exterior?'#stage #battle':'#hullDock [data-act=inspectHullDamage]'
      const tests=[[faults,'#faults',host],[cutaway,'#cutaway',host],[log,'[data-act=log]',exterior?'article.log':'#hullDock'],[effect,'#repairEffect',exterior?'#stage #battle':'#hullDock'],[detail,'#detailOrder',exterior?'#stage #battle':'#hullDock']]
      return tests.map(([node,key,parent])=>({key,parent,correct:node.isConnected&&node.parentElement.matches(parent)&&document.querySelectorAll(key).length===1&&document.querySelector(key)===node}))
    },exterior)
    console.log(exterior?'External':'Chart',checks)
    summary.steps.push({exterior,checks})
    assert.ok(checks.every(v=>v.correct))
    assert.equal(await p.isVisible('#sea'),exterior)
    assert.equal(await p.isVisible('#hullDock'),!exterior)
    assert.match(await p.textContent('#faults'),/All clear/i)
  }
  await verifyParents(false)
  await click('external')
  await verifyParents(true)
  await checkLogAccess('external')
  await p.screenshot({path:resolve(out,'external.png')})
  await p.keyboard.press('v')
  await tick()
  await verifyParents(false)
  await shot('returned')
  await click('inspectHullDamage')
  await p.waitForSelector('#panel[open] #damageSheet[data-ready=true][data-deck=main]')
  await tick()
  assert.ok(await p.isVisible('.cutawayScene canvas'))
  assert.match(await p.innerText('#damageSheet'),/Paused/i)
  await shot('inspected')
  await p.keyboard.press('Escape')
  await tick()
  assert.ok(await p.isHidden('#panel'))
  await verifyParents(false)
  await click('log')
  assert.ok(await p.isVisible('#panel[open] #allLog'))
  assert.match(await p.innerText('#allLog'),/Patrol started/i)
  await shot('log')
  await p.keyboard.press('Escape')
  await tick()
  assert.ok(await p.isHidden('#panel'))
  assert.equal((await shot('closed')).mode,initial.mode)
  const speed=async side=>{
    const button=p.locator('#speedControls button:'+side+'-child')
    const rect=await button.boundingBox()
    assert.ok(rect&&await button.isEnabled())
    await p.mouse.click(rect.x+rect.width/2,rect.y+rect.height/2)
    await tick()
  }
  assert.ok(await p.isHidden('[data-act=course]'))
  await speed('last')
  const ordered=await shot('ordered')
  assert.equal(ordered.mode,initial.mode)
  assert.equal(Number(ordered.speed),Number(initial.speed)+1)
  await click('fold')
  const kept=await shot('ordered-folded',true)
  assert.equal(kept.mode,ordered.mode)
  assert.equal(kept.speed,ordered.speed)
  assert.ok(await p.isHidden('[data-act=foldGuide]'))
  await speed('first')
  assert.equal((await shot('released',true)).speed,initial.speed)
  if(process.env.HISTORY){
    await p.keyboard.press('Space')
    await p.clock.fastForward(1100)
    await p.keyboard.press('k')
    const held=await p.innerText('#clock')
    await p.clock.fastForward(5000)
    assert.equal(await p.innerText('#clock'),held)
    await p.keyboard.press('Escape')
    await p.clock.fastForward(1200)
    const resumed=await p.innerText('#clock')
    assert.notEqual(resumed,held)
    summary.steps.push({held,resumed})
  }
  assert.deepEqual(summary.errors,[])
}finally{
  await b.close()
  await writeFile(resolve(out,'desk.json'),JSON.stringify(summary,null,2)+'\n')
}
