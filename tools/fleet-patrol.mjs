// Run against the matching isolated source tree. Pass --all or any list of hull keys.
// node tools/fleet-patrol.mjs play/dist/Abyss.html stills viic tclass gato b1 essex casablanca flower z36 tribal river emory yellowstone kresta1 kresta2 belknap leahy leander kashin grisha petya type21 bristol adams knox kidd brooke garcia ugra
import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
import {dirname,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'

const [file,out,...models]=process.argv.slice(2)
const body=await readFile(file)
const assets=JSON.parse(await readFile(resolve(dirname(file),'../models/naval.json')))
const url='http://localhost/Abyss.html',errors=[]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
console.log(browser.version(),createHash('sha256').update(body).digest('hex'))

// CLIP=1 records two uninterrupted Type 42 patrols into OUT for encoding.
const clip=process.env.CLIP==='1'
async function patrol(model,label,count,quality='high'){
  const {screws=[],batteries=[],scanners=[],pin,triangles,distant}=assets[model]
  const ranges=screws.map(({start,end})=>[start,end])
  for(const {range:[a,b,c]} of batteries)ranges.push([a,b],[b,c])
  for(const scanner of scanners)ranges.push(scanner.range)
  const compact=!label
  assert.equal(scanners.length,({perry:2,spruance:2,ugra:1,emory:1,yellowstone:1})[model]??0)
  if(compact)assert.equal(ranges.length,0)
  assert.equal(ranges.length+Number(!!pin),count)
  const p=await browser.newPage({offline:true,viewport:compact?{width:864,height:540}:{width:1440,height:900},storageState:{cookies:[],
    origins:[{origin:new URL(url).origin,localStorage:[{name:'options',value:JSON.stringify({quality})}]}]}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  await p.addInitScript(({model,ranges})=>{
    window.__THREE_DEVTOOLS__=new EventTarget()
    window.__THREE_DEVTOOLS__.addEventListener('observe',({detail:r})=>{
      if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
      const draw=r.renderBufferDirect
      r.renderBufferDirect=function(camera,scene,g,material,m){
        const {frame,triangles}=r.info.render
        const result=draw.apply(this,arguments)
        let root=m
        while(root&&root.userData.naval!==model)root=root.parent
        if(!root||!camera.isPerspectiveCamera||r.info.render.triangles===triangles)return result
        // Encounter 4 can render a second instance of the selected class.
        // Follow puts P5 closest. Only accumulate draws for that one root.
        const distance=camera.position.distanceTo(root.position)
        if(window.hull?.frame===frame&&window.hull.id!==root.id&&distance>=window.hull.distance)return result
        if(window.hull?.frame!==frame||window.hull.id!==root.id)window.hull={frame,id:root.id,position:root.position.toArray(),
          distance,eye:root.worldToLocal(camera.position.clone()).toArray(),
          center:root.position.clone().project(camera).toArray(),parts:[],triangles:0}
        // Hash each local vertex range independently of ship motion and camera changes.
        const a=g.attributes.position.array,bits=new Uint32Array(a.buffer,a.byteOffset,a.length)
        function digest(start,end){
          let h=0
          for(let i=start*3;i<end*3;i++)h=Math.imul(h^bits[i],16777619)
          return h
        }
        if(m.userData.fabric){
          window.hull.ensign=m.name===(['petya','grisha','kashin','kresta1','kresta2'].includes(model)?'Soviet ensign':['type21','bristol','leander','tribal','river','flower','tclass'].includes(model)?'White Ensign':['z36','viic'].includes(model)?'Naval cross':['gato','essex','casablanca'].includes(model)?'48-star ensign':model==='b1'?'Japanese naval ensign':'U.S. ensign')&&!!material.map&&!!g.attributes.uv
          window.hull.cloth=digest(0,a.length/3)
          window.hull.hoist=m.getWorldPosition(m.position.clone()).project(camera).toArray()
        }else{
          // Project actual vertices so an in-frame pivot cannot hide a clipped stern.
          if(window.measureBeam){
            let left=1,right=-1
            const v=m.position.clone()
            for(let i=0;i<a.length;i+=3){
              const x=v.fromArray(a,i).applyMatrix4(m.matrixWorld).project(camera).x
              left=Math.min(left,x)
              right=Math.max(right,x)
            }
            window.hull.span=[left,right]
          }
          if(!ranges.length)window.hull.fixed=digest(0,a.length/3)
          window.hull.triangles+=r.info.render.triangles-triangles
          for(const [a,b] of ranges)window.hull.parts.push(digest(a,b))
        }
        return result
      }
    })
  },{model,ranges})
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const use=s=>p.locator(s+':visible').press('Enter')
  const key=k=>p.keyboard.press(k)
  const tick=(ms=1200)=>p.clock.fastForward(ms)
  async function follow(){
    if(!await p.isVisible('#game.exterior #sea'))await key('v')
    await use('#contactToggle')
    const row=p.locator('#unitList [data-unit=P5]')
    assert.ok((await row.innerText()).includes(label))
    await row.press('Enter')
    if(await p.isVisible('#patrolDesk'))await key('Escape')
  }
  async function frame(name,ms=1200,save=true){
    await p.evaluate(beam=>{window.hull=null;window.measureBeam=beam},name==='beam')
    await tick(ms)
    const h=await p.evaluate(()=>window.hull)
    assert.deepEqual(errors,[])
    // Keep cloth last regardless of renderer draw order.
    if(h?.cloth!==undefined){
      if(batteries.length)assert.ok(h.ensign)
      h.parts.push(h.cloth)
    }
    if(!compact)console.log(model,name,await p.textContent('#clock'),h?.triangles,h?.distance,h?.eye,h?.parts)
    assert.equal(h?.triangles,name==='economy'||quality==='economy'?distant:triangles)
    if(name==='beam'){
      console.log(model,'beam span',h.span)
      assert.ok(h.span[0]>-.975&&h.span[1]<.975&&h.span[1]-h.span[0]>1)
    }
    const target=name==='detail'?h.hoist:h.center
    assert.ok(target.every(v=>Math.abs(v)<1))
    assert.equal(h.parts.length,name==='economy'?ranges.length:count)
    assert.ok((await p.textContent(['beam','quarter','detail'].includes(name)?'#subject':'#watch span')).includes(label))
    if(!compact&&save&&['moving','beam','quarter','economy'].includes(name))await p.screenshot({timeout:150000,path:out+'/'+model+'-'+name+'.jpg',quality:76})
    return h
  }
  await use('#newPatrol')
  await use('[data-act=planner]')
  await use('[data-mission=drill]')
  const options=await p.locator('#transitHull optgroup option').evaluateAll(rows=>rows.map(o=>o.value))
  assert.equal(options.length,63)
  assert.equal(new Set(options).size,63)
  if(compact)label=(await p.locator('#transitHull option[value="transit-'+model+'"]').textContent()).split(' · ')[0]
  await p.selectOption('#transitHull','transit-'+model)
  await use('#advancedPlan')
  await p.fill('#encounterNumber','4')
  await use('#advancedPlan')
  await use('[data-act=launchPlan]')
  await p.waitForSelector('#game.patrolShell')
  // Space can reopen Contacts while its button retains focus. Use the named control.
  await use('[data-act=pause]')
  await p.waitForSelector('[data-act=pause].active')
  await follow()
  const initial=await frame('initial')
  if(clip){
    await use('[data-act=pause]')
    for(let i=0;i<32;i++){
      await tick(125)
      await p.screenshot({timeout:150000,path:out+'/'+quality+'-'+i+'.jpg',quality:80})
      if(i%8===7)console.log(quality,i+1,await p.textContent('#clock'))
    }
    assert.equal(await p.textContent('#clock'),'00:04')
    const final=await p.evaluate(()=>window.hull)
    assert.notDeepEqual(final.position,initial.position)
    if(quality==='high')final.parts.forEach((v,i)=>assert.notEqual(v,initial.parts[i]))
    else assert.deepEqual(final.parts,initial.parts)
    assert.deepEqual(errors,[])
    await p.close()
    return
  }
  await use('[data-act=pause]')
  // The pennant loops in two seconds. Type 42 needs four for both aft mounts.
  const elapsed=batteries.length?(pin?3:4):1
  for(let i=1;i<elapsed;i++)await tick(1000)
  const moving=await frame('moving',1000)
  assert.notDeepEqual(moving.position,initial.position)
  moving.parts.forEach((part,i)=>assert.notEqual(part,initial.parts[i]))
  await use('[data-act=pause]')
  await p.waitForSelector('[data-act=pause].active')
  assert.equal(await p.textContent('#clock'),'00:0'+elapsed)
  const paused=await frame('paused')
  assert.deepEqual(paused.parts,moving.parts)
  if(!compact){
    await key('p')
    await p.selectOption('#orbit','beam')
    await tick()
    await p.locator('#sea').dispatchEvent('wheel',{deltaY:-360})
    assert.deepEqual((await frame('beam')).parts,moving.parts)
    if(pin||model==='ugra'){
      await p.selectOption('#orbit','quarter')
      assert.deepEqual((await frame('quarter')).parts,moving.parts)
    }
    if(pin){
      await p.selectOption('#orbit','detail')
      assert.deepEqual((await frame('detail')).parts,moving.parts)
      await p.screenshot({timeout:150000,path:out+'/'+model+'-detail.jpg',quality:84})
    }
    await key('Escape')
    const returned=await frame('returned')
    assert.deepEqual(returned.parts,moving.parts)
    assert.ok(Math.hypot(...returned.eye.map((v,i)=>v-paused.eye[i]))<1)
  }
  await key('Home')
  await tick()
  assert.match(await p.textContent('#watch span'),/Sable/)
  await key('v')
  await p.waitForSelector('#map:visible')
  await key('Escape')
  await use('[data-act=quit]')
  await use('[data-act=leaveBattle]')
  const resume='[data-act=continueBattle]'
  await p.waitForSelector(resume)
  const journal=()=>p.evaluate(()=>localStorage.getItem('abyss.single.1'))
  const saved=await journal()
  assert.ok(saved.includes('transit-'+model))
  if(model==='ugra'){
    // Use the isolated simulation, since the live checkout has the old tender.
    const {decodeBattle}=await import(pathToFileURL(resolve(dirname(file),'../single-check.js')))
    const {state}=decodeBattle(saved)
    const {slot,closes,opens}=state.battle.traffic
    assert.equal(state.battle.c.transit,'transit-ugra')
    assert.equal(slot,5)
    assert.equal(opens-closes,91)
    assert.equal(state.time,elapsed)
    const speed=state.contacts.find(c=>c.id==='P5').speed
    assert.ok(Math.abs(speed*.514444-660/91)<1e-8)
    console.log(model,'crossing seconds',opens-closes,'knots',speed)
  }
  await p.reload()
  await use(resume)
  await p.waitForSelector('#game.patrolShell')
  await follow()
  const restored=await frame('restored')
  assert.deepEqual(restored.parts,moving.parts)
  assert.equal(await journal(),saved)
  // playback.js poseBuffer aligns to the current tick on reload. Compare like endpoints below.
  const offset=Math.hypot(...restored.position.map((x,i)=>x-moving.position[i]))
  if(!compact)console.log(model,'live to restored distance',offset)
  if((pin&&batteries.length)||scanners.length){
    // The two distance gates are independent. Exercise them through normal
    // follow zoom and viewport changes at the same paused patrol second.
    // Orbit scales with ship length. Leave zoom headroom for CVN-68 and CV-12
    // and use a narrower viewport to reach the far gate on the frigate.
    // The short corvettes hit the zoom cap earlier. Extend the portrait axis.
    const portrait=({flower:1700,viic:1580,tclass:1280,gato:1180,b1:1030,grisha:1480,petya:1480,river:1240})[model]??960
    const deltaY=({nimitz:150,essex:320})[model]??820
    const [middle,far]=['emory','yellowstone'].includes(model)?[975,715]:
      ['nimitz','essex','ticonderoga','spruance','kidd','belknap','leahy','kresta1','kresta2'].includes(model)?[908,680]:[800,640]
    await p.locator('#sea').dispatchEvent('wheel',{deltaY})
    for(const [width,height,min,max] of [[middle,portrait,650,900],[far,portrait,900,Infinity],[1440,900,0,650]]){
      await p.evaluate(()=>window.hull=null)
      await p.setViewportSize({width,height})
      await tick()
      await tick()
      const h=await p.evaluate(()=>window.hull)
      console.log(model,'range',width,h?.distance,h?.triangles,h?.parts,h?.cloth)
      assert.ok(h.distance>=min&&h.distance<max)
      assert.equal(h.triangles,min?distant:triangles)
      assert.equal(h.cloth,min?undefined:moving.cloth)
      assert.deepEqual(h.parts,(min===900?initial:moving).parts.slice(0,ranges.length))
    }
    assert.equal(await journal(),saved)
  }
  await p.evaluate(()=>localStorage.setItem('options','{"quality":"economy"}'))
  await p.reload()
  await use(resume)
  await p.waitForSelector('#game.patrolShell')
  await follow()
  const low=await frame('economy')
  assert.deepEqual(low.position,restored.position)
  assert.deepEqual(low.parts,initial.parts.slice(0,ranges.length))
  if(compact){
    assert.ok(Number.isInteger(initial.fixed))
    for(const h of [moving,paused,restored,low])assert.equal(h.fixed,initial.fixed)
    console.log(model,'fixed',initial.fixed,'cloth',initial.cloth,moving.cloth,'live to restored distance',offset)
  }else if(pin||model==='ugra'){
    // Photo restores High even on Economy. Repeat the same broadside framing.
    await key('p')
    for(const angle of pin?['beam','detail']:['beam','quarter']){
      await p.selectOption('#orbit',angle)
      if(angle==='beam'){
        await tick()
        await p.locator('#sea').dispatchEvent('wheel',{deltaY:-360})
      }
      assert.deepEqual((await frame(angle,1200,false)).parts,moving.parts)
    }
    await key('Escape')
    const back=await frame('economy')
    assert.deepEqual(back.parts,low.parts)
    assert.ok(Math.hypot(...back.eye.map((v,i)=>v-low.eye[i]))<1)
  }
  assert.equal(await p.textContent('#clock'),'00:0'+elapsed)
  assert.equal(await journal(),saved)
  assert.deepEqual(errors,[])
  await p.close()
}
// Expected visible parts are independent of the packed records under test.
const subjects=new Map(Object.entries({
  ticonderoga:['Ticonderoga',9],nimitz:['Nimitz',13],
  perry:['Oliver Hazard Perry',6],spruance:['Spruance',10],
  type42:['Type 42',8],type22:['Type 22',8],
  udaloy:['Udaloy I',12],sovremenny:['Sovremenny',12],
  grisha:['Grisha III',7],petya:['Petya',5],
  viic:['Type VIIC',7],tclass:['T class',3],gato:['Gato',7],b1:['Type B1',5],
  essex:['Essex',33],casablanca:['Casablanca',11],
  flower:['Flower corvette',13],z36:['Type 1936A',15],
  tribal:['Tribal',15],river:['River',11],
  emory:['Emory S. Land',2],yellowstone:['Yellowstone',2],
  kresta1:['Kresta I',9],kresta2:['Kresta II',9],
  belknap:['Belknap',9],leahy:['Leahy',9],
  leander:['Leander',9],kashin:['Kashin',9],
  type21:['Type 21',9],bristol:['Bristol',13],
  adams:['Charles F. Adams',7],knox:['Knox',5],kidd:['Kidd',13],
  brooke:['Brooke',5],garcia:['Garcia',5],ugra:['Ugra',9],
  alfa:['Alfa',1],kilo:['Kilo',1],typhoon:['Typhoon',2],resolution:['Resolution',1]
}))
// --all also runs the remaining 8 pennant ships and 15 fixed hulls
// through movement, pause, High reload and Economy without Photo captures.
const flags=new Set(('forrestal kittyhawk kiev kirov kynda longbeach virginia '+
  'california').split(' '))
for(const model of Object.keys(assets))if(!subjects.has(model))subjects.set(model,[null,Number(flags.has(model))])
try{
  const all=models.length===1&&models[0]==='--all'
  if(all)assert.equal(subjects.size,63)
  const selected=clip?['type42']:all?subjects.keys():models.length?models:['ticonderoga','typhoon','type42']
  for(const model of selected){
    assert.ok(subjects.has(model),'Unknown patrol subject '+model)
    await patrol(model,...subjects.get(model))
  }
  if(clip)await patrol('type42',...subjects.get('type42'),'economy')
}finally{
  await browser.close()
}
