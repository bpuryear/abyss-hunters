// One reusable inspection scene. The game is paused while it is open.
// Orbit changes are local to this canvas, independent of the exterior.
import * as T from 'three'
import {createInterior} from './interior-model.js'
import {createFlooding} from './interior-water.js'

let inspection
function createInspection(){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true})
  const canvas=renderer.domElement
  canvas.setAttribute('aria-label','Sable cutaway. Drag to turn. Choose a compartment below to inspect it.')
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-16,16,4,-4,.1,100)
  scene.background=new T.Color(0x081216)
  const hull=createInterior(),water=createFlooding()
  const rim=new T.DirectionalLight(0xc6eaff,1.85)
  rim.position.set(-6,9,6)
  scene.add(hull,water.group,rim,new T.HemisphereLight(0xe2f2ff,0x887567,1.12))
  const ray=new T.Raycaster()
  const rooms=hull.userData.rooms
  let yaw=0,pitch=.12,focus=-1,drag,frame
  function draw(){
    if(!canvas.isConnected||!canvas.closest('dialog[open]'))return
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const scale=Math.min(2,devicePixelRatio||1,2200/w)
    const width=Math.round(w*scale),height=Math.round(h*scale)
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false)
    const target=focus<0?0:(focus-1)*6.4
    const half=Math.max(focus<0?16.1:6.5,(focus<0?3.65:2.9)*w/h)
    camera.left=-half;camera.right=half
    camera.top=half*h/w;camera.bottom=-camera.top
    camera.position.set(target+34*Math.sin(yaw),34*Math.sin(pitch),34*Math.cos(yaw))
    camera.lookAt(target,0,0)
    camera.updateProjectionMatrix()
    renderer.render(scene,camera)
  }
  function schedule(){
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(draw)
  }
  new ResizeObserver(schedule).observe(canvas)
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,yaw,pitch}
  }
  canvas.onlostpointercapture=()=>{drag=null}
  canvas.onpointermove=e=>{
    if(!drag||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return
    drag.turned=true
    yaw=T.MathUtils.clamp(drag.yaw+(drag.x-e.clientX)*.004,-.49,.49)
    pitch=T.MathUtils.clamp(drag.pitch+(e.clientY-drag.y)*.004,-.16,.38)
    schedule()
  }
  return (sheet,s)=>{
    const mount=sheet.querySelector('.cutawayScene')
    mount.replaceChildren(canvas)
    const buttons=sheet.querySelectorAll('[data-room]')
    function select(index){
      focus=index
      yaw=0;pitch=.12;drag=null
      rooms.forEach((room,i)=>{
        const dim=focus>=0&&i!==focus
        for(const child of room.children){
          if(child.isMesh)child.material.color.setScalar(dim?.36:1)
        }
      })
      for(const button of buttons)button.setAttribute('aria-pressed',Number(button.dataset.room)===focus)
      draw()
    }
    for(const button of buttons){
      button.disabled=false
      button.onclick=()=>select(Number(button.dataset.room))
    }
    canvas.onpointerup=e=>{
      if(!drag||drag.turned||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>=5)return
      const box=canvas.getBoundingClientRect()
      ray.setFromCamera({x:(e.clientX-box.left)*2/box.width-1,y:1-(e.clientY-box.top)*2/box.height},camera)
      const hit=ray.intersectObjects(rooms,true)[0]
      const index=rooms.indexOf(hit?.object.parent)
      select(index===focus?-1:index)
    }
    water.update(s.battle.own,s.time)
    select(-1)
    sheet.querySelector('.inspectHint').textContent='Click a room · Drag to turn'
    sheet.querySelector('.sheetClock').disabled=false
    sheet.animateWater=time=>{
      water.update(s.battle.own,time)
      draw()
    }
    sheet.dataset.ready='true'
  }
}
export function inspect(sheet,s){
  if(!sheet.isConnected||!sheet.closest('dialog[open]'))return
  inspection??=createInspection()
  inspection(sheet,s)
}
