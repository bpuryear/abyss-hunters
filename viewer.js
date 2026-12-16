// Museum only. Every opening owns a fresh model and independent damage state.
// Keep a common horizontal span between ship changes for this session.
const commonSpan=330
let comparing=false
export function drydock(host,unit,year){
  const stage=document.createElement('div')
  stage.className='vessel-study'
  stage.innerHTML=`<style>
    .vessel-study{position:relative;width:100%;height:100%;overflow:hidden;color:#ebe8d9;background:radial-gradient(ellipse 77% 76% at 51% 43%,#647578 0%,#384b50 50%,#142327 100%);isolation:isolate}
    .vessel-study canvas{inset:0;display:block;position:absolute;width:100%;height:100%;touch-action:none;cursor:grab}
    .vessel-study canvas:active{cursor:grabbing}
    .vessel-study .study-tools{position:absolute;display:flex;gap:3px;bottom:0;left:0;right:0;align-items:center;padding:12px 9px 8px;background:linear-gradient(transparent,#08141999);font:500 11px var(--mono,monospace);color:#e1e7db}
    .vessel-study .study-tools button{padding:4px 8px;margin:0;width:auto;min-width:26px;color:#d6dbd2;background:#1a292bec;font:inherit;line-height:17px;box-shadow:none;border:1px solid #617171}
    .vessel-study .study-tools button:hover{color:white;border-color:#e2d6b4}
    .vessel-study .study-tools button[aria-pressed=true]{background:#d7cba9;color:#142725;border-color:#d7cba9}
    .vessel-study .study-hint{position:absolute;bottom:43px;left:12px;color:#e6e8df;text-shadow:1px 1px 2px #122323}
    .vessel-study .study-key{margin-right:4px}
    .vessel-study .study-hint+button{margin-left:auto}
    .vessel-study .study-mark{position:absolute;top:10px;left:12px;text-shadow:1px 1px 2px #112225;font:500 11px var(--mono,monospace);letter-spacing:.07em}
    .vessel-study .study-scale{position:absolute;right:12px;top:10px;font:500 11px var(--mono,monospace);text-align:right;text-shadow:1px 1px 2px #112225;pointer-events:none}
    .vessel-study .study-scale::after{content:"";display:block;height:5px;margin-top:2px;border-inline:1px solid currentColor;background:linear-gradient(90deg,currentColor 50%,transparent 50%) bottom/50% 3px repeat-x;border-bottom:1px solid currentColor}
    .vessel-study .study-hint{white-space:nowrap;overflow:hidden;min-width:0;text-overflow:ellipsis}
    .vessel-study .study-tools button{white-space:nowrap;flex:none}
    @media(max-width:740px){.vessel-study .study-hint{font-size:0}.vessel-study .study-tools button{padding:4px 5px}.vessel-study .study-key{display:none}}
  </style>
  <canvas aria-label="Vessel model. Arrow keys rotate, plus and minus zoom, Home resets." tabindex="0"></canvas>
  <div class="study-mark">Preparing model…</div>
  <div class="study-scale"></div>
  <div class="study-tools">
    <span class="study-key">Condition</span>
    <button type="button" aria-pressed="true">Intact</button>
    <button type="button" aria-pressed="false">Damaged</button>
    <button type="button" aria-pressed="false">Severe</button>
    <span class="study-hint">Drag orbit · Scroll zoom</span>
    <button type="button" aria-label="Zoom out">−</button>
    <button type="button" aria-label="Zoom in">+</button>
    <button type="button">Reset</button>
    <button type="button" aria-pressed="${comparing}" title="Show every vessel broadside at the same scale. Zoom or reset to leave comparison.">Compare · 330 m</button>
  </div>`
  host.replaceChildren(stage)
  const canvas=stage.querySelector('canvas'),label=stage.querySelector('.study-mark')
  const controls=[...stage.querySelectorAll('button')]
  const listeners=new AbortController()
  let disposed=false,frame=0,observer,renderer,scene
  function cleanup(){
    if(disposed)return
    disposed=true
    cancelAnimationFrame(frame)
    listeners.abort()
    observer?.disconnect()
    const resources=new Set()
    scene?.traverse(o=>{
      // Deck fittings release their own resources with the hull geometry.
      if(o.userData.fitting)return
      if(o.geometry)resources.add(o.geometry)
      if(o.shadow)resources.add(o.shadow)
      if(o.material)for(const m of [o.material].flat()){
        resources.add(m)
        for(const v of Object.values(m))if(v?.isTexture)resources.add(v)
      }
    })
    resources.forEach(v=>v.dispose())
    renderer?.dispose()
    renderer?.forceContextLoss()
    stage.remove()
  }
  Promise.all([import('three'),import('./historical.js'),import('./weathering.js')]).then(([T,{historical},{weatherHull}])=>{
    if(disposed||stage.parentNode!==host)return
    renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
    renderer.setPixelRatio(Math.min(2,Math.max(1.5,window.devicePixelRatio)))
    renderer.toneMapping=T.ACESFilmicToneMapping
    renderer.toneMappingExposure=1.24
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFSoftShadowMap
    scene=new T.Scene()
    const model=historical(unit,year)
    scene.add(model)
    weatherHull(model)
    model.userData.setDamage(0)
    const bounds=new T.Box3().setFromObject(model)
    const size=bounds.getSize(new T.Vector3()),length=size.z
    model.position.sub(bounds.getCenter(new T.Vector3()))
    model.traverse(m=>{if(m.isMesh&&!m.material.transparent){m.castShadow=true;m.receiveShadow=true}})
    const camera=new T.OrthographicCamera(-1,1,1,-1,.1,6*length)
    const key=new T.DirectionalLight(0xffedde,2.75)
    key.position.set(-.56,1,-.36).multiplyScalar(length)
    key.castShadow=true
    key.shadow.mapSize.set(2048,2048)
    const d=length*.62
    Object.assign(key.shadow.camera,{left:-d,right:d,top:d,bottom:-d,near:.01,far:3*length})
    key.shadow.camera.updateProjectionMatrix()
    key.shadow.normalBias=length*.0005
    key.shadow.bias=-.00012
    const rim=new T.DirectionalLight(0xc6e8ff,3.4)
    rim.position.set(1,.6,.7)
    const fill=new T.DirectionalLight(0xf9ecd4,.8)
    fill.position.set(-.8,.1,1)
    scene.add(key,rim,fill,new T.HemisphereLight(0xe4f4ff,0xaaa396,1.5))
    const floor=new T.Mesh(new T.PlaneGeometry(length*3,length*3),new T.ShadowMaterial({opacity:.29,color:0x04141a}))
    floor.rotation.x=-Math.PI/2
    floor.position.y=-size.y*.5-length*.018
    floor.receiveShadow=true
    scene.add(floor)
    // A diffuse contact shadow under the keel complements the cast shadow.
    const shade=new T.Mesh(new T.PlaneGeometry(size.x*3,length*1.26),new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 v;void main(){float q=v.x*v.x+pow(abs(v.y),4.);gl_FragColor=vec4(.015,.055,.07,.62*pow(max(0.,1.-q),3.));}'
    }))
    shade.rotation.x=-Math.PI/2
    shade.position.y=floor.position.y+.01
    scene.add(shade)
    label.textContent=unit.length+' m × '+unit.beam+' m hull beam'
    const scale=stage.querySelector('.study-scale')
    let yaw=comparing?0:.28,pitch=comparing?0:.19,zoom=1,drag=null,baseSpan=null
    function magnify(factor){
      // Leave comparison without a jump to fit, even on the smallest hull.
      if(comparing)baseSpan=commonSpan
      comparing=false
      zoom*=factor
    }
    function render(){
      frame=0
      if(disposed||!stage.isConnected||!stage.clientHeight||!stage.clientWidth)return
      const aspect=stage.clientWidth/stage.clientHeight
      const fit=Math.max(length*1.16,(size.y+length*.095)*aspect*1.16)
      const span=comparing?commonSpan:(baseSpan??fit)/zoom
      controls[6].setAttribute('aria-pressed',String(comparing))
      // Choose a round metric interval under one fifth of the view width.
      const max=span*.2
      const decade=10**Math.floor(Math.log10(max))
      const metres=decade*(max>=5*decade?5:max>=2*decade?2:1)
      scale.textContent=metres+' m'
      scale.style.width=(stage.clientWidth*metres/span)+'px'
      const half=span*.5
      Object.assign(camera,{left:-half,right:half,top:half/aspect,bottom:-half/aspect})
      camera.updateProjectionMatrix()
      camera.position.set(-Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.sin(yaw)*Math.cos(pitch)).multiplyScalar(2*length)
      camera.lookAt(0,0,0)
      camera.translateY(-.038*span/aspect)
      floor.visible=shade.visible=pitch>0
      renderer.render(scene,camera)
    }
    function draw(){
      zoom=T.MathUtils.clamp(zoom,.62,baseSpan?Math.max(4,baseSpan*3/length):4)
      pitch=T.MathUtils.clamp(pitch,-1.5,1.5)
      if(!frame&&!disposed)frame=requestAnimationFrame(render)
    }
    function action(i){
      if(i<3){
        model.userData.setDamage(i)
        model.userData.animate?.(0)
        controls.slice(0,3).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
      }else if(i===3)magnify(1/1.2)
      else if(i===4)magnify(1.2)
      else{
        comparing=i===6&&!comparing
        yaw=comparing?0:.28
        pitch=comparing?0:.19
        zoom=1
        baseSpan=null
      }
      draw()
    }
    controls.forEach((button,i)=>button.addEventListener('click',()=>action(i),{signal:listeners.signal}))
    const on=(type,fn)=>canvas.addEventListener(type,fn,{signal:listeners.signal,passive:false})
    on('pointerdown',e=>{
      canvas.setPointerCapture(e.pointerId)
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch}
    })
    on('pointermove',e=>{
      if(drag?.id!==e.pointerId)return
      yaw=drag.yaw+(e.clientX-drag.x)*.008
      pitch=drag.pitch+(e.clientY-drag.y)*.007
      draw()
    })
    on('lostpointercapture',()=>{drag=null})
    on('wheel',e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*(e.deltaMode ? .05 : .0012)));draw()})
    on('keydown',e=>{
      if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
      const {key}=e
      if(key==='ArrowLeft')yaw-=.15
      else if(key==='ArrowRight')yaw+=.15
      else if(key==='ArrowUp')pitch+=.12
      else if(key==='ArrowDown')pitch-=.12
      else if(key==='+'||key==='=')action(4)
      else if(key==='-')action(3)
      else if(key==='Home')action(5)
      else return
      e.preventDefault()
      draw()
    })
    observer=new ResizeObserver(()=>{
      if(!stage.isConnected){cleanup();return}
      if(!stage.clientWidth||!stage.clientHeight)return
      renderer.setSize(stage.clientWidth,stage.clientHeight,false)
      draw()
    })
    observer.observe(stage)
  }).catch(error=>{
    if(disposed)return
    cleanup()
    if(!host.firstChild)host.textContent='The vessel viewer requires WebGL 2.'
    console.error(error)
  })
  return cleanup
}
