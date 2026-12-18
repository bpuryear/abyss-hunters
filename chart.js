import {reportSource} from './contact-watch.js'
import {confirmedSunk} from './report-events.js'
import {weaponTrack} from './weapon-track.js'
import {weaponTrail,weaponMarker} from './chart-weapon.js'
import {utc,eastReserved,westReserved,morrowPosition,optionalSupplies,optionalMail,mailSite,canVolunteer,surveySite} from './captain-calendar.js'
import {covered} from './scene-bounds.js'
import {passLabel} from './chart-measure.js'
import {manualOrders,waypointControls} from './helm-action.js'
import {exitDistance} from './arrival-status.js'
import {unlocked} from './withdrawal.js'
import {bookingDue,isPilot} from './permit104.js'
import {recalled} from './patrol-duty.js'
import {activity} from './civilian-report.js'
import {escortAt} from './crossing.js'
import {pairFrame,passageFrame} from './chart-frame.js'
import {breadcrumbs} from './breadcrumbs.js'
import {paintLabels,groupMarkers} from './chart-labels.js'
import {convoyHull} from './formation.js'
import {gridSpacing,planform} from './scale.js'
import {vesselFor,regions} from './regions.js'
import {convoyAtOuter,occupied} from './traffic.js'
import {coasts} from './coasts.js'
import {centers} from './centers.js'
import {forecast,rendezvous,stationFor,tugClearance} from './sim.js'
import {band} from './sector.js'
import {terrain} from './terrain.js'
import {floorAt} from './seabed.js'
import {regionalBed} from './regional-bed.js'
import {clock} from './operations.js'
// The sandbox moves the same fleet between relief sheets. Keep the
// historical roster selection independent of chart geography.
const chartRegion=s=>s.battle?.relief164??s.battle?.c.region

export function chart(canvas, steer, select, plotting=()=>false,onPair=()=>{},report,monitor,measure,profile,readBlocks=()=>[]){
  let relief=terrain(),insetRelief
  let reviewRelief
  let hits=[],occupiedText,waypointSlot
  // Keep offsets in the presentation layer. A replay creates new contact objects.
  const captionSlots=new WeakMap()
  const c=canvas.getContext('2d')
  let zoom=1,follow=false,focus={x:4100,y:2900},scale,w,h,drag
  let repaint,hover,rulerCursor,centerRuler=false,previewFrame,historical=false,overview=false
  let bluewater=false,warPatrol=false,smallInset=false,savedChart,tracked
  function cancelDrag(){
    if(!drag)return
    const {id}=drag
    drag=null
    if(canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id)
  }
  // Keep the full ocean chart intact while moving the exterior inset.
  function setInset(enabled){
    // Panel folds and inset size changes can reuse the same mode.
    cancelDrag()
    hover=rulerCursor=waypointSlot=null
    if(!bluewater||enabled===!!savedChart)return
    if(enabled){
      savedChart={focus,zoom,follow,tracked}
      localView()
    }else{
      focus=savedChart.focus
      zoom=savedChart.zoom
      follow=savedChart.follow
      tracked=savedChart.tracked
      savedChart=null
    }
  }
  // Snapshot the full chart. The exterior inset owns a separate view.
  function bookmark(){
    // Keep the previous contour sampling origin. Recomputing a panned
    // chart at the same scale otherwise shifts the five-pixel grid.
    const original=relief
    relief=terrain()
    const view=savedChart??{focus,zoom,follow,tracked}
    const point={...view.focus}
    return ()=>{
      cancelDrag()
      hover=rulerCursor=waypointSlot=null
      hits=[]
      relief=original
      if(savedChart)savedChart={...view,focus:{...point}}
      else{
        focus={...point}
        zoom=view.zoom
        follow=view.follow
        tracked=view.tracked
      }
      return view.follow
    }
  }
  function localView(){
    zoom=bluewater?.32:1.62
    follow=false
    // Centre wartime departures on the patrol origin. The northern bias of
    // the convoy chart puts southern contacts behind Sable’s helm.
    focus=bluewater?{x:0,y:warPatrol&&!savedChart?0:3000}:{x:180,y:460}
  }
  const world=({x,y})=>({x:focus.x+(x-w/2)/scale,y:focus.y-(y-h/2)/scale})
  function preview(point,cursor,center=false){
    if(!point&&!hover&&!cursor&&!rulerCursor&&centerRuler===center)return
    centerRuler=center
    rulerCursor=cursor
    hover=point
    previewFrame??=requestAnimationFrame(()=>{
      previewFrame=null
      repaint?.()
    })
  }
  // A null subject deliberately follows Sable. Undefined lets the view
  // use the current camera or an explicit convoy inspection.
  function subject(fallback){
    return (follow==='pair'||follow==='watched')&&tracked!==undefined?tracked:fallback
  }
  function adjust(action,state,id){
    if(['frame','pair','hulls'].includes(action))tracked=id
    cancelDrag()
    if(action==='reset'||action==='resume'){
      bluewater=!!state?.battle?.bluewater
      warPatrol=!!state?.battle?.career?.war
    }
    if(action==='resume'){
      localView()
      // The default patrol frame covers 40 × 26 km. A long drift can
      // leave Sable outside it. Reframe once, without locking chart follow.
      if(bluewater&&(Math.abs(state.x-focus.x)>20000||Math.abs(state.y-focus.y)>13000))
        focus={x:state.x,y:state.y}
      return
    }
    waypointSlot=null
    if(action==='coast'){
      follow=false;zoom=.078
      const [east,north]=centers[chartRegion(state)][state.battle.index??0]
      focus={x:-east*1000,y:-north*1000}
      return
    }
    if(action==='duty'){follow='duty';zoom=2;return}
    if(action==='frame'){follow='pair';return}
    if(action==='pair'){
      if(follow==='pair')localView()
      else follow='pair'
      return
    }
    if(action==='hulls'){zoom=26;follow='watched';return}
    if(action==='reset'&&state?.battle?.assigned){
      localView();return
    }
    if(action==='reset'&&state?.battle){
      if(state.battle.plan){
        const end=state.battle.plan.stops.at(-1)
        zoom=2.3;follow=false;focus={x:end.x/2,y:end.y/2};return
      }
      zoom=2.05;follow=false;focus={x:state.goal.x*.68,y:state.goal.y*.67};return
    }
    if(action==='reset'){zoom=1;follow=false;focus={x:4100,y:2900}}
    else if(action==='center') follow='own'
    else{
      if(follow==='pair'||follow==='duty')follow=false
      zoom=Math.max(historical ? .07 : .5,Math.min(historical?48:8,zoom*(action==='in'?1.3:1/1.3)))
    }
  }
  // Pointer displacement and keyboard steps use CSS pixels at the current
  // chart scale. Neither changes the helm or adds to the order journal.
  function pan(start,dx,dy){
    follow=false
    focus={x:start.x-dx/scale,y:start.y+dy/scale}
  }
  canvas.onfocus=()=>{
    if(measure?.active&&canvas.matches(':focus-visible'))preview(null,null,true)
  }
  canvas.onblur=()=>{
    cancelDrag()
    if(centerRuler)preview()
  }
  function navigate(key,fine=false){
    if(!repaint||!(scale>0)||savedChart||canvas.hidden)return false
    if(key==='Enter'&&measure?.active&&!overview){
      cancelDrag()
      if(covered(readBlocks(),w/2,h/2))return true
      centerRuler=true
      rulerCursor=null
      measure.place({...focus})
      return true
    }
    const step=fine&&measure?.active?8:80
    const dx=key==='ArrowLeft'?step:key==='ArrowRight'?-step:0
    const dy=key==='ArrowUp'?step:key==='ArrowDown'?-step:0
    if(dx||dy){
      cancelDrag()
      pan(focus,dx,dy)
    }else if(key==='+'||key==='=')adjust('in')
    else if(key==='-')adjust('out')
    else return false
    profile?.hover(null)
    hover=rulerCursor=null
    centerRuler=!!measure?.active
    repaint()
    return true
  }
  const blocked=e=>covered(readBlocks(),e.offsetX,e.offsetY)
  canvas.onwheel=e=>{
    e.preventDefault()
    if(blocked(e)||smallInset&&historical)return
    const previous=zoom
    adjust(e.deltaY<0?'in':'out')
    if(!follow&&scale){
      const shift=(1-previous/zoom)/scale
      focus={x:focus.x+(e.offsetX-w/2)*shift,y:focus.y-(e.offsetY-h/2)*shift}
    }
    repaint?.()
  }
  canvas.onpointerdown=e=>{
    if(drag||(e.button??0)!==0||blocked(e))return
    profile?.hover(null)
    if(centerRuler||!measure?.picking)preview()
    canvas.setPointerCapture(e.pointerId)
    // Keep the intended label if the boat moves before pointer release.
    const hit=hits.find(v=>v.ids&&overLabel(v,e))??hits.find(v=>over(v,e))
    drag={measuring:measure?.active,id:e.pointerId,x:e.offsetX,y:e.offsetY,start:focus,hit}
  }
  function overLabel(v,e){
    return e.offsetX>=v.l&&e.offsetX<=v.r&&Math.abs(e.offsetY-v.ly)<(v.hitHeight??12)
  }
  function over(v,e){
    const x=e.offsetX-v.x,y=e.offsetY-v.y
    if(Math.hypot(x,y)<(v.radius??18)||overLabel(v,e))return true
    if(!v.half)return false
    const a=v.heading*Math.PI/180
    return Math.abs(x*Math.cos(a)+y*Math.sin(a))<v.beam+4&&Math.abs(x*Math.sin(a)-y*Math.cos(a))<=v.half
  }
  canvas.onpointermove=e=>{
    if(!drag){
      if(blocked(e)){
        canvas.style.cursor='default'
        canvas.onpointerleave()
        return
      }
      const plot=plotting()&&!overview
      const pointer={x:e.offsetX,y:e.offsetY}
      preview(plot?pointer:null,measure?.picking&&!e.buttons?pointer:null)
      const hit=!measure?.active&&!plot&&hits.some(v=>over(v,e))
      canvas.style.cursor=hit?'pointer':'crosshair'
      if(profile?.active)profile.hover(plot||measure?.active||hit||e.buttons?null:world({x:e.offsetX,y:e.offsetY}),scale)
      return
    }
    if(e.pointerId!==drag.id)return
    const dx=e.offsetX-drag.x,dy=e.offsetY-drag.y
    if(Math.hypot(dx,dy)>5||drag.moved){
      rulerCursor=null
      drag.moved=true
      pan(drag.start,dx,dy)
      repaint?.()
    }
  }
  canvas.onpointerleave=()=>{profile?.hover(null);if(!centerRuler)preview()}
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(drag&&e.pointerId===drag.id){cancelDrag();preview()}
  }
  canvas.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return
    const {hit,moved,x,y,measuring}=drag
    drag=null
    if((e.button??0)!==0)return
    // A layout change can precede the next draw, or a fast pan can
    // finish without the browser dispatching an intermediate move.
    if(blocked(e)||moved||Math.hypot(e.offsetX-x,e.offsetY-y)>5||canvas.clientWidth!==w||canvas.clientHeight!==h){preview();return}
    if(measuring||measure?.active){
      if(measuring&&measure.active&&!overview)measure.place(world({x:e.offsetX,y:e.offsetY}))
      return
    }
    if(overview&&(!hit||plotting())){localView();repaint?.()}
    else if(hit&&select&&!plotting())select(hit.id,hit.incident,hit.grouped,hit.ids)
    else steer(world({x:e.offsetX,y:e.offsetY}))
  }
  const X=x=>w/2+(x-focus.x)*scale,Y=y=>h/2-(y-focus.y)*scale
  function circle(x,y,r,line,fill){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=line;c.stroke()
    if(fill){c.fillStyle=fill;c.fill()}
  }
  function line(x,y,a,b,color){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.stroke()
  }
  const cream='#f3ebd3',gold='#ffce77',mint='#a6efca',rust='#e29275'
  const mono='500 14px "IBM Plex Mono",monospace',sans='600 14px "Libre Franklin",sans-serif'
  function label(t,x,y,color=cream,font=mono){
    c.font=font;c.lineJoin='round'
    if(occupiedText){
      const width=c.measureText(t).width
      const left=x-(c.textAlign==='left'?0:c.textAlign==='right'?width:width/2)
      occupiedText.push({left,right:left+width,y:y-5})
    }
    c.strokeStyle='#132326';c.lineWidth=4;c.strokeText(t,x,y);c.lineWidth=1;c.fillStyle=color;c.fillText(t,x,y)
  }
  function stationLabel(stop){
    return stop.name.toUpperCase()+(stop.level?' · '+band(stop):'')
  }
  function rose(edge){
    c.save()
    // Keep the whole rose above Weapons, even with the drawer closed.
    const r=Math.min(edge?28:44,w*.062,h*.075)
    c.translate(edge?70:r+26,edge?r+34:r+40)
    circle(0,0,r,'#a2b9a580')
    circle(0,0,r*.72,'#a2b9a54a')
    const stride=edge?2:1
    for(let i=0;i<72;i+=stride){
      line(0,-r,0,-r*(i%6?i%2?.95:.9:.78),'#bdc9afaa')
      c.rotate(stride*Math.PI/36)
    }
    for(let i=0;i<8;i++){
      const end=-r*(i%2?.42:i===0?1.07:.7)
      for(const sign of [-1,1]){
        c.beginPath();c.moveTo(0,0);c.lineTo(sign*4,-4);c.lineTo(0,end);c.closePath()
        c.fillStyle=sign===1?'#adc1ad':'#213031';c.fill()
        c.strokeStyle='#adc1ad';c.lineWidth=.65;c.stroke()
      }
      c.rotate(Math.PI/4)
    }
    c.textAlign='center'
    label('N',0,-r-9)
    c.restore()
  }
  function draw(s,selectedId,projection,convoyFocus=s.battle?.convoy?.focus??selectedId,draft,independent=false,fraction=0){
    if(!draft?.goal)return paint(s,selectedId,projection,convoyFocus,draft,independent,fraction)
    // The modal borrows the chart. Keep manual framing and follow modes intact.
    const previous={focus,zoom,follow,scale,overview,hover,hits,waypointSlot}
    try{
      follow=false
      hover=null
      zoom=.32
      paint(s,selectedId,projection,convoyFocus,draft,independent,fraction)
    }finally{
      ;({focus,zoom,follow,scale,overview,hover,hits,waypointSlot}=previous)
    }
  }
  function paint(s,selectedId,projection,convoyFocus,draft,independent,fraction){
    occupiedText=null
    if(!plotting()||canvas.hidden)hover=null
    if(drag&&(w!==canvas.clientWidth||h!==canvas.clientHeight))cancelDrag()
    w=canvas.clientWidth;h=canvas.clientHeight
    if(!w||!h){profile?.frame(null);return}
    const mini=(h<300||w<315)&&(!bluewater||!!savedChart)
    smallInset=mini
    historical=chartRegion(s)!==undefined
    repaint=()=>draw(s,selectedId,projection,convoyFocus,draft,independent,fraction)
    const ratio=Math.min(devicePixelRatio,2)
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    }
    c.setTransform(ratio,0,0,ratio,0,0)
    c.lineJoin='round'
    c.lineWidth=1
    const sectorZoom=bluewater?.14:.46
    const members=s.battle?.convoy?.members
    const current=members?.find(v=>v.id===convoyFocus)
    const duty=!s.battle?.secured&&s.battle?.duty
    const reliefShip=!s.battle?.secured&&Number.isFinite(duty?.line)&&members?.[1]
    if(follow==='duty'&&!duty)localView()
    if(follow==='pair'&&!current)follow='own'
    const paired=follow==='pair'&&bluewater&&!mini&&!!current
    if(!draft?.goal)onPair(paired)
    if(follow){
      // Only public convoy positions can replace Sable as the chart pivot.
      const pivot=follow==='duty'?s.battle.duty:follow==='watched'&&!mini&&current?current:s
      focus={x:pivot.x,y:pivot.y}
    }
    scale=(mini&&historical?1.62:zoom)*Math.min((w-(mini?14:36))/12400,(h-(mini?20:82))/10200)
    // Fit 40 × 26 km around the opening patrol, independent of the
    // portrait inset and widescreen chart aspect ratios.
    const hud=readBlocks()
    if(bluewater){
      const fit=Math.min((w-(mini?30:80))/40000,(h-(mini?50:100))/26000)
      if(draft?.goal){
        const frame=passageFrame(s,draft,w,h,hud.find(b=>b.panel==='chartTools')?.bottom)
        focus={x:frame.x,y:frame.y}
        scale=frame.scale
      }else if(follow==='duty'&&reliefShip&&fit>0){
        // Keep the station and the distant handover in one fixed frame.
        // Use the public lane origin so the view does not drift with Bergen.
        // Leave the boat clear of the lower booking receipt on short charts.
        const receipt=isPilot(duty)&&canvas.closest?.('.patrolShell:not(.exterior)')?Math.min(150,h*.3):0
        const frame=pairFrame({x:duty.x+900,y:duty.y-900},
          {x:s.battle.convoy.west-900,y:duty.line+500},w,h-receipt)
        focus={x:frame.x,y:frame.y-receipt/6/frame.scale}
        scale=frame.scale
        zoom=scale*.32/fit
      }else if(paired&&fit>0){
        const frame=pairFrame(s,current,w,h)
        focus={x:frame.x,y:frame.y}
        scale=frame.scale
        // Preserve this exact scale when the player pans or zooms away.
        zoom=scale*.32/fit
      }else scale=fit*(mini?1:zoom/.32)
    }
    if(scale<=0){profile?.frame(null);return}
    // Panning may leave the live terrain sheet centred off screen. The
    // comparison uses its own cache to keep that exact sampling origin.
    const backdrop=draft?.goal?(reviewRelief??=terrain()):savedChart?(insetRelief??=terrain()):relief
    const bed=regionalBed(s),banks=s.hazards??[]
    const contours=backdrop(c,banks,focus,w,h,scale,ratio,!!s.battle?.current||!!bed,bed)
    const region=chartRegion(s)
    if(region!==undefined&&!bed){
      const [east,north]=centers[region][s.battle.index??0]
      c.save()
      c.fillStyle='#655f46'
      c.strokeStyle='#c8ba82'
      c.lineWidth=1.2
      const left=X((-90-east)*1000),top=Y((65-north)*1000)
      const width=180000*scale,height=130000*scale
      // Mask the edge of the source survey so a clipped polygon never
      // reads as a ruler-straight coast.
      c.fillStyle='#0b1417'
      c.beginPath()
      c.rect(0,0,w,h)
      c.rect(left,top,width,height)
      c.fill('evenodd')
      if(zoom<sectorZoom&&!mini&&!paired){
        c.fillStyle='#102026aa'
        c.fillRect(left,top,width,height)
      }
      c.fillStyle='#655f46'
      for(const ring of coasts[region]){
        c.beginPath()
        for(const [x,y] of ring)c.lineTo(X((x-east)*1000),Y((y-north)*1000))
        c.closePath()
        c.fill()
        c.stroke()
      }
      c.strokeStyle='#748581'
      c.strokeRect(left,top,width,height)
      c.restore()
    }
    const km=scale*1000,step=gridSpacing(km),unit=step*scale
    const x=X(s.x),y=Y(s.y),g=draft?.goal??s.goal,gx=X(g.x),gy=Y(g.y)
    const own=vesselFor(s.battle?.c,'Sable')
    const physical=!mini&&own&&scale*own.length>=36
    overview=historical&&!mini&&!paired&&zoom<sectorZoom
    if(overview)hover=null
    const mark=draft?draft.waypoint:s.battle?.waypoint
    const wp=hover&&!draft?world(hover):mark
    const brake=mark?.stop===true
    canvas.classList.toggle('overview',overview)
    const layout=s.single&&!mini&&!overview
    const edge=canvas.closest?.('.patrolShell:not(.exterior)')
    // Expire caption detours when either drawer changes.
    const deskOpen=hud.some(b=>b.panel==='patrolDesk')
    const weaponsOpen=hud.some(b=>b.panel==='weaponDrawer')
    let base=h-(edge?157:48)
    for(const b of hud){
      if(b.left<225&&b.right>14&&b.top>h/2)base=Math.min(base,b.top-14)
    }
    const vessels=[s,...s.contacts]
    // Move the whole legend and its label exclusion box together.
    // Test only the units disclosed to this chart.
    let lift=0
    if(layout&&(bed||edge&&waypointControls(s))){
      const obstacles=[...vessels,...(members??[]),g,...(wp?[wp]:[])]
        .map(v=>({x:X(v.x),y:Y(v.y)})).filter(v=>v.x>=0&&v.x<245)
      // Never lift the scale into the forecast docked above the boat.
      const upperProfile=hud.find(b=>b.panel==='depthAhead'&&b.bottom<=base)
      const occupied=delta=>obstacles.some(v=>v.y>=(edge?base-50:h-146)-delta&&v.y<=(edge?base+16:h-24)-delta)
      if(occupied(0))lift=[110,220,330].find(d=>h-d>260&&(!upperProfile||base-d-42>upperProfile.bottom)&&!occupied(d))??0
    }
    const rulerY=base-lift
    // Grid coordinates are offsets from patrol origin. Use whole metres
    // at close zoom so the left edge never clips a decimal or minus sign.
    const coordinate=i=>step<1000?i*step+' m':i*step/1000+''
    // Keep the sign and digits together. A partly covered coordinate
    // can read as a different position when the captain pans.
    const clearGrid=(left,right,y)=>!edge||!hud.some(b=>
      b.left<right+4&&b.right>left-4&&b.top<y+9&&b.bottom>y-17)
    const ink='#b1beb2',grid='#93b2a332'
    const small='13px "IBM Plex Mono", monospace'
    c.textAlign='center'
    if(!mini){
    for(let i=Math.ceil((focus.x-w/2/scale)/step);X(i*step)<w;i++){
      const x=Math.round(X(i*step))+.5
      line(x,0,x,h,grid)
      for(let j=0;j<5;j++)line(x+j*unit/5,0,x+j*unit/5,j?4:10,ink)
      if(x>Math.min(128,56+w*.12)&&i%Math.ceil(84/unit)===0){
        const text=coordinate(i),half=text.length*4
        if(x<w-6-half&&clearGrid(x-half,x+half,25))label(text,x,25,ink,small)
      }
    }
    for(let i=Math.ceil((focus.y-h/2/scale)/step);Y(i*step)>0;i++){
      const y=Math.round(Y(i*step))+.5
      line(0,y,w,y,grid)
      for(let j=0;j<5;j++)line(0,y+j*unit/5,j?4:10,y+j*unit/5,ink)
      // Keep the grid lines and ticks. The scale may move to clear a contact.
      if(edge&&y>=rulerY-54&&y<=rulerY+18)continue
      if(y>142&&y<h-(contours?132:112)&&i%Math.ceil(62/unit)===0){
        const text=coordinate(i)
        if(!clearGrid(14,14+text.length*8,y+4))continue
        c.textAlign='left'
        label(text,14,y+4,ink,small)
        c.textAlign='center'
      }
    }
    rose(edge)
    }
    if(!measure?.picking||!layout||savedChart||canvas.hidden||draft)rulerCursor=null
    if(!measure?.active||!layout||savedChart||canvas.hidden)centerRuler=false
    const center=centerRuler&&!draft&&!covered(hud,w/2,h/2)
    const cursor=center&&measure.picking?focus:rulerCursor&&world(rulerCursor)
    const marks=!draft&&measure?.display(layout&&!savedChart,cursor)
    profile?.frame(!draft&&!overview&&!plotting()&&!measure?.active&&bed?{X,Y,w,h,mini,warning:projection?.warning}:null)
    function drawConvoy(){
      if(!members?.length)return
      // Resolve individual hulls only when the group has room to spread.
      const grouped=mini||overview||!physical&&(km<32||members.some((v,i)=>
        members.slice(i+1).some(u=>Math.hypot(u.x-v.x,u.y-v.y)*scale<42)))
      const tint='#7ed8df'
      if(grouped&&!paired&&!draft?.goal){
        // Puffin starts a separate schedule at check-in, even if Fjord
        // waited for Bergen. This remains true during both berth stops.
        const {splitAt,shuttle}=s.battle.convoy
        const released=Number.isFinite(shuttle?.alongside)&&shuttle.alongside<=s.time
        const split=released||(Number.isFinite(splitAt)&&splitAt<=s.time)
        // A close pair must not pull the independent ship back to a false
        // centroid. Use true positions and keep each caption selectable.
        if(split&&(layout||mini)){
          const compact=[]
          const tug=members.find(v=>v.kind==='tug')
          const apart=released&&tug&&members.every(v=>v===tug||Math.hypot(v.x-tug.x,v.y-tug.y)*scale>14)
          for(const v of members){
            const a=X(v.x),b=Y(v.y)
            const color=v===current?cream:v.job==='Port hold'?gold:tint
            const hit={id:v.id,x:a,y:b,radius:7}
            hits.push(hit)
            reserve(a,b,8)
            if(mini){
              circle(a,b,v===current?4:3,'#07181b',color)
              if(v===current||(!current&&apart&&v===tug)){
                compact.push({x:a,y:b,lines:[[v.name.toUpperCase(),small]],color,gap:12,start:5,hit})
              }
              continue
            }
            c.save()
            c.translate(a,b)
            c.rotate(v.heading*Math.PI/180)
            planform(c,{length:v.kind==='tug'?9:13,beam:7},1,'#07181b',color)
            c.restore()
            const job=v.job==='Independent'?'Solo':activity(v.job)
            const text=v.name.toUpperCase()+' · '+job
            const lines=[[text,small]]
            if(v===current&&!savedChart)lines.push([independent?'Chart focus':'Camera',small,cream])
            // Prefer the side away from the plotted exit leg at this row.
            const along=(b-y)/(gy-y)
            const side=!mark&&along>=0&&along<=1
              ?(a<x+along*(gx-x)?-1:1):(v.id==='G3'?1:-1)
            note(v===current?2:3,a,b,text,small,color,{hit,lines,required:true,
              start:7,gap:25,outlineLeader:true,side})
          }
          if(compact.length)paintLabels(c,compact,blocks,w,h)
          return
        }
        const center=members.reduce((p,v)=>({x:p.x+v.x/members.length,y:p.y+v.y/members.length}),{x:0,y:0})
        const a=X(center.x),b=Y(center.y)
        const color=current?cream:tint
        const hit={id:(current??members[0]).id,x:a,y:b,grouped:true}
        hits.push(hit)
        c.save()
        c.translate(a,b)
        if(mini||overview)c.scale(.7,.7)
        circle(0,0,13,color,'#0b222a')
        c.rotate(members[0].heading*Math.PI/180)
        for(const i of [-1,0,1]){
          c.save();c.translate(i*6,i?2:-3)
          planform(c,{length:12,beam:4},1,color,current?color:'#335155')
          c.restore()
        }
        c.restore()
        const text=split?'CONVOY · SPLIT':'CONVOY · '+members.length
        if(layout){
          reserve(a,b,16)
          const delayed=members.filter(v=>v.job==='Engine trouble'||v.job==='Yielding'||v.job==='Port hold')
          if(delayed.length){hit.id=delayed[0].id;hit.incident=true}
          const regrouping=!delayed.length&&members.some(v=>v.job==='Regrouping')
          const lines=[[text,mono]]
          // The exterior already names the camera subject and reports
          // incidents. Keep the inset label small enough to remain clickable.
          if(current&&!savedChart)lines.push([(independent?'Chart · ':'Camera · ')+current.name,small,cream])
          if(!savedChart){
            for(const ship of delayed){
              const prefix=w<740&&!current&&delayed.length===1?'':ship.name+' · '
              lines.push([prefix+activity(ship.job),small,gold])
            }
            if(regrouping)lines.push(['Regrouping',small,gold])
          }
          note(current?2:delayed.length||regrouping?2.5:4,a,b,text,mono,color,{hit,lines,required:true})
        }else{
          const blocked=[{left:x-13,right:x+13,top:y-13,bottom:y+13},
            ...hits.map(m=>({left:m.x-10,right:m.x+10,top:m.y-10,bottom:m.y+10})),
            ...occupiedText.map(t=>({left:t.left,right:t.right,top:t.y-9,bottom:t.y+9}))]
          paintLabels(c,[{x:a,y:b,lines:[[text,small]],color,gap:15,start:9,hit}],blocked,w,h)
        }
        return
      }
      for(const v of members){
        const a=X(v.x),b=Y(v.y),color=v===current?cream:tint
        if(grouped&&paired&&v!==current){
          // A nearby companion must not displace the watched ship's anchor.
          if(Math.hypot(v.x-current.x,v.y-current.y)*scale>28){
            circle(a,b,4,tint,'#24464b')
            hits.push({id:v.id,x:a,y:b,radius:9})
            reserve(a,b,6)
          }
          continue
        }
        if(draft?.goal&&grouped&&v.id!=='G2'){
          circle(a,b,4,tint,'#24464b')
          reserve(a,b,6)
          continue
        }
        const unit=convoyHull(v.kind)
        const size=physical?scale:Math.max(scale,(v.kind==='liner'?25:16)/unit.length)
        const half=size*unit.length/2,beam=size*unit.beam/2,angle=v.heading*Math.PI/180
        const dx=Math.abs(Math.sin(angle))*half+beam,dy=Math.abs(Math.cos(angle))*half+beam
        c.save();c.translate(a,b);c.rotate(angle)
        planform(c,unit,size,color,v===current?'#856653':'#24464b')
        if(!physical)circle(0,0,1.7,'#07181b',cream)
        c.restore()
        const hit={id:v.id,x:a,y:b,heading:v.heading,half,beam}
        if(paired&&v===current)hits.unshift(hit)
        else hits.push(hit)
        reserve(a,b,Math.max(16,dx),Math.max(16,dy))
        let text=v.name.toUpperCase()+' · '+activity(v.job)
        if(draft?.goal&&v.job==='Under way')text=v.name.toUpperCase()
        if(draft?.goal&&v.id==='G2'){
          circle(a,b,Math.max(11,half+4),tint)
          note(2,a,b,text,mono,tint,{required:true,side:-1,gap:Math.max(24,dx+9)})
          continue
        }
        if(paired&&v===current){
          const range=(Math.hypot(v.x-s.x,v.y-s.y)/1000).toFixed(2)
          const detail=(physical?unit.length+' m · ':'')+range+' km from Sable'
          note(1,a,b,text,mono,color,{hit,required:true,gap:Math.max(22,dx+9),
            lines:[[text,mono],[detail,small,tint]]})
          continue
        }
        if(physical&&v===current&&!mini){
          const range=(Math.hypot(v.x-s.x,v.y-s.y)/1000).toFixed(2)
          text+=' · '+unit.length+' m · Sable '+range+' km'
        }
        note(v===current?2:4,a,b,text,mono,color,{hit,gap:Math.max(22,dx+9)})
      }
    }
    if(overview){
      if(members?.length)occupiedText=[]
      hits=[]
      const [east,north]=centers[region][s.battle.index??0]
      const area=regions[region]
      c.textAlign='left'
      label(area.coast.toUpperCase(),22,h-119,cream,sans)
      label('KM FROM PATROL ORIGIN  ·  CLICK TO RETURN',22,h-99,ink,small)
      for(const [i,[ex,ny]] of centers[region].entries()){
        const a=X((ex-east)*1000),b=Y((ny-north)*1000)
        const active=i===(s.battle.index??0)
        const tint=active?gold:cream
        circle(a,b,active?18:11,tint,'#112427')
        if(active){
          if(wp){
            line(x,y,X(wp.x),Y(wp.y),gold)
            if(!brake)line(X(wp.x),Y(wp.y),gx,gy,gold)
          }else line(x,y,gx,gy,gold)
          circle(x,y,3,mint,mint)
          circle(gx,gy,3,gold)
        }
        label('0'+(i+1)+(active?'  PATROL':''),a+(active?24:16),b+5,tint,small)
      }
      ruler()
      drawConvoy()
      return
    }
    if((wp||members?.length)&&!layout)occupiedText=[]
    const notes=[],blocks=hud.slice()
    function reserve(x,y,rx,ry=rx,marker){
      blocks.push({left:x-rx,right:x+rx,top:y-ry,bottom:y+ry,marker})
    }
    function note(priority,x,y,text,font,color,options){
      const item={priority,x,y,color,lines:[[text,font]],...options}
      notes.push(item)
      return item
    }
    const weapon=!draft&&weaponTrack(s,fraction)
    function finishLabels(){
      if(weapon?.visible){
        const mark=weaponMarker(c,weapon,X,Y,mini,x,y)
        if(layout){
          reserve(mark.x,mark.y,mark.radius)
          note(1,mark.x,mark.y,mark.text,mono,mark.color,{
            gap:mark.radius+12,start:mark.radius,side:mark.x<x?-1:1,required:true
          })
        }
      }
      if(layout){
        notes.sort((a,b)=>a.priority-b.priority)
        const collapse=edge&&!savedChart&&!draft&&!physical&&!paired&&!plotting()&&!measure?.active
        paintLabels(c,collapse?groupMarkers(notes,w,h,sans):notes,blocks,w,h)
      }
      if(center){
        // Leave the middle open so a mark at the cursor stays readable.
        c.save()
        c.translate(w/2,h/2)
        for(let i=0;i<4;i++){
          c.rotate(Math.PI/2)
          c.lineWidth=4
          line(0,13,0,22,'#091923')
          c.lineWidth=2
          line(0,13,0,22,'#dfc5ff')
        }
        c.restore()
      }
    }
    if(center)reserve(w/2,h/2,22)
    if(marks?.length){
      const [a,b]=marks,ink='#dfc5ff'
      c.save()
      c.lineWidth=2
      if(b){
        c.setLineDash(cursor?[2,5]:[6,4])
        line(X(a.x),Y(a.y),X(b.x),Y(b.y),ink)
        c.setLineDash([])
        const lines=[[measure.label,mono]]
        const detail=measure.active&&passLabel(s,projection?.points,b)
        if(detail)lines.push([detail,small,'#f1e8fc'])
        note(3,(X(a.x)+X(b.x))/2,(Y(a.y)+Y(b.y))/2,measure.label,mono,ink,{vertical:-19,start:0,lines})
      }
      for(const p of marks){
        const x=X(p.x),y=Y(p.y)
        reserve(x,y,measure.active?11:7)
        circle(x,y,measure.active?10:6,ink,'#11252a')
        if(measure.active){
          c.textAlign='center'
          c.textBaseline='middle'
          c.font=small
          c.fillStyle=ink
          c.fillText(p===a?'A':'B',x,y)
        }else circle(x,y,1,ink)
      }
      c.restore()
    }
    if(layout){
      if(!hud.length&&!savedChart&&monitor&&!monitor.hidden){
        const {offsetLeft:left,offsetTop:top,offsetWidth:width,offsetHeight:height}=monitor
        if(width)blocks.push({left:left-4,right:left+width+4,top:top-3,bottom:top+height+3,opaque:true})
      }
      if(!hud.length&&!savedChart&&report&&!report.hidden){
        const {offsetWidth:width,offsetTop:top,offsetHeight:height}=report
        if(width)reserve(w/2,top+height/2,width/2+4,height/2+3)
      }
      if(edge)blocks.push({left:10,right:229,top:rulerY-42,bottom:rulerY+8,opaque:true})
      else blocks.push({left:0,right:226,top:h-(contours?130:110)-lift,bottom:h-lift,opaque:!!savedChart||!!lift})
      if(step<1000)blocks.push({left:0,right:75,top:130,bottom:h-90})
      if(draft?.goal)blocks.push({left:0,right:128,top:0,bottom:132})
      if(!hud.length&&!savedChart)blocks.push({left:w*.24,right:w*.76,top:h-90,bottom:h})
      const half=physical?own.length*scale/2:15
      reserve(x,y,half+3)
      note(1,x,y,physical?'SABLE · '+own.length+' m':'SABLE',sans,mint,{required:!!hud.length||paired||!!draft?.goal,vertical:half+16,start:half,gap:half+10})
    }
    if(duty){
      const a=X(duty.x),b=Y(duty.y),r=900*scale
      const recall=recalled(s)
      const color=recall?'#ffb281':'#a7ddff'
      c.save()
      c.lineWidth=mini?1.5:2
      circle(a,b,r,color,color+'16')
      c.restore()
      if(layout){
        if(reliefShip&&!savedChart){
          const u=X(reliefShip.x),v=Y(duty.line),half=28
          const crossed=reliefShip.y>=duty.line
          const tint=crossed?mint:gold
          c.save()
          c.lineWidth=2
          c.setLineDash([5,3])
          line(u-half,v,u+half,v,tint)
          c.restore()
          reserve(u,v,half,3)
          const status=crossed?'Crossed':Math.ceil(duty.line-reliefShip.y)+' m to go'
          note(1,u,v,'Bergen line · '+status,small,tint,{required:true,side:-1,gap:half+6,start:half})
        }
        const title=isPilot(duty)&&!duty.permit?'Pilot choice · 01:00':reliefShip&&s.time>=180?'Hold until relief':s.time<60?'Orders at 01:00':recall?'Recall · Outside 03:00':'Relief · Inside 03:00'
        note(0,a,b,title,sans,color,{required:true,start:r,gap:Math.max(r+10,26),vertical:-r-18})
      }
    }
    const bankLabels=[]
    for(const a of banks){
      const cx=X(a.x),cy=Y(a.y),r=a.radius*scale
      circle(cx,cy,r,rust,bluewater?'#c764394d':'#bd573422')
      c.save();c.clip()
      for(let j=-2*r;j<2*r;j+=bluewater?5:8)line(cx+j-r,cy+r,cx+j+r,cy-r,bluewater?'#ffb684ad':'#ed99734a')
      c.restore()
      if(mini||s.battle?.assigned&&a.name==='Skeld')continue
      if(layout){
        const lines=[['≤'+a.limit+' m',mono,'#ffc19e']]
        if(km>=38||bluewater&&w>=740)lines.unshift([a.name,'14px "Libre Baskerville",serif'])
        notes.push({priority:6,x:cx,y:cy,lines,color:'#ffd0ab',side:cx<x?-1:1,vertical:-r-22,start:Math.min(r,10)})
        reserve(cx,cy,Math.min(12,r))
        continue
      }
      const busy=vessels.some(v=>Math.abs(X(v.x)-cx)<74&&Math.abs(Y(v.y)-cy)<40)
      const ly=busy?cy-r-26:cy
      bankLabels.push(()=>{
      if(km>=38)label(a.name,cx,ly-4,'#ffd0ab','14px "Libre Baskerville",serif' )
      label('≤'+a.limit+' m',cx,ly+(km>=38?14:4),'#ffc19e')
      })
    }
    if(s.rescue&&!s.rescued){
      const alt=s.rescue.active?rendezvous:s.rescue
      const ax=X(alt.x),ay=Y(alt.y),r=alt.radius*scale
      c.setLineDash([4,4])
      circle(ax,ay,r,'#95dace','#95dace14')
      line(ax,ay,gx,gy,'#95dace66')
      c.setLineDash([])
      if(!mini)label(alt.name,ax,ay+(ay>h*.75?-r-8:r+16),'#95dace',sans)
    }
    const route=s.battle?.plan
    if(route?.stops.length>1){
      const other=route.stops[1-route.leg],a=X(other.x),b=Y(other.y)
      const tint=route.leg?mint:'#bdd3d8'
      c.setLineDash([4,5])
      circle(a,b,other.radius*scale,tint,tint+'0e')
      line(a,b,gx,gy,tint+'aa')
      c.setLineDash([])
      if(!mini&&!route.leg)label('NEXT · '+stationLabel(other),a,b+other.radius*scale+19,tint,sans)
      if(route.leg) {
        line(a-6,b,a-1,b+5,tint);line(a-1,b+5,a+8,b-5,tint)
      }
    }
    const original=s.battle?.traffic
    const traffic=draft?.goal?{...original,diverted:!original.diverted}:original
    const outerShip=s.battle?.civilianCrossing&&convoyAtOuter(s)
    // A filtered chart may have a sweep event but no published escort.
    // Do not infer its position from a route line or gate decorations.
    const ship=s.battle?.sweep&&s.contacts.find(v=>v.id==='C06')
    let approach=''
    const northClosed=traffic&&(eastReserved(s)||occupied(traffic,s.time)||ship&&escortAt(s,'main'))
    const outerClosed=westReserved(s)||outerShip||ship&&escortAt(s,'alternate')
    const northClosure=!s.battle?.civilianCrossing?'':northClosed?' · CLOSED':' · CLEAR NOW'
    const outerClosure=!s.battle?.civilianCrossing?'':outerClosed?' · CLOSED':' · CLEAR NOW'
    // The watch strip already reports both passages. Prioritize their names
    // in the inset, retaining the warning only when a passage closes.
    // Keep the booking on the physical passage, even when comparing
    // courses. Use the existing caption's priority and collision box.
    function closure(outer){
      const text=outer?outerClosure:northClosure
      const lane=outer?'alternate':'main'
      const pilot=s.battle?.duty
      if(isPilot(pilot)&&pilot.permit&&!savedChart){
        if(!!outer!==(pilot.permit==='outer'))return bookingDue(s)?' · OPTION':' · NO PERMIT'
        return ' · BOOKED'+(text===' · CLEAR NOW'?'':text)
      }
      if(savedChart||s.battle?.reports166){
        const marker=!savedChart&&!canvas.closest?.('.patrolShell')&&s.battle?.exitBooking?.lane===lane?' · BOOKED':''
        return marker+(text===' · CLEAR NOW'?'':text)
      }
      return s.battle?.cargo?.reservedLane===lane?' · PILOT'+text:text
    }
    if(traffic){
      const alt=traffic.diverted?traffic.main:traffic.alternate
      const ax=X(alt.x),ay=Y(alt.y)
      const altLabel=alt.name.toUpperCase()+(draft?.goal?' · CURRENT':'')+closure(!traffic.diverted)
      c.setLineDash([4,4])
      circle(ax,ay,alt.radius*scale,mint,'#98f3bd0b')
      c.setLineDash([])
      if(layout){
        const size=alt.radius*scale
        reserve(ax,ay,Math.min(60,size)+3)
        note(3,ax,ay,altLabel,small,outerShip&&!traffic.diverted?rust:mint,{vertical:-size-16,gap:size+10,start:size,side:ax<gx?-1:1})
      }else if(!mini){
        if(!s.battle.index){
          c.textAlign=traffic.diverted?'left':'right'
          label(alt.name.toUpperCase(),ax,ay-alt.radius*scale-14,mint,small)
        }
        else if(traffic.diverted)label(alt.name.toUpperCase(),ax,ay+alt.radius*scale+17,mint,small)
        else{
          c.textAlign='left'
          label(alt.name.toUpperCase(),ax+alt.radius*scale+8,ay+4,mint,small)
        }
        c.textAlign='center'
      }
      const pass=s.battle.sweep
      if(ship&&!pass.done){
        const gate=traffic[pass.lane],a=X(gate.x),b=Y(gate.y),r=gate.radius*scale
        c.save()
        c.lineWidth=2
        if(!pass.holding){
          c.setLineDash([3,5])
          line(X(ship.x),Y(ship.y),a,b,'#ffa864')
          // Attach the published route to its moving contact, even beside a wreck.
          if(pass.announced&&s.battle.seen164?.[ship.id]===true)approach=' · TO '+gate.name.toUpperCase()
          circle(a,b,r+4,'#ffa864')
        }else{
          circle(a,b,r+3,rust,'#b44d3433')
          for(const k of [-1,1])line(a-r*.73,b+k*r*.73,a+r*.73,b-k*r*.73,rust)
        }
        c.restore()
      }
      for(const gate of [northClosed&&traffic.main,outerClosed&&traffic.alternate]){
        if(!gate)continue
        const a=X(gate.x),b=Y(gate.y),r=Math.max(gate.radius*scale,mini?7:11)
        c.save()
        c.lineWidth=2
        circle(a,b,r+3,rust,'#b44d3433')
        for(const k of [-1,1])line(a-r*.73,b+k*r*.73,a+r*.73,b-k*r*.73,rust)
        c.restore()
      }
    }
    const radius=g.radius*scale
    // The dashed destination link and the solid movement forecast can
    // diverge. Keep the gaps open so contours still read through them.
    function routeLeg(x0,y0,x1,y1,dash,tint){
      c.save()
      c.setLineDash(dash)
      c.lineWidth=mini?3:4
      line(x0,y0,x1,y1,'#06171be6')
      c.lineWidth=mini?1.5:2
      line(x0,y0,x1,y1,tint)
      c.restore()
    }
    // On manual wartime patrols even an unlocked exit cannot steer the boat.
    const later=s.single&&(s.battle.career?.war||!unlocked(s.battle))&&!s.battle.guided&&!wp&&!draft?.goal
    const career=s.battle?.career,pickup=career?.pickup
    const pier=optionalSupplies(s),mail=optionalMail(s),optional=pier||mail||canVolunteer(s)
    const transfer=pier??mail??(optional?surveySite:career?.ferry??career?.survey??pickup)
    const pending=transfer&&!transfer.responder&&!transfer.at&&(pier||mail||s.time<transfer.due)
    const collecting=pending&&!optional&&career.mission!=='free'&&!s.battle.plan.seconds
    const stationInk=(later&&!career?.war)||collecting?cream:gold
    if(wp){
      routeLeg(x,y,X(wp.x),Y(wp.y),mini?[4,3]:[9,5],gold)
      if(!brake)routeLeg(X(wp.x),Y(wp.y),gx,gy,mini?[2,3]:[4,5],'#ffce77ce')
    }else if(!draft?.goal&&!later&&draft?.heading===undefined){
      // During heading review the gold line represents only the proposed
      // motion. A straight link to the marker can look like extra range.
      routeLeg(x,y,collecting?X(transfer.x):gx,collecting?Y(transfer.y):gy,[7,5],gold)
    }
    c.lineWidth=1.6
    const gateInk=collecting?cream:gold
    // Keep the ring at the simulation radius even when the enlarged
    // submarine symbol spans it. Place the locator ticks outside the ring.
    const warExit=layout&&career?.war&&!savedChart&&!draft?.goal
    if(warExit){
      c.lineWidth=5
      circle(gx,gy,radius,'#091e23')
      c.lineWidth=2
    }
    circle(gx,gy,radius,gateInk,warExit?'#efad2c40':collecting?'#f3ebd311':'#efad2c19')
    const inner=warExit?radius+3:radius-5,outer=radius+(warExit?8:5)
    for(let i=-1;i<=1;i+=2){
      line(gx+i*inner,gy,gx+i*outer,gy,gateInk)
      line(gx,gy+i*inner,gx,gy+i*outer,gateInk)
    }
    c.lineWidth=1
    circle(gx,gy,2,gateInk,gateInk)
    const ferry=morrowPosition(s)
    if(ferry){
      const fx=X(ferry.x),fy=Y(ferry.y)
      circle(fx,fy,6,mint,'#10242b')
      line(fx+3,fy+4,fx-5,fy-6,mint)
      if(layout)note(0,fx,fy,'MORROW',small,mint,{gap:12,start:6,required:true})
    }
    // The crossing continues after collection and on an unassigned patrol.
    if((career?.larkSailing||career?.mission==='onward')&&s.time<=mailSite(0).due){
      const site=mailSite(s.time),lx=X(site.x),ly=Y(site.y)
      line(lx,ly,lx+10,ly,mint)
      line(lx+6,ly-3,lx+10,ly,mint)
      line(lx+6,ly+3,lx+10,ly,mint)
      if(layout&&!mail&&(!pickup||pickup.at))note(0,lx,ly,'LARK',small,mint,{gap:14,start:4})
    }
    if(pending){
      const u=X(transfer.x),v=Y(transfer.y),r=transfer.radius*scale
      const color=collecting?gold:mint
      circle(u,v,r,color,collecting?'#ffce772b':'#82dfcf19')
      circle(u,v,3,color,color)
      if(layout){
        reserve(u,v,Math.min(62,r)+4)
        const name=career?.survey?'LINDEN':pickup?pickup.name.toUpperCase():'MORROW'
        const caption=pier?'WEST PIER · OPTIONAL':mail?'LARK · OPTIONAL MAIL':optional?'LINDEN · OPTIONAL':name+(career?.survey?' · SURVEY':collecting?' · PICKUP':'')+' · '+utc(transfer.due)+' UTC'
        const tag=note(0,u,v,caption,small,color,{gap:r+10,start:r,required:optional||!!collecting})
        // The enlarged Sable glyph can cover the transfer point. Keep both
        // positions true and put the missing spatial cue in its existing label.
        if((mail||pier)&&Math.hypot(u-x,v-y)<=(physical?own.length*scale/2:15)+11){
          const dx=transfer.x-s.x,dy=transfer.y-s.y,d=Math.hypot(dx,dy)
          const point=['N','NE','E','SE','S','SW','W','NW'][(8+Math.round(Math.atan2(dx,dy)*4/Math.PI))%8]
          const range=Math.ceil(d)+' m'+(d?' '+point:'')
          tag.lines.push([range+(d<=transfer.radius?' · IN RANGE':' · OUTSIDE'),small,cream])
        }
      }
    }
    const goalY=gy-radius<54?gy+radius+22:gy-radius-13
    if(layout){
      reserve(gx,gy,Math.min(62,radius)+4)
      const gate=note(0,gx,gy,stationLabel(g)+(collecting?' · RETURN':'')+(draft?.goal?' · PROPOSED':'')+closure(traffic?.diverted),savedChart?small:sans,stationInk,{required:!!savedChart,vertical:goalY-gy-5,gap:radius+12,start:radius,side:gx<x?-1:1})
      if(warExit){
        const edge=Math.hypot(s.x-g.x,s.y-g.y)-g.radius
        const depth=Math.floor(-edge)
        const distance=edge>0?exitDistance(edge)+' to edge':depth>0?depth+' m inside':'Inside at edge'
        gate.lines.push([distance,small,cream])
        if(edge<=0&&projection?.leavesIn&&!draft)gate.lines.push(['Course leaves in '+projection.leavesIn+' s',small,rust])
      }
    }else if(!mini&&traffic&&!s.battle.index){
      c.textAlign=traffic.diverted?'right':'left'
      label(stationLabel(g),gx,goalY+(goalY<gy?-19:0),gold,sans)
      c.textAlign='center'
    }else if(!mini&&traffic?.diverted){
      c.textAlign='left'
      label(stationLabel(g),gx+radius+8,gy+4,gold,sans)
      c.textAlign='center'
    }else if(!mini)label(stationLabel(g),gx,goalY,gold,sans)
    if(s.rescue?.ready&&!s.rescued){
      const station=stationFor(s.rescue)
      circle(X(station.x),Y(station.y),tugClearance*scale,rust,'#ff552240')
    }
    if(draft&&!draft.goal){
      // The live track remains a reference while the helm is unchanged.
      c.save()
      c.lineWidth=2
      c.setLineDash([2,4])
      c.strokeStyle='#b8eeed'
      c.beginPath()
      c.moveTo(x,y)
      for(const point of projection.points)c.lineTo(X(point.x),Y(point.y))
      c.stroke()
      c.restore()
    }
    const {points,warning,waypointArrival}=hover&&!draft?{points:[]}:draft?.proposed??projection??forecast(s)
    let last={x,y}
    c.textAlign='left'
    for(const point of points){
      const a=X(point.x),b=Y(point.y)
      const color=warning&&point.t>=warning.t?'#ff7853':draft&&!draft.sameCourse?gold:mint
      c.lineWidth=1.7;line(last.x,last.y,a,b,color);c.lineWidth=1
      if(!mini&&point.t%60===0 && Math.hypot(a-x,b-y)>22){
        circle(a,b,2,color,'#172b29')
        if(!draft?.goal&&!profile?.active&&point.t===360&&km>=30&&Math.hypot(a-x,b-y)>64){
          const width=54
          for(const [dx,dy] of [[9,14],[9,-9],[-62,-9],[-62,14]]){
            const cx=a+dx+width/2,cy=b+dy-5
            if(cx+width/2>w||cx<width/2||cy<30||cy>h-50)continue
            if([...banks,...vessels,g].some(v=>Math.abs(X(v.x)-cx)<74&&Math.abs(Y(v.y)-cy)<28))continue
            label('+6 min',a+dx,b+dy,color)
            break
          }
        }
      }
      last={x:a,y:b}
    }
    // Distinguish the position that counts from the six-minute course.
    // The exact second need not coincide with a five-second chart sample.
    if(layout&&projection?.check&&!draft&&!hover){
      const a=X(projection.check.x),b=Y(projection.check.y)
      if(Math.hypot(a-x,b-y)>24&&a>8&&a<w-8&&b>28&&b<h-12){
        c.save()
        c.lineWidth=2
        circle(a,b,5,cream,'#0b2425')
        c.restore()
        reserve(a,b,7)
        note(1,a,b,'03:00',small,cream,{side:-1,gap:11,start:5})
      }
    }
    // Older encounters use a linear progress trace. Never draw it alongside
    // the camera track or let it reappear when that track loses its report.
    const trace=s.battle?.weapon?[]:breadcrumbs(s),traceColor='#8ae8fb'
    if(trace.length){
      c.save()
      c.lineCap=c.lineJoin='round'
      c.beginPath()
      c.moveTo(X(trace[0].x),Y(trace[0].y))
      for(let i=1;i<trace.length;i++)c.lineTo(X(trace[i].x),Y(trace[i].y))
      c.lineWidth=mini?3:4;c.strokeStyle='#0a2228cc';c.stroke()
      c.lineWidth=mini?1.4:1.8;c.strokeStyle=traceColor+'cf';c.stroke()
      const end=trace.at(-1)
      if(layout){
        reserve(X(end.x),Y(end.y),6)
        blocks.push({left:w-149,right:w,top:31,bottom:53})
      }
      c.textAlign='right'
      label('RUN · ESTIMATE',w-12,mini?19:47,traceColor,small)
      c.restore()
    }
    c.textAlign='center'
    if(weapon?.visible)weaponTrail(c,weapon,X,Y)
    for(const draw of bankLabels)draw()
    if(warning){
      const a=X(warning.x),b=Y(warning.y)
      if(layout)reserve(a,b,12)
      circle(a,b,9,'#ff9254','#662e1e')
      c.textAlign='center';label('!',a,b+4,'#ffdcb5')
    }
    hits=[]
    const compact=historical&&!physical&&w<740
    const labels=[]
    for(const v of s.contacts){
      const trafficName=(s.battle?.reports166||s.battle?.c?.transit)&&v.role==='Traffic'?vesselFor(s.battle.c,v.id)?.name:null
      const callout=(trafficName??v.name).toUpperCase()
      let a=X(v.x)
      const b=Y(v.y),color=v.role==='Traffic'?mint:v.kind==='site'?'#f5c384':v.kind==='sub'?'#ffae96':'#bddeed'
      const selected=v.id===selectedId
      // The inspected report is independent of the weapon and camera subjects.
      const highlight=selected&&edge&&!draft&&!savedChart?cream:null
      if(s.battle?.sunk&&v.id==='C04'||v.loss===2){
        const ink=selected?cream:'#acaba2'
        line(a-5,b-5,a+5,b+5,ink)
        line(a-5,b+5,a+5,b-5,ink)
        if(layout){
          reserve(a,b,14)
          const hit={id:v.id,x:a,y:b}
          hits.push(hit)
          // Keep the name on the public contact, independent of selection
          // and the shorter impact animation. Never recover an expired pose.
          const named=v.kind!=='site'&&v.loss===2&&v.role!=='Traffic'&&s.battle?.seen164?.[v.id]===true&&confirmedSunk(s,v.id)
          const caption=v.kind==='site'?'OFFLINE':named?callout+' · WRECK':'WRECK'
          note(named&&selected?2:5,a,b,caption,small,ink,{hit,namedWreck:named,highlight:named&&highlight})
          continue
        }
        if(!mini&&Math.hypot(a-x,b-y)>75){
          c.textAlign='left'
          label(v.kind==='site'?'OFFLINE':'WRECK',a+12,b+4,ink,small)
        }
        hits.push({id:v.id,x:a,y:b})
        continue
      }
      if(mini){
        if(bluewater&&selected){
          circle(a,b,7,cream)
          const left=a>w/2,edge=a+(left?-10:10),text=callout
          let row=b
          if(trace.length){
            c.font=small
            const width=c.measureText(text).width
            const l=left?edge-width:edge,r=l+width
            // Pad each segment for the endpoint dot and text outline.
            const crosses=y=>trace.some((p,i)=>{
              const q=trace[i-1]??p
              return Math.max(X(p.x),X(q.x))>=l-6&&Math.min(X(p.x),X(q.x))<=r+6&&
                Math.max(Y(p.y),Y(q.y))>=y-13&&Math.min(Y(p.y),Y(q.y))<=y+13
            })
            if(crosses(b))for(const candidate of [b-22,b+22]){
              if(candidate<32||candidate>h-32||crosses(candidate))continue
              if(vessels.some(m=>X(m.x)>l-12&&X(m.x)<r+12&&Math.abs(Y(m.y)-candidate)<19))continue
              if(Math.abs(gx-(l+r)/2)<width/2+62&&Math.abs(gy-6-candidate)<22)continue
              if(occupiedText?.some(t=>l<t.right+5&&r>t.left-5&&Math.abs(t.y-candidate)<19))continue
              row=candidate
              break
            }
          }
          c.textAlign=left?'right':'left'
          label(text,edge,row+4,cream,small)
        }
        circle(a,b,3,color,selected?cream:color)
        hits.push({id:v.id,x:a,y:b})
        continue
      }
      if(compact&&!layout){
        if(a<0||a>w||b<0||b>h)continue
        const tag=callout+(s.battle.withdrawnAt==null&&v.id===s.battle.assigned?' ◆':'')
        const left=a<x
        const edge=left?Math.max(88,a-66):Math.min(w-88,a+66)
        const l=left?edge-78:edge
        let ly=b
        for(const shift of [0,22,-22,44,-44,66,-66]){
          const row=b+shift
          if(row<24||row>h-25||labels.some(t=>Math.abs(t.ly-row)<19&&Math.abs(t.l-l)<84))continue
          if([...s.contacts,s,g].some(p=>X(p.x)>l-12&&X(p.x)<l+90&&Math.abs(Y(p.y)-row)<20))continue
          ly=row;break
        }
        const hit={id:v.id,x:a,y:b,l,r:l+78,ly}
        labels.push(hit);hits.push(hit)
        c.textAlign=left?'right':'left'
        line(a,b,edge+(left?5:-5),ly,color+'88')
        circle(a,b,5,selected?cream:color,selected?color:'#142525')
        label(tag,edge,ly+4,selected?cream:color,small)
        continue
      }
      if(!layout&&!physical&&v.role==='Traffic'&&s.contacts.some(other=>other!==v&&Math.hypot(a-X(other.x),b-Y(other.y))<29)){
        // Separate only the chart glyph. Mark the true position at the end of a leader.
        const shifted=a>135?a-46:a+46
        line(shifted,b,a,b,color)
        circle(a,b,2,color,color)
        a=shifted
      }
      const unit=vesselFor(s.battle?.c,v.id)
      if(layout){
        const hull=physical&&unit?.kind!=='site'
        const half=hull?unit.length*scale/2:0,beam=hull?unit.beam*scale/2:0
        const dx=Math.abs(Math.sin(v.heading*Math.PI/180))*half+beam
        const dy=Math.abs(Math.cos(v.heading*Math.PI/180))*half+beam
        const hit={id:v.id,x:a,y:b,heading:v.heading,half,beam}
        const routeLabel=v===ship?approach:''
        const range=selected&&bluewater&&!compact&&!hull?(routeLabel?' · RANGE ':' · ')+(Math.hypot(v.x-s.x,v.y-s.y)/1000).toFixed(1)+' km':''
        // The Fleet handover belongs to the pursuit contact, even when
        // Contacts is closed or Sable is inspecting another ship.
        const source=v.id==='C05'&&s.battle.career?.mission==='pursuit'&&reportSource(s,v)
        const track=source?' · '+source+' track · '+clock(s.battle.reportUntil[v.id]-s.time)+' left':''
        const tag=callout+(hull?' · '+unit.length+' m':s.battle.withdrawnAt==null&&v.id===s.battle.assigned?' ◆':'')+range+routeLabel+track
        hits.push(hit)
        // Only ordinary glyphs have padding that a leader can pass through.
        const marker=selected||hull?undefined:{x:a,y:b,heading:v.kind==='site'?undefined:v.heading}
        reserve(a,b,Math.max(19,dx),Math.max(19,dy),marker)
        let slot
        if(!draft?.goal&&!savedChart&&!physical){
          slot=captionSlots.get(v)
          if(slot?.scale!==scale||slot.deskOpen!==deskOpen||slot.weaponsOpen!==weaponsOpen){
            slot={scale,deskOpen,weaponsOpen}
            captionSlots.set(v,slot)
          }
        }
        note(selected?2:4,a,b,tag,mono,selected?cream:color,{hit,slot,highlight,side:a<x?-1:1,gap:Math.max(27,dx+10)})
      }
      if(physical&&unit?.kind!=='site'){
        c.save();c.translate(a,b);c.rotate(v.heading*Math.PI/180)
        planform(c,unit,scale,selected?cream:color,selected?'#856653':'#28444b')
        c.restore()
        if(layout)continue
        const end=unit.length*scale/2
        const lx=a+Math.abs(Math.sin(v.heading*Math.PI/180))*end+unit.beam*scale/2+9
        c.textAlign='left'
        const tag=callout+' · '+unit.length+' m'
        label(tag,lx,b+4,color,small)
        hits.push({id:v.id,x:a,y:b,l:lx,r:lx+c.measureText(tag).width,ly:b,heading:v.heading,half:end,beam:unit.beam*scale/2})
        continue
      }
      c.setLineDash([3,4])
      circle(a,b,12+km*.55*(1-v.confidence)**2,color+'aa',color+'10')
      c.setLineDash([])
      c.save();c.translate(a,b)
      if(bluewater&&km<30)c.scale(.78,.78)
      if(selected){
        for(let j=0;j<4;j++){
          line(-17,-17,-10,-17,cream);line(-17,-17,-17,-10,cream);c.rotate(Math.PI/2)
        }
      }
      c.rotate(v.heading*Math.PI/180)
      c.lineWidth=1.6
      if(v.kind==='site'){
        c.strokeStyle=color;c.strokeRect(-8,-8,16,16);circle(0,0,3,color,color)
      }else{
      line(0,-7,0,-24,color)
      c.beginPath();c.moveTo(0,-9);c.lineTo(5,-3);c.lineTo(5,7);c.lineTo(-5,7);c.lineTo(-5,-3);c.closePath()
      c.fillStyle=selected?color:'#132326';c.fill();c.strokeStyle=color;c.stroke()
      // A displaced traffic symbol already has a pin at its true position.
      if(v.role==='Traffic'&&a===X(v.x))circle(0,0,2,'#07181b',cream)
      }
      c.restore()
      if(layout)continue
      const left=v.role==='Traffic'&&a>105&&traffic&&a<X(traffic.main.x)+45||a>w-64||(a<x&&x-a<75&&Math.abs(b-y)<42)
      c.textAlign=left?'right':'left'
      const l=a+(left?-60:28)
      const tag=s.battle?.assigned?callout+(s.battle.withdrawnAt==null&&v.id===s.battle.assigned?' ◆':''):s.battle?s.battle.rival.toUpperCase():v.id
      if(!(s.operation?.leg===2&&v.id==='C02'))label(tag,left?l+30:l,b+5,selected?cream:color)
      hits.push({id:v.id,x:a,y:b,l,r:l+30,ly:b})
    }
    if(!mini)drawConvoy()
    if((draft?.goal||draft?.heading!==undefined)&&layout){
      // Keep both routes readable even when civilian symbols overlap them.
      const trace=(path,ink,width,dashes)=>{
        c.beginPath()
        c.moveTo(x,y)
        let previous={x,y}
        for(const point of path){
          const a=X(point.x),b=Y(point.y)
          c.lineTo(a,b)
          if(Math.hypot(a-previous.x,b-previous.y)>=8){
            reserve(a,b,6)
            previous={x:a,y:b}
          }
        }
        c.setLineDash(dashes)
        c.lineWidth=width+2
        c.strokeStyle='#102326'
        c.stroke()
        c.lineWidth=width
        c.strokeStyle=ink
        c.stroke()
      }
      c.save()
      c.lineJoin=c.lineCap='round'
      if(draft.guidedTrack){
        const path=draft.guidedTrack.points
        const end=path.at(-1)
        const blue='#77e6ff'
        trace(path,blue,2.5,[9,5])
        if(end)note(2,X(end.x),Y(end.y),g.name.replace(' exit','').toUpperCase()+' WITH AUTO · '+s.targetSpeed+' KN',sans,blue,{side:gx<x?-1:1})
      }
      if(!draft.sameCourse)trace(projection.points,'#b8eeed',2,[1,5])
      trace(points.filter(p=>!warning||p.t<warning.t),draft.sameCourse?mint:gold,2.5,[])
      c.restore()
    }
    c.save();c.translate(x,y);c.rotate(s.heading*Math.PI/180)
    if(mini)c.scale(.55,.55)
    else if(bluewater&&km<30)c.scale(.8,.8)
    if(physical){
      planform(c,own,scale,mint,'#2c6152')
      c.restore()
      c.textAlign='center'
      if(!layout)label('SABLE · '+own.length+' m',x,y+own.length*scale/2+23,mint,sans)
      ruler()
      if(wp)waypoint()
      finishLabels()
      return
    }
    // Keep the true 900 m ring visible behind an enlarged own-boat symbol.
    circle(0,0,15,mint,duty?'#12292336':'#122923')
    c.beginPath();c.moveTo(0,-12);c.lineTo(7,9);c.lineTo(0,5);c.lineTo(-7,9);c.closePath();c.fillStyle=mint;c.fill()
    c.restore()
    if(!mini){
      c.textAlign='center';if(!layout)label('SABLE',x,y+33,mint,sans)
      ruler()
    }else if(bluewater){
      c.textAlign='center'
      if(convoyFocus&&s.battle.survey164)label('SABLE',x,y+24,mint,small)
      c.save()
      label('N',16,18,cream,small)
      c.beginPath();c.moveTo(16,22);c.lineTo(11,37);c.lineTo(16,34);c.lineTo(21,37);c.closePath()
      c.fillStyle=cream;c.fill()
      c.restore()
      const distance=km*10>w*.36?5:10
      const right=12+km*distance
      c.textAlign='left'
      label(distance+' km · SYMBOLS ENLARGED',12,h-14,cream,small)
      line(12,h-8,right,h-8,cream)
      for(const tick of [12,(12+right)/2,right])line(tick,h-12,tick,h-6,cream)
    }
    if(mini)drawConvoy()
    if(mini&&bluewater&&gx>=0&&gx<=w&&gy>=0&&gy<=h&&Math.hypot(gx-x,gy-y)>radius+12){
      // Use the actual plotted symbols, including a convoy that has split.
      const centre=Math.hypot(g.x-s.x,g.y-s.y)
      const title=g.name+' · '+(manualOrders(s)?exitDistance(centre-g.radius):(centre/1000).toFixed(1)+' km')
      c.font=small
      c.textAlign='center'
      const half=c.measureText(title).width/2
      const cx=Math.max(half+6,Math.min(w-half-6,gx))
      const left=cx-half,right=cx+half
      const alt=traffic&&(traffic.diverted?traffic.main:traffic.alternate)
      const rows=[-17,-29,19,-41,31,-53,43,-65,55]
      const offset=rows.find(d=>{
        const row=gy+d
        if(row<12||row>h-35||left<25&&row<48)return false
        if(alt&&Math.abs(X(alt.x)-cx)<half+6&&Math.abs(Y(alt.y)-row)<14)return false
        if(Math.abs(x-cx)<half+11&&Math.abs(y-row)<20)return false
        if(occupiedText?.some(t=>left<t.right+4&&right>t.left-4&&Math.abs(row-t.y)<19))return false
        return !hits.some(m=>
          Math.abs(m.x-cx)<half+10&&Math.abs(m.y-row)<(m.grouped?20:15)||
          left<m.r+4&&right>m.l-4&&Math.abs(row-m.ly)<20)
      })
      // Preserve the distance in a crowded inset even if every row is occupied.
      const row=offset===undefined?Math.max(12,Math.min(h-35,gy-17)):gy+offset
      label(title,cx,row+5,stationInk,small)
    }
    if(trace.length){
      const end=trace.at(-1)
      c.save()
      c.lineWidth=2
      circle(X(end.x),Y(end.y),mini?2.6:3.5,'#0a2228',traceColor)
      c.restore()
    }
    if(wp)waypoint()
    finishLabels()
    function waypoint(){
      const a=X(wp.x),b=Y(wp.y)
      if(a<0||b<0||a>w||b>h)return
      const onTrack=hits.some(m=>Math.hypot(m.x-a,m.y-b)<10)
      const r=mini?5:onTrack?14:8
      c.save()
      // An open diamond distinguishes the turn from the circular passage.
      c.beginPath()
      c.moveTo(a,b-r);c.lineTo(a+r,b);c.lineTo(a,b+r);c.lineTo(a-r,b);c.closePath()
      c.strokeStyle='#142525';c.lineWidth=4;c.stroke()
      c.strokeStyle=gold;c.lineWidth=2;c.stroke()
      c.textAlign='left'
      c.font=mini?small:mono
      const timed=!mini&&Number.isFinite(waypointArrival)
      const name=brake?'W1 BRAKE':'W1'
      const caption=timed?name+' +'+clock(waypointArrival):name
      if(layout){
        if(!hover){
          reserve(a,b,r+4)
          if(waypointSlot?.mark!==wp||waypointSlot.scale!==scale)waypointSlot={mark:wp,scale}
        }
        const lines=[[caption,mono]]
        if(contours){
          const height=bed?.elevation(wp.x,wp.y)
          const sounding=bed&&!Number.isFinite(height)?'No coverage':height>=0?'Land':
            'Bottom '+Math.floor(floorAt(wp.x,wp.y,banks,bed))+' m'
          lines.push([sounding,small,ink])
        }
        note(hover?7:0,a,b,caption,mono,gold,{lines,side:a<x?-1:1,start:r,slot:hover?null:waypointSlot})
        c.restore()
        return
      }
      const markers=[{x,y},{x:gx,y:gy},...hits]
      // Try either side before extending a leader around other labels.
      const gap=r+(mini?5:8),sides=a<x?[-1,1]:[1,-1]
      for(const text of timed?[caption,name]:[name]){
        const width=c.measureText(text).width
        for(const offset of [0,-20,20,-40,40,-60,60]){
          const row=b+offset
          if(row<(mini?10:36)||row>h-(mini?10:42))continue
          for(const side of sides){
            const edge=a+side*gap
            const left=edge-(side===1?0:width),right=left+width
            if(left<6||right>w-6)continue
            if(!mini&&((left<125&&row<129)||(left<36&&row<h-92)))continue
            if(occupiedText.some(t=>left<t.right+6&&right>t.left-6&&Math.abs(row-t.y)<19))continue
            const pad=mini?9:23
            if(markers.some(m=>left<m.x+pad&&right>m.x-pad&&Math.abs(row-m.y)<pad))continue
            if(offset){
              const angle=Math.atan2(offset,side*gap)
              c.lineWidth=1
              line(a+r*Math.cos(angle),b+r*Math.sin(angle),edge,row,gold+'aa')
            }
            label(text,left,row+5,gold,c.font)
            c.restore()
            return
          }
        }
      }
      c.restore()
    }
    function ruler(){
      c.textAlign='left'
      const baseline=rulerY
      const span=w/scale
      const across=(span<1000?Math.round(span)+' m':Number((span/1000).toFixed(1))+' km')+' wide'
      c.save()
      c.font=small
      // Split a grid interval only when it would crowd the chart width.
      const room=218-22-10-c.measureText(across).width
      let metres=step
      while(metres*scale>room&&metres>1)metres/=2
      const bar=metres*scale
      const distance=metres<1000?metres+' m':metres/1000+' km'
      c.fillStyle='#071618de'
      const key=!edge&&layout&&!draft&&points.length>0
      const soundings=!edge&&contours&&!overview
      const extra=(key?20:0)+(soundings?20:0)
      c.fillRect(14,baseline-38-extra,211,42+extra)
      if(soundings)label((bed?'Regional contours · ':'Depth contours · ')+contours+' m',22,baseline-22-extra,ink,small)
      if(key){
        const row=baseline-47
        c.lineWidth=2
        line(22,row,46,row,mint)
        label('Forecast',52,row+5,mint,small)
        if(later){
          circle(142,row,5,gold,'#efad2c19')
          label('Exit',157,row+5,stationInk,small)
        }else{
          c.setLineDash([7,5])
          line(128,row,156,row,gold)
          c.setLineDash([])
          label(wp?'Route':'Goal',162,row+5,gold,small)
        }
      }
      label(distance+(physical?' · HULL SCALE':' · SYMBOLS ENLARGED'),22,baseline-21,cream,small)
      c.lineWidth=1
      c.strokeStyle=ink;c.strokeRect(22,baseline-5,bar,5)
      c.fillStyle=cream
      for(let j=0;j<4;j+=2)c.fillRect(22+j*bar/4,baseline-5,bar/4,5)
      c.textAlign='right'
      label(across,218,baseline+1,ink,small)
      c.restore()
    }
  }
  // Watch opens over the chart, without changing its zoom or selection.
  // Use only the public selection and the most recently painted hit areas.
  function watchMarks(view){
    if(canvas.hidden||savedChart||!scale)return
    const rect=canvas.getBoundingClientRect()
    if(!rect.width||!rect.height)return
    function bounds(hit){
      if(!hit||hit.x<0||hit.x>w||hit.y<0||hit.y>h)return
      const {x,y,half=0,l=x,r=x,ly=y,hitHeight=12}=hit
      const pad=Math.max(18,half+3)
      return {left:rect.left+Math.min(x-pad,l),right:rect.left+Math.max(x+pad,r),
        top:rect.top+Math.min(y-pad,ly-hitHeight),bottom:rect.top+Math.max(y+pad,ly+hitHeight)}
    }
    const id=view.battle.selected
    return {own:bounds({x:X(view.x),y:Y(view.y)}),selected:bounds(id&&hits.find(hit=>hit.id===id))}
  }
  const groups=()=>[...new Set(hits.map(hit=>hit.ids).filter(Boolean))]
  return {draw,adjust,navigate,groups,watchMarks,cancelDrag,setInset,bookmark,subject,repaint:()=>repaint?.()}
}
