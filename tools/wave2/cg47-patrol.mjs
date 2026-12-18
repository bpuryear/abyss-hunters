// node tools/wave2/cg47-patrol.mjs dist/Abyss.html results/cg47 [nimitz]
// MODEL=<escort id> selects an escort. Add BEFORE=1 for the parent build.
// BEFORE_BOFORS=1 checks the four 1944 refits before the Photo preset.
// LIVE_BOFORS=1 MODEL=lst checks Keep angle in motion instead of save/reload.
// LIVE_RAILS=1 MODEL=kidd follows both arms through a reversal.
// LIVE_RAILS=1 MODEL=type21, leander or bristol follows the aft launcher.
// LIVE_RAILS=1 MODEL=leahy, longbeach or california also accepts SECOND=1 for station two.
// LIVE_RAILS=1 MODEL=adams, rommel or knox accepts STATION=mk42 or (except Knox) mk42b.
// Rommel defaults to STATION=single for the aft Mk 13.
// WASH=escort captures both sides of Rommel or Adams and checks the fitted breaker.
// WASH=escort-parent repeats that path against the previous offline build.
// WASH=shaft checks the shaft offset in the WASH=1 views.
// WASH=1 captures the wake at three seconds and the kept quarter at nine.
// WASH=parent takes the same views on the prior short-wake build.
// BOATS=1 MODEL=longbeach captures the starboard boats from the forward Phalanx orbit.
// BOATS=bridge MODEL=longbeach frames both bridge galleries from Deck detail.
// HULL_PAINT=1 MODEL=kirov captures a tight bow quarter and a low broadside.
// CRUISER_LIGHT=1 MODEL=virginia, california or longbeach saves matched 00:03 PNGs.
// GALLERY=pair or LIVE_GALLERY=pair checks the starboard pair on Kynda, Kresta I or Kirov.
// GALLERY=after or LIVE_GALLERY=after checks the port aft pair on Kirov.
// GALLERY=port or LIVE_GALLERY=port checks the low port pair on Kiev.
// GALLERY=bow or LIVE_GALLERY=bow checks the starboard bow pair on Kiev.
// GALLERY=1 MODEL=kiev captures only the aft pair at two zoom levels.
// LIVE_PHALANX=Port or Starboard MODEL=kidd, longbeach, california or virginia follows one mount and its shadow.
// LIVE_GALLERY=1 MODEL=kiev follows both aft guns through a subject switch.
// LIVE_KRESTA=1 MODEL=kresta1 or kresta2 keeps the AK-630 angle for six seconds.
// LIVE_KRESTA=parent captures the same times on the prior four-battery build.
// LIVE_BRIDGE=1 MODEL=kresta2 or rommel follows the starboard bridge wing through a subject switch.
// LIVE_RAILS=1 accepts STATION=shtorm, shtormb, volna, volnab, ak726 or ak726b where fitted.
// SHADOWS=0 checks the parent before adding shadows to the selected view.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {dirname,resolve} from 'node:path'
import {chromium} from 'playwright-core'

const [file,out,model=process.env.MODEL??'ticonderoga']=process.argv.slice(2)
const body=await readFile(file)
const support={lst:{role:'Landing ship',shape:'cargo'},cimarron:{role:'Oiler',shape:'tanker'}}[model]
const kiev=model==='kiev'
const jets=model==='forrestal'||model==='kittyhawk'
const carrier=model==='essex'||model==='casablanca'
const pacific=model==='gato'||model==='b1'
const boat=pacific||model==='viic'||model==='tclass'
const german=model==='viic'||model==='z36'
const signal=['tribal','river','z36','flower'].includes(model)
const wartime=!!support||carrier||boat||signal
const tender=['emory','yellowstone'].includes(model)
const nuclear=['longbeach','california','virginia'].includes(model)
const cruiserLight=process.env.CRUISER_LIGHT==='1'
if(cruiserLight)assert.ok(nuclear)
const longEscort=nuclear||model==='kirov'||kiev||jets||model==='cimarron'||carrier||tender||['kidd','belknap','leahy','kresta1','kresta2'].includes(model)
const royal=wartime&&!german&&!pacific&&!carrier&&!support||['bristol','type21','leander'].includes(model)
const soviet=['grisha','petya','kashin','kresta1','kresta2','kiev','kirov','kynda'].includes(model)
const kresta=model==='kresta1'||model==='kresta2'
const krestaParent=process.env.LIVE_KRESTA==='parent'
const krestaRun=krestaParent||process.env.LIVE_KRESTA==='1'
if(krestaRun)assert.ok(kresta)
const escort={
  longbeach:['Long Beach',219.8,22.3,6],california:['California',181.7,18.6,6],virginia:['Virginia',178,19.2,6],
  kynda:['Kynda',142.7,15.8,9],
  kirov:['Kirov',252,28.5,10],
  kiev:['Kiev',273,31,12],
  forrestal:['Forrestal',325,39.4,6],kittyhawk:['Kitty Hawk',323.8,39.6,6],
  cimarron:['Cimarron',169,22.9,13],lst:['LST-1',100,15.2,10],
  essex:['Essex',266,28.4,16],casablanca:['Casablanca',156.1,19.9,5],
  gato:['Gato',95,8.3,3],b1:['Type B1',108.7,9.3,2],
  viic:['Type VIIC',67.1,6.2,3],tclass:['T class',84,7.8,1],
  flower:['Flower corvette',62.5,10.1,6],z36:['Type 1936A',127,12,7],
  tribal:['Tribal',115,11.13,7],river:['River',91.8,11.2,5],
  emory:['Emory S. Land',196.3,25.9,0],yellowstone:['Yellowstone',196.3,25.9,0],
  kresta1:['Kresta I',156.5,17,krestaParent?4:8],kresta2:['Kresta II',158.5,16.9,krestaParent?4:8],
  belknap:['Belknap',166.7,16.8,4],leahy:['Leahy',162.5,16.2,4],
  leander:['Leander',113.4,13.1,4],kashin:['Kashin',144,15.8,4],
  grisha:['Grisha III',71.2,10.15,3],petya:['Petya',81.8,9.2,2],
  type21:['Type 21',117,12.7,4],bristol:['Bristol',154.5,16.8,6],
  garcia:['Garcia',126.3,13.5,2],brooke:['Brooke',126.3,13.5,2],
  rommel:['Rommel D187',133.2,14.3,3],
  kidd:['Kidd',171.6,16.8,6],adams:['Charles F. Adams',133.2,14.3,3],knox:['Knox',133.5,14.25,2]
}[model]
const { [model]:asset }=JSON.parse(await readFile(resolve(dirname(file),'../models/naval.json')))
// The parent of the lamp change already has the wartime deck refits.
const parent=process.env.BEFORE==='1'
const before=parent&&!(signal&&asset.batteries?.length)
const bofors=(carrier||!!support)&&!before&&process.env.BEFORE_BOFORS!=='1'
const cat=['type21','leander'].includes(model)&&!parent
const dart=model==='bristol'&&!parent
const mk26=['kidd','virginia','ticonderoga'].includes(model)&&!parent
const lamps=signal&&!parent?(model==='flower'?2:1):0
// California's low halyard remains inside the renderer's culling volume.
const flagCulledInDetail=!before&&(jets||kiev||['kirov','kynda','longbeach','virginia'].includes(model))
assert.ok(escort||['nimitz','ticonderoga'].includes(model))
if(escort){
  const {crossingHull}=await import('../../naval-register.js')
  assert.deepEqual(crossingHull('transit-'+model),{
    model,name:escort[0],nation:model==='rommel'?'West Germany':model==='b1'?'Japan':model==='flower'?'Canada':german?'Germany':soviet?'USSR':royal?'UK':'US',
    length:escort[1],beam:escort[2],
    kind:boat?'sub':'ship',year:support||pacific||carrier?1944:wartime?1943:1987,
    role:support?.role??(kiev||jets||carrier?'Carrier':boat?'Submarine':wartime?model==='flower'?'Corvette':model!=='river'?'Destroyer':'Frigate':
      tender?'Tender':nuclear||['belknap','leahy','kresta1','kresta2','kirov','kynda'].includes(model)?'Cruiser':'Escort'),
    shape:support?.shape??(kiev||jets||carrier?'carrier':boat?'sub':tender?'cargo':'escort')
  })
}
const ranges=(asset.batteries??[]).flatMap(({range:[a,b,c]})=>[[a,b],[b,c]])
for(const scanner of asset.scanners??[])ranges.push(scanner.range)
if(asset.lift)ranges.push(asset.lift.range)
if(escort){
  assert.equal(ranges.length,before?0:tender?1:escort[3]*2+Number(jets||kiev||model==='kirov'||model==='kynda'))
  let previous=0
  for(const [start,end] of ranges){
    assert.ok(start>=previous&&start<end&&end<=asset.vertices)
    previous=end
  }
}else assert.equal(ranges.length,asset.batteries?(model==='nimitz'?10:8):0)
await mkdir(out,{recursive:true})
const url='http://localhost/Abyss.html',errors=[]
const ten=['leahy','belknap','longbeach'].includes(model)&&!parent
const single=['brooke','california','rommel'].includes(model)&&!parent
const steam=['adams','knox'].includes(model)&&!parent
const gunViews=!parent&&['adams','rommel'].includes(model)?['mk42','mk42b']:steam?['mk42']:[]
const gunView=name=>gunViews.includes(name)
const eastern=!parent&&({
  kresta2:{shtorm:0,shtormb:1},
  kiev:{shtorm:1,shtormb:2,ak726:0,ak726b:3},
  kresta1:{volna:0,volnab:1},kynda:{volna:2,ak726:3,ak726b:4},
  kashin:{volna:1,volnab:2,ak726:0,ak726b:3},petya:{ak726:0,ak726b:1}
})[model]
const easternViews=Object.keys(eastern||{})
const easternPose=name=>easternViews.includes(name)
const paired=ten&&model!=='belknap'||single&&model==='california'
const rails=cat||mk26||dart||ten||single||steam||!!eastern
const launcher=eastern?easternViews[0]:steam?'steam':single?'single':ten?'mk10':dart?'seadart':cat?'seacat':'mk26'
const railRun=process.env.LIVE_RAILS==='1'
if(railRun)assert.ok(rails)
const pairZ={kynda:-15.85,kresta1:-10.22,kirov:-43.2}[model]
const hasPair=Number.isFinite(pairZ)&&!before&&!krestaParent
const galleries={1:['gallery',1,82.5],bow:['bowGallery',1,-40.7],port:['portGallery',-1,-52.5],pair:['pairGallery',1,pairZ],
  after:['aftPair',-1,54]}
const galleryOnly=Object.hasOwn(galleries,process.env.GALLERY)
const bridgeBoats=process.env.BOATS==='bridge'
const boats=bridgeBoats||process.env.BOATS==='1'
if(boats)assert.equal(model,'longbeach')
const hullPaint=process.env.HULL_PAINT==='1'
if(hullPaint)assert.equal(model,'kirov')
const [galleryView,gallerySide,galleryZ]=galleries[process.env.GALLERY||process.env.LIVE_GALLERY]??galleries[1]
const aftPair=galleryView==='aftPair'
const hasWing=['rommel','kresta2'].includes(model)&&!before
const bridgeRun=process.env.LIVE_BRIDGE==='1'
if(bridgeRun)assert.ok(hasWing&&!railRun)
const galleryRun=Object.hasOwn(galleries,process.env.LIVE_GALLERY)
if(galleryRun||galleryOnly)assert.ok(aftPair?model==='kirov'&&!before:galleryView==='pairGallery'?hasPair:kiev)
if(galleryRun)assert.ok(!before&&!railRun)
const side=process.env.LIVE_PHALANX
if(side)assert.ok((model==='kidd'||nuclear)&&['Port','Starboard'].includes(side)&&!before&&!railRun)
const phalanx=side&&'phalanx'+side
const platformRun=bridgeRun||galleryRun||!!phalanx
const live=krestaRun||process.env.LIVE_BOFORS==='1'||railRun||platformRun
if(live&&!krestaRun&&!railRun&&!platformRun)assert.ok(model==='lst'&&bofors&&process.env.SHADOWS!=='0')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  await patrol()
}finally{
  await browser.close()
}

async function patrol(){
  const p=await browser.newPage({offline:true,viewport:boats?{width:bridgeBoats?4400:2600,height:1200}:{width:1440,height:900},storageState:{cookies:[],
    origins:[{origin:new URL(url).origin,localStorage:[{name:'options',value:'{"quality":"high"}'}]}]}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html'}):r.abort())
  // Hash local vertices passed to the renderer, independent of heading or camera.
  // Both the upper hoist and the aftermost gun must clear the Photo toolbar.
  const landmarks=[]
  if(hullPaint)landmarks.push([0,10,-126],[0,7,126])
  if(bridgeBoats){
    for(const side of [1,-1])landmarks.push([9.5*side,14,-16],[9.5*side,14,-11],
      [9.35*side,11.5,-2],[10*side,17,-5],[10*side,17,8])
  }else if(boats)landmarks.push([6,12,36],[6,12,45],[9.61,9.6,58.27])
  else if(nuclear&&!before&&!phalanx){
    const mount=asset.batteries[{longbeach:1,california:5,virginia:1}[model]]
    landmarks.push(mount.base,mount.base.map((v,i)=>v+mount.joint[i]))
  }
  if(jets&&!before){
    // Keep the moving aircraft in frame at both ends of lift travel.
    const y=model==='forrestal'?63:66
    for(const h of [12,24])for(const end of [-7,7])landmarks.push([29.5,h,-y+end])
  }
  function checkLandmarks(points){
    assert.equal(points.length,landmarks.length)
    for(const [x,y,z] of points)
      assert.ok(Math.abs(x)<.94&&y>-.8&&y<.94&&Math.abs(z)<1,model+' deck framing')
  }
  const watched=[]
  if(phalanx){
    // Long Beach’s side-marked guns are not its centreline Phalanx pair.
    const i=model==='longbeach'?(side==='Port'?4:5):asset.batteries.findIndex(m=>m.side===(side==='Port'?-1:1))
    if(model==='longbeach')assert.equal(asset.batteries[i].side??0,0)
    assert.ok(i>=0)
    watched.push(i)
    const {base,joint}=asset.batteries[i]
    landmarks.push(base,base.map((v,j)=>v+joint[j]))
  }else if(galleryRun||aftPair){
    asset.batteries.forEach(({base,joint},i)=>{
      if(base[0]*gallerySide>0&&Math.abs(base[2]-galleryZ)<5){
        watched.push(i)
        landmarks.push(base,base.map((v,j)=>v+joint[j]))
      }
    })
    assert.equal(watched.length,2)
  }else if(kiev&&!before)for(const y of [16,21.4])for(const end of [-7,7])landmarks.push([-11.37,y,61+end])
  if(model==='kresta2'&&!before)landmarks.push([6.37,10.1,-19],[5.8,17.1,-27.3],[7,15,-17])
  if(model==='rommel'&&!before)landmarks.push([6.4,12.3,-30],[4.4,12.8,-34],[5.85,8.8,-21],[6.8,1.74,-38.8])
  if(model==='kynda'&&!before&&!galleryRun)for(const x of [-4,4])for(const z of [-39,-29])landmarks.push([x,9,z])
  if(model==='kirov'&&!before&&!galleryRun&&!aftPair)landmarks.push([0,8.25,78],[0,11.92,78],[0,12,67],[0,15.67,67])
  if(support&&!before){
    const aft=asset.batteries.reduce((a,b)=>a.base[2]>b.base[2]?a:b)
    landmarks.push(asset.pin.slice(0,3),aft.base.map((v,i)=>v+aft.joint[i]))
  }
  const twinRange=!before&&['grisha','kresta1','kresta2'].includes(model)
    ?asset.batteries.at(model==='grisha'?1:3).range:null
  // Find the closest mount independently of the preset's choice of station.
  const stations=bofors||rails?asset.batteries.map(({base,joint,range})=>({base,joint,range})):null
  const wash=process.env.WASH
  await p.addInitScript(({ranges,model,landmarks,twinRange,stations,rails,live,wash,cruiserLight})=>{
    const events=window.__THREE_DEVTOOLS__=new EventTarget()
    events.addEventListener('observe',({detail:r})=>{
      if(!r.isWebGLRenderer||r.domElement.id!=='sea')return
      const draw=r.renderBufferDirect
      let depthDraws=0,caster,snapshot
      r.renderBufferDirect=function(camera,scene,g,material,m){
        const {frame,triangles,calls}=r.info.render
        const result=draw.apply(this,arguments)
        // Three resets draw counters before the color pass. Count actual
        // depth submissions across the entire camera change, including ticks.
        if(material.isMeshDepthMaterial){
          if(r.info.render.calls>calls){
            depthDraws++
            caster=g.attributes.position.array
            if(live)snapshot=new Uint32Array(caster.slice().buffer)
          }
          return result
        }
        if(!camera.isPerspectiveCamera||r.info.render.triangles===triangles)return result
        if(wash&&material.uniforms?.hullCount?.value){
          const u=material.uniforms
          window.wash={frame,render:r.info.render,profiles:u.wakeProfile.value.slice(0,u.hullCount.value).map(v=>v.toArray())}
        }
        if(wash?.startsWith('escort')&&material.uniforms?.vessel&&material.uniforms?.noiseField){
          window.bow={frame,fitted:!!material.uniforms.adamsHull?.value,
            vessel:material.uniforms.vessel.value.toArray(),triangles:r.info.render.triangles-triangles}
        }
        // The lenses draw independently of the hull, in either submission order.
        if(window.lenses?.frame!==frame)window.lenses={frame,ids:new Set()}
        if(m.name==='Signal lens')window.lenses.ids.add(m.id)
        const ship=m.parent
        if(ship?.userData.naval!==model)return result
        // Reuse one camera and scene between animation ticks. Even a paused
        // orbit settles by fractions of a pixel between ordinary captures.
        if(cruiserLight)window.previewPaint=loss=>{
          ship.userData.setDamage(loss)
          r.render(scene,camera)
          return r.domElement.toDataURL().split(',')[1]
        }
        // There can be a second Type 1936A on screen. Follow keeps the
        // selected crossing closest. Never mix one hull with another's flag.
        const distance=camera.position.distanceTo(ship.position)
        if(window.ship?.frame===frame&&window.ship.id!==ship.id&&distance>=window.ship.distance)return result
        if(window.ship?.frame!==frame||window.ship.id!==ship.id)window.ship={frame,id:ship.id,distance,position:ship.position.toArray(),
          eye:ship.worldToLocal(camera.position.clone()).toArray(),cloth:null}
        const a=g.attributes.position.array,bits=new Uint32Array(a.buffer,a.byteOffset,a.length)
        function digest([start,end]){
          let h=0
          for(let i=start*3;i<end*3;i++)h=Math.imul(h^bits[i],16777619)
          return h
        }
        if(m.userData.fabric){
          window.ship.cloth=digest([0,a.length/3])
          window.ship.flag=m.name
          window.ship.textured=!!material.map&&!!g.attributes.uv
        }else{
          window.ship.depthDraws=depthDraws
          window.ship.hullCasts=m.castShadow&&caster===a
          window.ship.receives=m.receiveShadow
          if(live&&caster===a)window.ship.samePose=bits.every((v,i)=>v===snapshot[i])
          window.ship.triangles=r.info.render.triangles-triangles
          window.ship.mounts=ranges.map(digest)
          let subjectRange=twinRange
          if(stations){
            const distance=({base})=>Math.hypot(...base.map((v,i)=>v-window.ship.eye[i]))
            // Kidd's high Phalanx can be nearer the eye while entirely
            // off screen. Identify the joint closest to the optical axis.
            function offset({base,joint}){
              const point=ship.position.clone().fromArray(base)
              point.x+=joint[0]
              point.y+=joint[1]
              point.z+=joint[2]
              point.applyMatrix4(m.matrixWorld).project(camera)
              return Math.abs(point.z)<1?Math.hypot(point.x,point.y):Infinity
            }
            // A distant mount on Kiev can project onto the centreline
            // behind the selected one. Compare only local deck stations.
            const metric=rails?part=>distance(part)<25?offset(part):Infinity:distance
            const nearest=stations.reduce((a,b)=>metric(a)<metric(b)?a:b)
            window.ship.station=stations.indexOf(nearest)
            // A tall pedestal places the pivot above center. Measure the full
            // assembly whenever its pivot projects inside the view circle.
            const radius=['bristol','belknap','leahy','longbeach','brooke','california','rommel','adams','knox','kynda','kresta1','kresta2','kiev','kashin','petya'].includes(model)?1:.25
            if(rails?offset(nearest)<radius:distance(nearest)<12)subjectRange=nearest.range
          }
          if(subjectRange){
            const v=ship.position.clone()
            let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity
            for(let i=subjectRange[0];i<subjectRange[2];i++){
              v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m.matrixWorld).project(camera)
              left=Math.min(left,v.x)
              right=Math.max(right,v.x)
              bottom=Math.min(bottom,v.y)
              top=Math.max(top,v.y)
            }
            window.ship.bounds=[left,right,bottom,top]
          }
          window.ship.landmarks=landmarks.map(point=>
            ship.localToWorld(ship.position.clone().fromArray(point)).project(camera).toArray())
        }
        return result
      }
    })
  },{ranges,model,landmarks,twinRange,stations,rails,live,wash,cruiserLight})
  const start=new Date('2026-01-01')
  await p.clock.install({time:start})
  await p.goto(url)
  await p.clock.pauseAt(new Date(+start+60000))
  const use=s=>p.locator(s+':visible').press('Enter')
  const key=k=>p.keyboard.press(k)
  const tick=(ms=1200)=>p.clock.fastForward(ms)
  async function follow(){
    if(!await p.isVisible('#game.exterior #sea'))await key('v')
    // Main now exposes Contacts directly. The art parent has a station menu.
    if(await p.isVisible('#stationsToggle')){
      await use('#stationsToggle')
      await p.getByRole('button',{name:'Contacts',exact:true}).press('Enter')
    }else await use('#contactToggle')
    const row=p.locator('#unitList [data-unit]').filter({hasText:/Transit/i})
    assert.ok((await row.innerText()).toLowerCase().replaceAll(' ','').includes(escort ? escort[0].toLowerCase().replaceAll(' ','') : model))
    await row.press('Enter')
    if(await p.isVisible('#patrolDesk'))await key('Escape')
  }
  let previousDraws=0
  async function frame(name,ms=1200,far=false){
    await p.evaluate(()=>{window.ship=window.lenses=null})
    await tick(ms)
    const [s,countLit]=await p.evaluate(()=>[window.ship,window.lenses?.ids.size])
    const lit=name==='lamp'||name==='lampReload'
    if(lamps)console.log(name,'signal lenses',countLit)
    assert.equal(countLit,lit?lamps:0,name+' signal lens meshes')
    assert.deepEqual(errors,[])
    if(name==='switched')return
    console.log(name,await p.textContent('#clock'),s?.triangles,s?.mounts,s?.cloth,s?.eye.map(Math.round))
    assert.equal(s?.triangles,far?asset.distant:asset.triangles)
    const detail=['detail','recovered','zoomed'].includes(name)
    const battery=name===phalanx||easternPose(name)||gunView(name)||rails&&name.startsWith(launcher)||bofors&&(name==='bofors'||name==='boforsReload'||name==='boforsZoom')
    const shadow=process.env.SHADOWS!=='0'&&(nuclear&&!before&&detail||battery||name==='bridge'||name===galleryView||
      name==='ak630'&&kresta&&!krestaParent)
    const count=s.depthDraws-previousDraws
    previousDraws=s.depthDraws
    console.log(name,'depth draws',count,'hull casts',s.hullCasts,'receives',s.receives)
    assert.equal(count,Number(shadow&&name!=='zoomed'&&name!=='boforsZoom'),name+' shadow draw count')
    assert.equal(s.hullCasts,shadow,name+' hull caster')
    assert.equal(s.receives,shadow,name+' hull receiver')
    if(landmarks.length&&(galleryRun?name===galleryView:hasWing?name==='bridge':detail&&name!=='zoomed')){
      console.log(galleryRun?galleryView:hasWing?'bridge wing':nuclear?'bearing and hinge':model==='kynda'?'forward bank':model==='kirov'?'aft turrets':kiev?'Kamov bounds':jets?'lift limits':'hoist and after gun',s.landmarks)
      checkLandmarks(s.landmarks)
    }
    // The twin view can include the masthead on the smaller subjects.
    // Verify the ensign and its paused pose whenever it is submitted.
    const offFlag=(name==='bridge'&&model==='rommel')||name===galleryView||name==='ak630'||name==='sparrow'||(flagCulledInDetail&&detail)
    if(name!==phalanx&&!easternPose(name)&&!gunView(name)&&!name.startsWith(launcher)&&!name.startsWith('bofors')&&name!=='ak725'&&!lit&&name!=='lampKept')assert.equal(s.cloth===null,far||offFlag||((tender||wartime)&&before))
    if(escort&&s.cloth!==null&&asset.pin){
      assert.equal(s.flag,before?'Yard pennant':support||carrier||model==='gato'?'48-star ensign':model==='rommel'?'Bundesmarine ensign':model==='b1'?'Japanese naval ensign':german?'Naval cross':soviet?'Soviet ensign':royal?'White Ensign':'U.S. ensign')
      assert.equal(s.textured,!before)
    }
    if(cruiserLight){
      if(['moving','beam','port','quarter','high','detail','distant'].includes(name)){
        assert.match(await p.textContent('#clock'),/^00:03( |$)/)
        await p.screenshot({timeout:120000,path:out+'/'+name+'.png'})
      }
    }else if(!bridgeBoats&&!galleryOnly&&(name===phalanx||easternPose(name)||['moving','beam','quarter','detail','bridge',galleryView,'sparrow','ak630','ak725','lamp','bofors','mk26','seacat','seadart','mk10','mk10b','single','singleb','steam','mk42','mk42b','economy','recovered'].includes(name)))
      await p.screenshot({timeout:120000,path:out+'/'+name+'.jpg',quality:91})
    return {...s,parts:s.cloth===null?s.mounts:[...s.mounts,s.cloth]}
  }
  await use('#newPatrol')
  await use('[data-act=planner]')
  await use('[data-mission=drill]')
  await p.selectOption('#transitHull','transit-'+model)
  await use('#advancedPlan')
  await p.fill('#encounterNumber','4')
  await use('#advancedPlan')
  await use('[data-act=launchPlan]')
  await use('[data-act=pause]')
  await tick()
  await follow()
  const initial=await frame('initial')
  await use('[data-act=pause]')
  await tick(1000)
  await tick(1000)
  const moving=await frame('moving',1000)
  assert.notDeepEqual(moving.position,initial.position)
  moving.parts.forEach((part,i)=>assert.notEqual(part,initial.parts[i]))
  await use('[data-act=pause]')
  assert.equal(await p.textContent('#clock'),'00:03')
  const paused=await frame('paused')
  assert.deepEqual(paused.parts,moving.parts)
  await key('p')
  if(kresta||hasPair)assert.equal(await p.locator('#pairGalleryAngle:not([hidden])').count(),Number(hasPair))
  const aftOption=p.locator('#aftPairAngle:not([hidden])')
  if(model!=='kirov'||before)assert.equal(await aftOption.count(),0)
  if(aftPair)assert.equal(await aftOption.textContent(),'Aft AK-630 pair')
  if(boats){
    // Deck detail centres on the forward launcher. Frame the bridge on
    // opposite edges of the wide viewport. Drag changes angles by .006 rad/px.
    const shots=bridgeBoats?[
      ['starboard',68,5,{x:172,y:152,width:1024,height:600},5,0],
      ['port',710,28,{x:3204,y:152,width:1024,height:600},5,5]
    ]:[
      ['launch',21,95,{x:1700,y:365,width:900,height:665},2],
      ['boats-high',28,144,{x:1340,y:412,width:1260,height:704},3]
    ]
    const {width,height}=p.viewportSize()
    for(const [name,dx,dy,clip,count,start=0] of shots){
      await p.selectOption('#orbit',bridgeBoats?'detail':'phalanxStarboard')
      await tick()
      await p.mouse.move(550,350)
      await p.mouse.down()
      await p.mouse.move(550+dx,350+dy)
      await p.mouse.up()
      await p.locator('#sea').dispatchEvent('wheel',{deltaY:640})
      await tick()
      assert.equal(await p.inputValue('#orbit'),'free')
      assert.match(await p.textContent('#clock'),/^00:03( |$)/)
      assert.deepEqual(errors,[])
      const view=await p.evaluate(()=>window.ship)
      assert.deepEqual(view.mounts,moving.mounts)
      assert.equal(view.triangles,asset.triangles)
      console.log(name,view.eye,view.landmarks)
      assert.equal(view.landmarks.length,landmarks.length)
      for(const [x,y,z] of view.landmarks.slice(start,start+count)){
        const u=width/2*(1+x)-clip.x,v=height/2*(1-y)-clip.y
        assert.ok(u>35&&u<clip.width-35&&v>35&&v<clip.height-35&&Math.abs(z)<1,'inside '+name+' crop')
      }
      await p.screenshot({clip,path:out+'/'+name+'.jpg',timeout:120000,quality:95})
    }
    return
  }
  if(hullPaint){
    // Lower Quarter to expose the bow plating. Beam keeps the waterline
    // nearly level at the closest zoom allowed by the normal orbit.
    for(const [name,angle,deltaY] of [['tight','quarter',-190],['plating','beam',-650]]){
      await p.selectOption('#orbit',angle)
      await tick()
      if(angle==='quarter'){
        await p.mouse.move(550,350)
        await p.mouse.down()
        await p.mouse.move(550,333)
        await p.mouse.up()
      }
      await p.locator('#sea').dispatchEvent('wheel',{deltaY})
      await tick()
      assert.equal(await p.inputValue('#orbit'),'free')
      assert.match(await p.textContent('#clock'),/^00:03( |$)/)
      assert.deepEqual(errors,[])
      const {landmarks:[bow,stern],mounts,triangles}=await p.evaluate(()=>window.ship)
      assert.deepEqual(mounts,moving.mounts)
      assert.equal(triangles,asset.triangles)
      const width=Math.abs(bow[0]-stern[0])/2
      console.log(name,'projected length',Math.round(width*100)+'%',bow,stern)
      if(name==='tight')assert.ok(width>.63&&width<.78&&Math.max(Math.abs(bow[0]),Math.abs(stern[0]))<1)
      else assert.ok(width>.9)
      await p.screenshot({path:out+'/'+name+'.jpg',timeout:120000,quality:95})
    }
    return
  }
  if(galleryOnly){
    await p.selectOption('#orbit',galleryView)
    for(const name of ['gallery','galleryWide']){
      if(name==='galleryWide')await p.locator('#sea').dispatchEvent('wheel',{deltaY:500})
      await tick(1200)
      assert.deepEqual(errors,[])
      if(aftPair)checkLandmarks(await p.evaluate(()=>window.ship.landmarks))
      await p.screenshot({path:out+'/'+name+'.jpg',timeout:120000,quality:91})
    }
    if(galleryView==='portGallery'){
      // The normal moving view looks at starboard. Swing around from
      // Beam to see how the port face reads with the whole hull in frame.
      await p.selectOption('#orbit','beam')
      await tick(1200)
      await p.mouse.move(370,410)
      await p.mouse.down()
      await p.mouse.move(991,424)
      await p.mouse.up()
      await p.locator('#sea').dispatchEvent('wheel',{deltaY:-355})
      await tick(1600)
      assert.equal(await p.inputValue('#orbit'),'free')
      await p.screenshot({path:out+'/portQuarter.jpg',timeout:120000,quality:91})
      assert.deepEqual(errors,[])
    }
    return
  }
  if(krestaRun){
    const option=p.locator('#orbit #akAngle[value=ak630]:not([hidden])')
    assert.equal(await option.count(),1)
    await p.selectOption('#orbit','ak630')
    const first=await frame('ak630')
    assert.deepEqual(first.mounts,moving.mounts)
    if(!krestaParent)assert.ok(first.samePose)
    await use('[data-act=keepPhoto]')
    const changed=new Set()
    for(let i=0;i<=6;i++){
      if(i===1)await use('[data-act=pause]')
      await tick(1000)
      const s=await p.evaluate(()=>window.ship)
      const clock=await p.textContent('#clock')
      assert.match(clock,new RegExp('^00:0'+(3+i)+'( |$)'))
      assert.deepEqual(errors,[])
      assert.equal(s.id,first.id)
      assert.equal(s.depthDraws,first.depthDraws+(krestaParent?0:i))
      assert.equal(s.hullCasts,!krestaParent)
      assert.equal(s.receives,!krestaParent)
      if(!krestaParent)assert.ok(s.samePose)
      if(!i)assert.deepEqual(s.mounts,first.mounts)
      for(let j=8;j<ranges.length;j++)if(s.mounts[j]!==first.mounts[j])changed.add(j)
      console.log('ak630',clock,s.depthDraws,s.samePose,s.mounts.slice(8))
      if(i===3||i===6)await p.screenshot({path:out+'/ak630-'+(3+i)+'.jpg',quality:91,timeout:120000})
    }
    for(let j=8;j<ranges.length;j++)
      assert.ok(changed.has(j),'AK-630 battery '+Math.floor(j/2)+(j%2?' barrel':' train')+' moved')
    await use('[data-act=pause]')
    await key('p')
    assert.equal(await p.inputValue('#orbit'),'ak630')
    const subject=await p.innerText('#subject')
    await use('[data-act=switchBoat]')
    assert.notEqual(await p.innerText('#subject'),subject)
    assert.equal(await option.count(),0)
    assert.equal(await p.inputValue('#orbit'),'quarter')
    await frame('switched')
    return
  }
  const compareBow=wash==='escort'||wash==='escort-parent'
  if(wash==='1'||wash==='shaft'||wash==='parent'||compareBow){
    const {crossingHull}=await import('../../naval-register.js')
    const {beam,length,kind}=crossingHull('transit-'+model)
    assert.equal(kind,'ship')
    // Quarter starts at 2.18 radians. Drag toward the stern at .006 rad/px.
    async function capture(name){
      assert.deepEqual(errors,[])
      const stats=await p.evaluate(()=>{
        const {frame,render,profiles}=window.wash
        return {current:frame===window.ship.frame,profiles,calls:render.calls,triangles:render.triangles}
      })
      assert.ok(stats.current)
      assert.ok(stats.profiles.some(([half,speed,run])=>Math.abs(half*2-beam)<.01&&speed>0&&
        (wash==='parent'?run===0:Math.abs(run-Math.min(550,length*1.65)*(.35+.65*speed))<.01)),JSON.stringify(stats))
      if(wash==='shaft'){
        const shaft=['rommel','adams','kidd'].includes(model)?beam*.21:0
        assert.ok(stats.profiles.some(([half,speed,run,offset])=>
          half*2===beam&&speed>0&&run>1&&offset===shaft),JSON.stringify(stats))
      }
      if(compareBow){
        const bow=await p.evaluate(()=>window.bow)
        assert.equal(bow.fitted,wash==='escort')
        assert.ok(await p.evaluate(()=>window.bow.frame===window.ship.frame))
        assert.deepEqual(bow.vessel.slice(0,2),[length,beam])
        assert.ok(bow.vessel[2]>0&&bow.triangles>0&&bow.triangles<4000)
        console.log('spray',JSON.stringify(bow))
      }
      console.log(name,await p.textContent('#clock'),await p.evaluate(()=>window.ship.eye.map(Math.round)),JSON.stringify(stats))
      await p.screenshot({path:out+'/'+name+'.jpg',quality:91,timeout:120000})
    }
    if(compareBow){
      // Mirror the beam and quarter angles by dragging twice their initial yaw.
      for(const [angle,dx,zoom] of [['beam',524,-480],['quarter',727,-180]]){
        await p.selectOption('#orbit',angle)
        await tick()
        await p.locator('#sea').dispatchEvent('wheel',{deltaY:zoom})
        await tick()
        await capture(angle)
        await p.mouse.move(295,350)
        await p.mouse.down()
        await p.mouse.move(295+dx,350)
        await p.mouse.up()
        await tick()
        await capture(angle+'-port')
      }
    }else for(const [name,dx,dy,zoom] of [['stern',363,47,510],['overhead',101,180,500],['quarter',244,60,350]]){
      await p.selectOption('#orbit','quarter')
      await tick()
      await p.mouse.move(550,350)
      await p.mouse.down()
      await p.mouse.move(550+dx,350+dy)
      await p.mouse.up()
      assert.equal(await p.inputValue('#orbit'),'free')
      await p.locator('#sea').dispatchEvent('wheel',{deltaY:zoom})
      await tick()
      await capture(name)
    }
    await use('[data-act=keepPhoto]')
    await tick()
    await use('[data-act=pause]')
    for(let i=0;i<6;i++)await tick(1000)
    assert.match(await p.textContent('#clock'),/^00:09( |$)/)
    await use('[data-act=pause]')
    await key('p')
    await tick()
    await capture(compareBow?'port9':'quarter9')
    return
  }
  async function checkLamp(name){
    assert.match(await p.textContent("#clock"),/^00:03( |$)/)
    const view=await frame(name)
    assert.deepEqual(view.mounts,name==="lampKept"?initial.mounts:moving.mounts)
    if(view.cloth!==null)assert.equal(view.cloth,moving.cloth)
  }
  assert.equal(await p.locator('#orbit #mk26Angle[value=mk26]:not([hidden])').count(),Number(mk26))
  assert.equal(await p.locator('#orbit #seacatAngle[value=seacat]:not([hidden])').count(),Number(cat))
  assert.equal(await p.locator('#orbit #seadartAngle[value=seadart]:not([hidden])').count(),Number(dart))
  assert.equal(await p.locator('#orbit #mk10Angle[value=mk10]:not([hidden])').count(),Number(ten))
  assert.equal(await p.locator('#orbit #mk10bAngle[value=mk10b]:not([hidden])').count(),Number(ten&&paired))
  assert.equal(await p.locator('#orbit #singleAngle[value=single]:not([hidden])').count(),Number(single))
  assert.equal(await p.locator('#orbit #singlebAngle[value=singleb]:not([hidden])').count(),Number(single&&paired))
  for(const key of ['steam','mk42','mk42b']){
    const option=p.locator('#orbit #'+key+'Angle[value='+key+']:not([hidden])')
    assert.equal(await option.count(),Number(key==='steam'?steam:gunView(key)))
  }
  for(const view of ['shtorm','shtormb','volna','volnab','ak726','ak726b']){
    const option=p.locator('#orbit #'+view+'Angle[value='+view+']:not([hidden])')
    assert.equal(await option.count(),Number(easternPose(view)))
  }
  async function checkRails(name){
    const second=name.startsWith(launcher+'b')
    const key=name.replace(/Reload$/,'')
    await p.selectOption('#orbit',key)
    const view=await frame(name)
    console.log(name,'station',view.station,'bounds',view.bounds)
    assert.deepEqual(view.mounts,moving.mounts)
    const expected=eastern?eastern[key]:gunView(key)?gunViews.indexOf(key):
      gunViews.length?asset.batteries.length-1:second?1:
      ten||model==='virginia'||model==='california'?0:1
    assert.equal(view.station,expected)
    const [left,right,bottom,top]=view.bounds
    assert.ok(left>-.94&&right<.94&&bottom>-.80&&top<.94,launcher+' framing')
    assert.ok(right-left>.25,launcher+' close-up')
    return view
  }
  const lampOption=p.locator('#orbit #lampAngle[value=lamp]:not([hidden])')
  assert.equal(await lampOption.count(),Number(!!lamps))
  const boforsOption=p.locator('#orbit #boforsAngle[value=bofors]:not([hidden])')
  assert.equal(await boforsOption.count(),Number(bofors))
  async function checkBofors(name){
    await p.selectOption('#orbit','bofors')
    const view=await frame(name)
    assert.match(await p.textContent('#clock'),/^00:03( |$)/)
    assert.deepEqual(view.mounts,moving.mounts)
    if(view.cloth!==null)assert.equal(view.cloth,moving.cloth)
    console.log(name,'station',view.station,'bounds',view.bounds)
    assert.equal(asset.batteries[view.station].joint[1],1.55,'nearest mount is a 40 mm Bofors')
    const [left,right,bottom,top]=view.bounds
    assert.ok(left>-.94&&right<.94&&bottom>-.80&&top<.94,'Bofors framing')
    assert.ok(right-left>.25,'Bofors close-up')
    return view
  }
  if(railRun){
    const second=process.env.SECOND==='1'
    if(second)assert.ok(paired)
    const station=(gunViews.length||eastern)&&process.env.STATION||(second?launcher+'b':launcher)
    if(eastern)assert.ok(easternPose(station))
    if(gunViews.length)assert.ok(station===launcher||gunView(station))
    const first=await checkRails(station)
    await use('[data-act=keepPhoto]')
    await tick()
    await use('[data-act=pause]')
    for(let i=1;i<=6;i++){
      await tick(1000)
      const s=await p.evaluate(()=>window.ship)
      const [left,right,bottom,top]=s.bounds
      console.log('underway',i+3,s.depthDraws,s.samePose,s.bounds.map(x=>x.toFixed(3)))
      assert.equal(s.station,first.station)
      assert.ok(s.samePose&&s.hullCasts&&s.receives)
      assert.equal(s.depthDraws,first.depthDraws+i)
      assert.ok(left>-.98&&right<.98&&bottom>-.98&&top<.98)
      if(i===6){
        const hinge=first.station*2
        assert.notEqual(s.mounts[hinge],first.mounts[hinge])
        assert.notEqual(s.mounts[hinge+1],first.mounts[hinge+1])
        await p.screenshot({path:out+'/underway.jpg',timeout:120000,quality:91})
      }
    }
    assert.match(await p.textContent('#clock'),/^00:09( |$)/)
    assert.deepEqual(errors,[])
    return
  }
  if(live&&!platformRun){
    const first=await checkBofors('bofors')
    assert.equal(first.station,0)
    await use('[data-act=keepPhoto]')
    await tick()
    // LST-340's bow mount dwells from 2.12 to 3.82 s. Its shadow still
    // follows hull motion. The next sample after the dwell changes both axes.
    for(let step=0;step<=5;step++){
      if(step===1)await use('[data-act=pause]')
      if(step)await tick(200)
      const s=await p.evaluate(()=>window.ship)
      assert.equal(s.station,first.station)
      assert.ok(s.hullCasts&&s.receives&&s.samePose)
      assert.equal(s.depthDraws,first.depthDraws+step)
      console.log('live',step,s.depthDraws,s.samePose,s.mounts.slice(0,2))
      for(const j of [0,1])assert.equal(s.mounts[j]===first.mounts[j],step<5)
      if(!step||step===5)await p.screenshot({path:out+'/live'+step+'.jpg',quality:91})
    }
    assert.match(await p.textContent('#clock'),/^00:04( |$)/)
    assert.deepEqual(errors,[])
    return
  }
  const wing=p.locator('#bridgeAngle:not([hidden])')
  assert.equal(await wing.count(),Number(hasWing))
  const gallery=p.locator('#galleryAngle:not([hidden])')
  assert.equal(await gallery.count(),Number(kiev&&!before))
  const phalanxOptions=p.locator('#orbit :is(#phalanxPortAngle,#phalanxStarboardAngle):not([hidden])')
  if(phalanx){
    const labels=model==='kidd'||model==='longbeach'?['aft','forward']:['port','starboard']
    assert.equal(await phalanxOptions.count(),2)
    for(const [i,key] of ['phalanxPort','phalanxStarboard'].entries()){
      const option=p.locator('#orbit #'+key+'Angle[value='+key+']')
      assert.equal(await option.textContent(),'Phalanx '+labels[i])
    }
  }
  function checkPhalanx(frame){
    if(!phalanx)return
    checkLandmarks(frame.landmarks)
    const [left,right,bottom,top]=frame.bounds
    console.log(phalanx,frame.station,frame.bounds)
    assert.equal(frame.station,watched[0])
    assert.ok(left>-.94&&right<.94&&bottom>-.8&&top<.94&&right-left>.2,phalanx+' framing')
  }
  if(galleryRun)assert.equal(await p.locator('#'+galleryView+'Angle:not([hidden])').count(),1)
  if(galleryRun&&kiev)assert.equal(await p.locator('#bowGalleryAngle:not([hidden])').count(),1)
  if(phalanx||galleryRun||await wing.count()){
    const view=phalanx||(galleryRun?galleryView:'bridge')
    await p.selectOption('#orbit',view)
    const platform=await frame(view)
    checkPhalanx(platform)
    if(model==='kresta2')assert.equal(platform.cloth,moving.cloth)
    assert.deepEqual(platform.mounts,moving.mounts)
    if(platformRun){
      assert.ok(platform.samePose)
      await use('[data-act=keepPhoto]')
      await tick()
      const kept=await p.evaluate(()=>window.ship)
      assert.ok(kept.samePose&&kept.hullCasts&&kept.receives)
      checkPhalanx(kept)
      assert.deepEqual(kept.mounts,platform.mounts)
      assert.equal(kept.depthDraws,platform.depthDraws)
      await use('[data-act=pause]')
      for(let i=1;i<=6;i++){
        await tick(1000)
        const s=await p.evaluate(()=>window.ship)
        assert.ok(s.samePose&&s.hullCasts&&s.receives)
        checkPhalanx(s)
        assert.equal(s.depthDraws,platform.depthDraws+i)
        if(!phalanx)checkLandmarks(s.landmarks)
        if(i===6)assert.notDeepEqual(s.mounts,platform.mounts)
        if(i===6)for(const gun of watched){
          assert.notEqual(s.mounts[2*gun],platform.mounts[2*gun])
          assert.notEqual(s.mounts[2*gun+1],platform.mounts[2*gun+1])
        }
        console.log(view,'underway',await p.textContent('#clock'),s.depthDraws,s.samePose)
      }
      assert.match(await p.textContent('#clock'),/^00:09( |$)/)
      await p.screenshot({path:out+'/underway.jpg',timeout:120000,quality:91})
      await use('[data-act=pause]')
      await key('p')
      assert.equal(await p.inputValue('#orbit'),view)
      const subject=await p.innerText('#subject')
      await use('[data-act=switchBoat]')
      assert.notEqual(await p.innerText('#subject'),subject)
      assert.equal(await p.locator('#'+view+'Angle:not([hidden])').count(),0)
      if(phalanx)assert.equal(await phalanxOptions.count(),0)
      assert.equal(await p.inputValue('#orbit'),'quarter')
      await frame('switched')
      assert.deepEqual(errors,[])
      return
    }
  }
  let detailEye,boforsView
  for(const angle of ['beam','quarter','detail']){
    await p.selectOption('#orbit',angle)
    if(angle==='beam'||(escort&&angle==='quarter')){
      await tick()
      await p.locator('#sea').dispatchEvent('wheel',{deltaY:angle==='quarter'?-180:escort&&!longEscort?-480:-360})
    }
    const view=await frame(angle)
    if(angle==='detail')detailEye=view.eye
    assert.deepEqual(view.parts,flagCulledInDetail&&angle==='detail'?moving.mounts:moving.parts)
    if(cruiserLight&&angle==='beam'){
      const panels=[]
      for(const [i,loss] of [0,1,2,0].entries()){
        const png=Buffer.from(await p.evaluate(n=>window.previewPaint(n),loss),'base64')
        await writeFile(out+'/'+['clean','loss1','loss2','restored'][i]+'.png',png)
        panels.push(png)
      }
      assert.ok(panels[0].equals(panels[3]),'clean paint restored')
      assert.equal(new Set(panels.map(p=>createHash('sha256').update(p).digest('hex'))).size,3)
      // Rotate by pi at .006 radians per pixel, keeping the same beam zoom.
      await p.mouse.move(295,350)
      await p.mouse.down()
      await p.mouse.move(819,350)
      await p.mouse.up()
      assert.equal(await p.inputValue('#orbit'),'free')
      const port=await frame('port')
      assert.ok(view.eye[0]>0&&port.eye[0]<0)
      assert.deepEqual(port.parts,moving.parts)
    }
    if(cruiserLight&&angle==='quarter'){
      await p.selectOption('#orbit','overhead')
      await tick()
      await p.locator('#sea').dispatchEvent('wheel',{deltaY:-520})
      const high=await frame('high')
      assert.ok(high.eye[1]>.8*high.distance)
      assert.deepEqual(high.parts,moving.parts)
    }
  }
  if(bofors){
    boforsView=await checkBofors('bofors')
    await p.locator('#sea').dispatchEvent('wheel',{deltaY:-70})
    const zoom=await frame('boforsZoom')
    assert.deepEqual(zoom.mounts,moving.mounts)
    assert.ok(Math.hypot(...zoom.eye.map((x,i)=>x-boforsView.eye[i]))>.1,'Bofors zoom moved')
    // The wheel labels the orbit Free. Restore the named preset before
    // checking that Switch boat drops an unavailable camera.
    await p.selectOption('#orbit','bofors')
    await tick()
  }
  if(lamps){
    await p.selectOption('#orbit','lamp')
    await checkLamp('lamp')
  }
  if(lamps||bofors){
    const subject=await p.innerText('#subject')
    await use('[data-act=switchBoat]')
    assert.notEqual(await p.innerText('#subject'),subject)
    assert.equal(await lampOption.count(),0)
    assert.equal(await boforsOption.count(),0)
    assert.equal(await p.inputValue('#orbit'),'quarter')
    await frame('switched')
  }
  if(['kiev','kirov','kynda','kresta1','kresta2','grisha'].includes(model)&&!before){
    await p.selectOption('#orbit','ak630')
    const gun=await frame('ak630')
    assert.deepEqual(gun.mounts,moving.mounts)
  }
  if(twinRange){
    await p.selectOption('#orbit','ak725')
    const twin=await frame('ak725')
    if(twin.cloth!==null)assert.equal(twin.cloth,moving.cloth)
    assert.deepEqual(twin.mounts,moving.mounts)
    console.log('twin bounds',twin.bounds)
    const [left,right,bottom,top]=twin.bounds
    assert.ok(left>-.94&&right<.94&&bottom>-.80&&top<.94,'twin framing')
  }
  if((jets||model==='nimitz')&&!before){
    await p.selectOption('#orbit','sparrow')
    const launcher=await frame('sparrow')
    assert.deepEqual(launcher.mounts,moving.mounts)
  }
  if(nuclear&&!before){
    await p.locator('#sea').dispatchEvent('wheel',{deltaY:-70})
    const zoom=await frame('zoomed')
    assert.deepEqual(zoom.mounts,moving.mounts)
    assert.ok(Math.hypot(...zoom.eye.map((x,i)=>x-detailEye[i]))>.1,'deck zoom moved')
  }
  if(rails){
    await checkRails(launcher)
    for(const view of easternViews.slice(1))await checkRails(view)
    for(const view of gunViews)await checkRails(view)
    if(paired)await checkRails(launcher+'b')
    await use('[data-act=switchBoat]')
    assert.equal(await p.locator('#'+launcher+'Angle:not([hidden])').count(),0)
    assert.equal(await wing.count(),0)
    assert.equal(await p.inputValue('#orbit'),'quarter')
    await frame('switched')
  }
  await key('Escape')
  const back=await frame('returned')
  assert.deepEqual(back.parts,moving.parts)
  assert.ok(Math.hypot(...back.eye.map((v,i)=>v-paused.eye[i]))<1)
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
  console.log('journal',createHash('sha256').update(saved).digest('hex'))
  await p.evaluate(()=>localStorage.setItem('options','{"quality":"economy"}'))
  await p.reload()
  previousDraws=0
  await use(resume)
  await follow()
  assert.deepEqual((await frame('economy',1200,true)).mounts,initial.mounts)
  // Deck detail borrows high quality for photos even on Economy.
  await key('p')
  await p.selectOption('#orbit','detail')
  assert.deepEqual((await frame('recovered')).parts,flagCulledInDetail?moving.mounts:moving.parts)
  if(rails)await checkRails(launcher+'Reload')
  if(bofors){
    // The hull pitches under the world-space orbit. Check the recovered
    // station and its screen framing on Economy, including the toolbar.
    const restored=await checkBofors('boforsReload')
    assert.equal(restored.station,boforsView.station)
    assert.ok(restored.bounds.every((v,i)=>Math.abs(v-boforsView.bounds[i])<.15),'restored Bofors framing')
  }
  await key('Escape')
  assert.deepEqual((await frame('distant',1200,true)).mounts,initial.mounts)
  assert.equal(await p.textContent('#clock'),'00:03')
  if(bofors){
    await key('p')
    await p.selectOption('#orbit','bofors')
    await use('[data-act=keepPhoto]')
    const kept=await frame('boforsKept')
    assert.equal(kept.station,boforsView.station)
    assert.ok(kept.bounds,'kept camera stays near the selected mount')
    assert.deepEqual(kept.mounts,initial.mounts)
    await key('p')
    assert.equal(await p.inputValue('#orbit'),'bofors')
    await key('Escape')
  }
  if(lamps){
    // Photo borrows High. Keeping its camera restores Economy lighting.
    await key('p')
    await p.selectOption('#orbit','lamp')
    await checkLamp('lampReload')
    await use('[data-act=keepPhoto]')
    await checkLamp('lampKept')
    await key('p')
    assert.equal(await p.inputValue('#orbit'),'lamp')
    await key('Escape')
    assert.equal(await p.textContent('#clock'),'00:03')
  }
  assert.equal(await journal(),saved)
}
