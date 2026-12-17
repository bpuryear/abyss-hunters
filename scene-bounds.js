// All coordinates are relative to the canvas content box in CSS pixels.
// A panel can straddle an inset or sit completely outside it.
export function overlap(canvas,box){
  const left=Math.max(0,box.left-canvas.left),top=Math.max(0,box.top-canvas.top)
  const right=Math.min(canvas.width,box.right-canvas.left),bottom=Math.min(canvas.height,box.bottom-canvas.top)
  if(left<right&&top<bottom)return {left,top,right,bottom}
}

export function covered(blocks,x,y){
  return blocks.some(b=>x>=b.left&&x<b.right&&y>=b.top&&y<b.bottom)
}

// The existing renderer takes margins relative to the two edges of the sea.
// Corner controls outside the subject's band must not zoom out the camera.
export function seaFrame(width,height,margins){
  let left=0,right=width
  for(const box of margins){
    if(!box.fixed&&(box.bottom<=height*.4||box.top>=height*.6))continue
    if(box.side==='left')left=Math.max(left,box.right)
    if(box.side==='right')right=Math.min(right,box.left)
  }
  // Overlapping legacy panels can leave no central water on a narrow screen.
  if(right<=left)return {chart:0,sidebar:0,free:width,height}
  return {chart:left,sidebar:width-right,free:right-left,height}
}

export function observeScene(game,repaint){
  const sea=game.querySelector('#sea'),map=game.querySelector('#map')
  const panels=[...game.querySelectorAll([
    '#patrolTaskNow','#chartTools','#top .timer','#top .stations','#patrolDesk','#boatBar','#weaponDrawer','#helm','#helm .helmIdentity','#helm .control-line',
    '#crewCall','#crewCaption','#hint','#clearance','#stats','#wakeRun','#wakeResult','#depthAhead',
    '#listening','#chartReading','#battle','#map'
  ].join(','))]
  const review=document.getElementById('panel')
  panels.push(review)
  const hint=game.querySelector('#hint'),desk=game.querySelector('#patrolDesk')
  const task=game.querySelector('#patrolTaskNow'),timer=game.querySelector('#top .timer')
  const warning=game.querySelector('#clearance')
  let dirty=true,cached,frame,messageHeight
  function invalidate(){
    dirty=true
    if(!frame)frame=requestAnimationFrame(()=>{
      frame=0
      // Resize the observed desk outside the observer delivery cycle.
      if(messageHeight!==undefined){
        desk.style.setProperty('--message-height',messageHeight+'px')
        messageHeight=undefined
        dirty=true
      }
      if(!game.hidden&&!map.hidden)repaint()
    })
  }
  const resize=new ResizeObserver(entries=>{
    for(const entry of entries){
      // Only the warning consumes these measurements, so neither observed
      // corner resizes in response to the warning wrapping.
      if(entry.target===task||entry.target===timer){
        const width=entry.borderBoxSize?.[0]?.inlineSize??entry.target.getBoundingClientRect().width
        warning.style.setProperty(entry.target===task?'--task-width':'--timer-width',width+'px')
      }
      if(entry.target===hint){
        messageHeight=entry.borderBoxSize?.[0]?.blockSize??hint.getBoundingClientRect().height
      }
      if(entry.target===desk&&desk.contains(document.activeElement)){
        document.activeElement.scrollIntoView({block:'nearest',inline:'nearest'})
      }
    }
    invalidate()
  })
  for(const el of [sea,...panels])resize.observe(el,el===hint||el===task||el===timer?{box:'border-box'}:undefined)
  // Position can change without a change in size, e.g. a different desk page.
  const changes=new MutationObserver(invalidate)
  changes.observe(game,{attributeFilter:['class']})
  changes.observe(desk,{attributeFilter:['data-page']})
  document.fonts.addEventListener('loadingdone',invalidate)
  function resolution(){
    matchMedia('(resolution: '+devicePixelRatio+'dppx)').addEventListener('change',()=>{
      resolution()
      invalidate()
    },{once:true})
  }
  resolution()
  function read(){
    if(!dirty)return cached
    dirty=false
    const outside=game.classList.contains('exterior')
    const canvas=outside?sea:map
    const area=canvas.getBoundingClientRect()
    const blocks=[],margins=[]
    const patrol=game.classList.contains('patrolShell')
    for(const el of panels){
      if(el===canvas||el.hidden)continue
      if(el===review&&!(patrol&&!outside&&game.classList.contains('waypointPatrol')&&review.open&&review.dataset.screen==='reviewCourse'))continue
      const box=overlap(area,el.getBoundingClientRect())
      if(!box||getComputedStyle(el).visibility==='hidden')continue
      if(outside){
        if(el===map)margins.push({...box,side:'left',fixed:true})
        else if(['battle','patrolDesk','listening'].includes(el.id))margins.push({...box,side:'right',fixed:el.id==='battle'})
      }else if(patrol)blocks.push({...box,panel:el.id})
    }
    cached={blocks,sea:seaFrame(area.width,area.height,margins)}
    return cached
  }
  return {read,invalidate}
}
