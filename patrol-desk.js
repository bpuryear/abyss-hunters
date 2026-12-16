// Lend the active station its live controls. The home markers preserve
// keyboard order when leaving a patrol for a different game mode.
export function mountDesk(game,$,act){
  const desk=$('patrolDesk'),body=$('deskBody'),stations=$('stationsToggle'),task=$('patrolTaskNow')
  const homes=new Map()
  let opener
  const groups={
    Stations:['@Orders','@Contacts','@Tools','@Camera','@Systems','damage','supportDeck','listen','combat','loadout','brief','menu'],
    Orders:['#orderDetails','changeLane','brief'],
    Systems:['#hull','#bilge','pump','repair','.thermal','#helmColumn','#helmCurrent','#groundTrack','#weather'],
    Contacts:['#surveyStations','#unitList','#cameras','#groupWatch','#shipReading','convoyReport','fire'],
    Tools:['coast','local','pair','hulls','in','out','center','measure','clearMeasure','#toggleAhead','convoyReport'],
    Camera:['#cameras','resetView','common','inset','wide','pinCamera','holdView','lockFrame','shipLabels','backFrame','cuts','photo'],
    Time:['.rates','nextEvent']
  }
  function close(focus=true){
    if(desk.hidden)return
    for(const [node,marker] of homes)marker.replaceWith(node)
    homes.clear()
    body.replaceChildren()
    desk.hidden=true
    opener.setAttribute('aria-expanded','false')
    if(focus)opener.focus({preventScroll:true})
  }
  function open(name,button){
    if(!desk.hidden&&opener===button&&desk.dataset.page===name)return close()
    close(false)
    opener=button
    desk.dataset.page=name
    $('deskTitle').textContent=name
    opener.setAttribute('aria-expanded','true')
    const outside=game.classList.contains('exterior')
    for(const key of groups[name]){
      if(key.startsWith('@')){
        if(key==='@Camera'&&!outside)continue
        const row=document.createElement('button')
        row.textContent=key==='@Tools'?'Chart tools':key.slice(1)
        row.onclick=()=>open(key.slice(1),button)
        body.append(row)
        continue
      }
      if(outside&&['coast','local','pair','hulls','in','out','center','measure','clearMeasure'].includes(key))continue
      const node=key.startsWith('#')||key.startsWith('.')?game.querySelector(key):game.querySelector('[data-act='+key+']')
      const marker=document.createComment(key)
      homes.set(node,marker)
      node.replaceWith(marker)
      body.append(node)
    }
    desk.hidden=false
    desk.scrollTop=0
    $('deskClose').focus({preventScroll:true})
  }
  task.onclick=()=>open('Orders',task)
  stations.onclick=()=>open('Stations',stations)
  $('deskClose').onclick=()=>close()
  game.addEventListener('click',e=>{
    if(!game.classList.contains('patrolShell'))return
    const button=e.target.closest('button')
    if(button===act('rate')){
      e.stopPropagation()
      open('Time',button)
    }else if(button?.matches('[data-rate],[data-act=nextEvent],[data-act=measure],[data-act=clearMeasure],#toggleAhead')){
      close()
    }else if(!desk.hidden&&!e.composedPath().includes(desk)&&button!==stations&&button!==task)close(false)
  })
  return {close}
}
