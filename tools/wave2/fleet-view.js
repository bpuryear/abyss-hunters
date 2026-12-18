import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {navalRegister} from '../../naval-register.js'
import {navalModel,skySheen} from '../../models/naval.js'
import {weatherHull} from '../../weathering.js'
import hulls from '../../models/naval.json' with {type:'json'}
import {stationList,stationEye} from './fleet-stations.js'
import {fleetTimer} from './fleet-timer.mjs'

const get=id=>document.getElementById(id)
const revision=document.querySelector('[name=revision]').content
get('build').value=revision.slice(0,8)
const canvas=get('view'),status=get('progress')
try{
  start(new T.WebGLRenderer({canvas,antialias:true,alpha:true}))
}catch(e){
  get('device').textContent='Viewer unavailable'
  status.value=e.message
  throw e
}

function start(renderer){
  const gl=renderer.getContext(),probe=fleetTimer(gl)
  const camera=new T.PerspectiveCamera(30,1,.06,2600),scene=new T.Scene()
  const orbit=new OrbitControls(camera,canvas)
  orbit.minDistance=.5
  orbit.maxDistance=1900
  const key=new T.DirectionalLight(0xffedd4,2.4),rim=new T.DirectionalLight(0xd8eeff,1.65)
  key.position.set(7,9,-6)
  rim.position.set(-5,4,6)
  scene.add(new T.HemisphereLight(0xe9f6ff,0xa8a198,1.48),key,rim)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  key.shadow.mapSize.set(1024,1024)
  key.shadow.bias=-.00004
  key.shadow.normalBias=.016
  key.shadow.intensity=.89
  scene.add(key.target)
  const roster=[...navalRegister].sort((a,b)=>b.year-a.year||a.name.localeCompare(b.name,'en'))
  const search=get('search'),era=get('era'),role=get('role'),list=get('list'),mobile=get('mobile')
  const rig=get('rig'),play=get('play'),clock=get('clock'),bench=get('bench'),save=get('save')
  const equipment=get('equipment')
  const catalogue=new Map(roster.map(({model})=>[model,stationList(model,hulls[model])]))
  const counts=new Map()
  for(const stations of catalogue.values()){
    for(const {name} of stations)counts.set(name,(counts.get(name)??0)+1)
  }
  for(const name of [...counts.keys()].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))){
    equipment.add(new Option(name+' ('+counts.get(name)+')',name))
  }
  const shots=[...document.querySelectorAll('[data-shot]')]
  const views={Quarter:[1,.36,-.62],Beam:[1,0,0],Bow:[0,.016,-1],Plan:[.001,1,0]}
  let unit,root,parts,full=true,t=0,playing=false,dirty=true,run=null,shot='Quarter'
  get('device').title=probe.renderer
  const idle='Isolated ship · Full and reduced detail · No ocean'
  function clearReport(){
    if(save.href)URL.revokeObjectURL(save.href)
    save.removeAttribute('href')
    save.hidden=true
    status.value=idle
    get('device').textContent=probe.reason?'GPU timing off · '+probe.reason:'GPU timer ready'
  }
  function filter(){
    const terms=search.value.trim().toLowerCase().split(/\s+/)
    const matches=roster.filter(u=>(!era.value||u.year===+era.value)&&(!role.value||role.value===u.role)
      &&(!equipment.value||catalogue.get(u.model).some(part=>part.name===equipment.value))
      &&terms.every(x=>[u.name,u.model,u.year,u.role,u.nation].join(' ').toLowerCase().includes(x)))
    get('count').value=matches.length+' / '+roster.length
    mobile.replaceChildren(new Option(matches.length?'Select vessel ('+matches.length+')':'No matches',''))
    list.replaceChildren()
    if(!matches.length)list.textContent='No matches. Try another filter.'
    for(const u of matches){
      const button=document.createElement('button'),note=document.createElement('small')
      note.textContent=[u.year,u.nation,u.role].join(' · ')
      button.append(u.name,note)
      button.dataset.model=u.model
      button.setAttribute('aria-current',String(u===unit))
      button.onclick=()=>select(u)
      list.append(button)
      mobile.add(new Option(u.name+' · '+u.nation+' '+u.year,u.model))
      if(u===unit)mobile.value=u.model
    }
    return matches
  }
  for(const y of new Set(roster.map(u=>u.year)))era.add(new Option(y,y))
  for(const r of [...new Set(roster.map(u=>u.role))].sort())role.add(new Option(r,r))
  search.oninput=era.onchange=role.onchange=filter
  equipment.onchange=()=>{
    const matches=filter()
    if(equipment.value&&matches.length)select(matches.includes(unit)?unit:matches[0])
  }
  mobile.onchange=()=>{if(mobile.value)select(roster.find(u=>u.model===mobile.value))}
  function select(u){
    if(root){
      scene.remove(root)
      for(const m of root.children){
        m.geometry.dispose()
        m.material.dispose()
      }
    }
    unit=u
    clearReport()
    root=weatherHull(navalModel(u))
    skySheen(root)
    scene.add(root)
    parts=catalogue.get(u.model)
    rig.replaceChildren(new Option('Deck details',''))
    parts.forEach(({label},index)=>rig.add(new Option(label,String(index))))
    rig.hidden=!parts.length
    get('identity').textContent=[u.year,u.nation,u.role].join('  ·  ')
    document.querySelector('h1').textContent=u.name
    get('dimensions').innerHTML=u.length+' m length<br>'+u.beam+' m beam'
    list.querySelector('[aria-current=true]')?.setAttribute('aria-current','false')
    list.querySelector('[data-model="'+u.model+'"]')?.setAttribute('aria-current','true')
    if(mobile.value!==u.model)mobile.value=u.model
    playing=false
    t=0
    detail(true)
    const index=parts.findIndex(item=>item.name===equipment.value)
    if(index>=0)rig.value=String(index)
    focus(index>=0?'Station':'Quarter')
  }

  function size(w,h){
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    dirty=true
  }
  function resize(){
    const scale=Math.min(2,Math.max(1.5,devicePixelRatio),3072/Math.max(canvas.clientWidth,canvas.clientHeight))
    size(Math.round(canvas.clientWidth*scale),Math.round(canvas.clientHeight*scale))
  }
  // Frame the real vertices in camera space. A long ship's near bow needs
  // extra room in perspective. A mast or a near sponson can set the limit.
  function frame(view,station){
    const part=station?.part
    const pos=root.children[0].geometry.attributes.position
    const [lo,hi]=part?[part.range[0],part.range.at(-1)]:[0,pos.count]
    const box=new T.Box3(),p=new T.Vector3()
    for(let i=lo;i<hi;i++)box.expandByPoint(p.fromBufferAttribute(pos,i))
    const center=box.getCenter(new T.Vector3())
    const eye=new T.Vector3(...(part?stationEye(unit.model,+rig.value,station.name,center):views[view])).normalize()
    const right=new T.Vector3().crossVectors(camera.up,eye).normalize()
    const up=new T.Vector3().crossVectors(eye,right)
    const f=Math.tan(camera.fov*Math.PI/360)
    const fx=f*camera.aspect*(camera.aspect<1.3 ? .93 : .89),fy=f*.68
    let left=-Infinity,rightmost=-Infinity,top=-Infinity,bottom=-Infinity
    for(let i=lo;i<hi;i++){
      p.fromBufferAttribute(pos,i).sub(center)
      const x=p.dot(right)/fx,y=p.dot(up)/fy,z=p.dot(eye)
      left=Math.max(left,z-x)
      rightmost=Math.max(rightmost,z+x)
      top=Math.max(top,z+y)
      bottom=Math.max(bottom,z-y)
    }
    const distance=Math.max(1,(left+rightmost)/2,(top+bottom)/2)
    // Balance the left and right camera frustum constraints at the tightest fit.
    center.addScaledVector(right,fx*(rightmost-left)/2).addScaledVector(up,fy*(top-bottom)/2)
    orbit.target.copy(center)
    camera.position.copy(center).addScaledVector(eye,distance*(part?1.15:1))
    orbit.update()
  }
  function stationLight(active){
    const mesh=root.children[0]
    mesh.receiveShadow=mesh.castShadow=key.castShadow=active
    get('stage').classList.toggle('close',active||!shot)
    if(active){
      const span=Math.min(30,Math.max(6,orbit.getDistance()*.55))
      Object.assign(key.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:1,far:240})
      key.shadow.camera.updateProjectionMatrix()
      key.target.position.copy(orbit.target)
      key.position.set(7,9,-6).setLength(120).add(orbit.target)
    }else{
      key.target.position.set(0,0,0)
      key.position.set(7,9,-6)
    }
  }
  function focus(view){
    if(view!=='Station')rig.value=''
    pose(t,full)
    frame(view,parts[rig.value])
    shot=view
    stationLight(rig.value!=='')
    get('shot').value=view==='Station'?rig.selectedOptions[0].text:view+' view'
    for(const button of shots)button.setAttribute('aria-pressed',String(button.dataset.shot===shot))
    dirty=true
  }
  for(const button of shots)button.onclick=()=>focus(button.dataset.shot)
  rig.onchange=()=>{
    if(rig.value!=='')detail(true)
    focus(rig.value===''?'Quarter':'Station')
  }
  function detail(near){
    full=near
    get('near').setAttribute('aria-pressed',String(full))
    get('far').setAttribute('aria-pressed',String(!full))
    play.disabled=clock.disabled=!full||!(root.userData.animateDeck||root.userData.animate)
    if(play.disabled)playing=false
    dirty=true
  }
  get('near').onclick=()=>detail(true)
  get('far').onclick=()=>detail(false)
  function pose(seconds,near){
    root.userData.detail(near)
    root.userData.animateDeck?.(seconds,8,false,near,0)
    root.userData.animate?.(seconds)
  }
  function draw(){
    pose(t,full)
    renderer.render(scene,camera)
    const {triangles,calls}=renderer.info.render
    get('geometry').value=triangles.toLocaleString('en')+' tris · '+calls+(calls===1?' draw':' draws')
    play.textContent=playing?'Pause':'Play'
    clock.value=full?t:0
    get('time').value=play.disabled?'Static':t.toFixed(2)+' s'
    dirty=false
  }
  play.onclick=()=>{playing=!playing;dirty=true}
  clock.oninput=()=>{playing=false;t=+clock.value;dirty=true}
  orbit.addEventListener('change',()=>{dirty=true})
  orbit.addEventListener('start',()=>{
    shot=null
    rig.value=''
    get('stage').classList.add('close')
    get('shot').value='Free orbit'
    for(const b of shots)b.setAttribute('aria-pressed','false')
  })
  new ResizeObserver(()=>{
    if(run)return
    resize()
    if(shot)focus(shot)
  }).observe(canvas)

  // Measure one fixed camera and one drawing buffer, independent of CSS,
  // viewport, manual zoom, playback time and current quality selection.
  const shortened=probe.device!=='hardware'
  const [width,height,count,warm]=shortened?[640,400,24,4]:[1440,900,120,12]
  const locked=document.querySelectorAll('aside,nav,#transport,#view')
  function stop(message){
    if(!run)return
    run.timer?.finish()
    orbit.enabled=true
    for(const el of locked)el.inert=false
    bench.textContent='Compare detail'
    resize()
    orbit.reset()
    get('shot').value=run.oldLabel
    stationLight(run.shadows)
    run=null
    status.value=message
    dirty=true
  }
  bench.onclick=()=>{
    if(run)return stop('Comparison cancelled')
    clearReport()
    run={i:-warm,passes:[],timer:null,oldLabel:get('shot').value,shadows:key.castShadow}
    orbit.saveState()
    orbit.enabled=false
    for(const el of locked)el.inert=true
    bench.textContent='Cancel'
    size(width,height)
    pose(0,true)
    frame('Quarter')
    stationLight(false)
    get('shot').value='Comparison · Quarter'
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop('Interrupted · tab hidden')})
  canvas.addEventListener('webglcontextlost',()=>{
    stop('WebGL context lost')
    status.value='WebGL context lost · reload to retry'
    bench.disabled=true
  })
  const p95=values=>values.length?[...values].sort((a,b)=>a-b)[Math.ceil(values.length*.95)-1]:null
  function sample(){
    if(gl.drawingBufferWidth!==width||gl.drawingBufferHeight!==height){
      return stop('Comparison cancelled · drawing buffer size unavailable')
    }
    const r=run,near=!r.passes.length,label=near?'Full':'Reduced'
    if(r.i===-warm){
      get('geometry').value=width+' × '+height+' · '+label
      get('time').value='—'
      r.cpu=[]
      status.value=label+' · warming up'
    }
    if(r.i===0){
      r.timer=fleetTimer(gl)
      status.value=label+' · measuring '+count+' frames'
    }
    if(r.i<count){
      const i=r.i++
      r.timer?.poll()
      const start=performance.now()
      pose(12*((i+count)%count)/count,near)
      r.timer?.begin()
      renderer.render(scene,camera)
      r.timer?.end()
      if(i>=0)r.cpu.push(performance.now()-start)
      if(r.i===count)r.last=performance.now()
      return
    }
    if(!r.timer.poll()&&performance.now()-r.last<2000)return
    const gpu=r.timer.finish()
    const {triangles,calls}=renderer.info.render
    r.passes.push({detail:label,triangles,calls,cpuMs:r.cpu,cpuP95:p95(r.cpu),
      gpuMs:gpu,gpuP95:p95(gpu),reason:r.timer.reason})
    r.timer=null
    if(near){r.i=-warm;return}
    const failure=r.passes.find(p=>p.reason)
    const timed=!failure&&!shortened
    get('device').textContent=timed?'GPU time elapsed':'GPU timing off · '+failure?.reason
    const report={revision,vessel:unit.model,scope:'isolated quarter view',gpuValid:timed,width,height,
      antialias:gl.getContextAttributes()?.antialias,warmup:warm,samples:count,
      renderer:probe.renderer,device:probe.device,browser:navigator.userAgent,passes:r.passes}
    save.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
    save.download='abyss-'+unit.model+'-'+revision.slice(0,8)+'.json'
    save.hidden=false
    const ms=r.passes.map(p=>(timed?p.gpuP95:p.cpuP95).toFixed(2)).join(' → ')
    stop((!timed?'Diagnostic · ':'')+'Full → reduced · '+(timed?'GPU':'CPU submit')+' p95 '+ms+' ms')
  }
  // The offline contact sheet links to one-based positions in inspection order.
  function openPlate(){
    const [id,number]=location.hash.slice(1).split('/')
    const target=roster.find(u=>u.model===id)
    if(!target&&unit)return
    stop('Comparison cancelled')
    search.value=role.value=era.value=equipment.value=''
    filter()
    select(target??roster.find(u=>u.model==='kirov'))
    if(target&&Number.isInteger(+number)&&+number>=1&&+number<=parts.length){
      rig.value=String(+number-1)
      focus('Station')
    }
    list.querySelector('[aria-current=true]').scrollIntoView({block:'center'})
  }
  resize()
  openPlate()
  window.addEventListener('hashchange',openPlate)
  let last
  renderer.setAnimationLoop(now=>{
    const dt=last===undefined?0:Math.min(.1,(now-last)/1000)
    last=now
    if(run)return sample()
    if(playing)t=(t+dt)%12
    if(dirty||playing)draw()
  })
}
