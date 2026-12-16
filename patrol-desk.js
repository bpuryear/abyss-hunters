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
    Names:['#unitList'],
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
    if(opener!==$('map'))opener.setAttribute('aria-expanded','false')
    if(focus)opener.focus({preventScroll:true})
  }
  function open(name,button){
    if(!desk.hidden&&opener===button&&desk.dataset.page===name)return close()
    close(false)
    opener=button
    desk.dataset.page=name
    $('deskTitle').textContent=name
    if(opener!==$('map'))opener.setAttribute('aria-expanded','true')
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
  function names(members){
    if(!desk.hidden)return
    open('Names',$('map'))
    $('deskTitle').textContent='Chart names'
    for(const member of members){
      const row=document.createElement('button')
      row.dataset.report=member.id
      row.textContent=member.name+' · Report'
      body.append(row)
    }
    const current=body.querySelector('[data-unit][aria-pressed=true]')??body.querySelector('button')
    if(current)current.focus()
    else body.append('No contacts reported')
  }
  desk.addEventListener('keydown',e=>{
    if(desk.dataset.page!=='Names'||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
    const step=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0
    if(!step)return
    const rows=[...body.querySelectorAll('button')]
    if(!rows.length)return
    e.preventDefault()
    const i=rows.indexOf(e.target)
    rows[i<0?(step>0?0:rows.length-1):(i+step+rows.length)%rows.length].focus()
  })
  task.onclick=()=>open('Orders',task)
  stations.onclick=()=>open('Stations',stations)
  $('deskClose').onclick=()=>close()
  game.addEventListener('click',e=>{
    if(!game.classList.contains('patrolShell'))return
    const button=e.target.closest('button')
    if(!desk.hidden&&desk.dataset.page==='Names'&&body.contains(button)){
      close()
    }else if(button===act('rate')){
      e.stopPropagation()
      open('Time',button)
    }else if(button?.matches('[data-rate],[data-act=nextEvent],[data-act=measure],[data-act=clearMeasure],#toggleAhead')){
      close()
    }else if(!desk.hidden&&!e.composedPath().includes(desk)&&button!==stations&&button!==task)close(false)
  })
  return {close,names}
}
