// Lend the active station its live controls. The home markers preserve
// keyboard order when leaving a patrol for a different game mode.
export function mountDesk(game,$,act,onOrders,onCombatClose,onListenClose){
  const desk=$('patrolDesk'),body=$('deskBody'),stations=$('stationsToggle'),task=$('patrolTaskNow')
  const homes=new Map()
  let opener,filter,listenParent
  const shortcuts=new Map()
  const groups={
    Stations:['@Orders','@Contacts','@Tools','@Camera','@Systems','damage','supportDeck','listen','combat','loadout','brief','menu'],
    Combat:['#combatDesk'],
    Orders:['#orderDetails','changeLane','brief'],
    Systems:['#hull','#bilge','pump','repair','.thermal','#helmColumn','#helmCurrent','#groundTrack','#weather'],
    Names:['#unitList'],
    Contacts:['#surveyStations','#unitList','#cameras','#groupWatch','#shipReading','convoyReport','#tubePanel','fire'],
    Tools:['coast','local','pair','hulls','in','out','center','measure','clearMeasure','#toggleAhead','convoyReport'],
    Camera:['#cameras','resetView','common','inset','wide','pinCamera','holdView','lockFrame','shipLabels','backFrame','cuts','photo'],
    Time:['.rates','nextEvent']
  }
  // These stations use the same live controls and opener in both views.
  function followsView(){
    return !desk.hidden&&(desk.dataset.page==='Orders'||desk.dataset.page==='Systems')
  }
  // Keep the previous page mounted so Back restores its live controls,
  // chart filter and scroll position even if a report expires meanwhile.
  function listen(){
    if(desk.hidden){
      opener=stations
      opener.setAttribute('aria-expanded','true')
    }else{
      listenParent={page:desk.dataset.page,title:$('deskTitle').textContent,
        focus:document.activeElement,scroll:body.scrollTop}
    }
    body.hidden=true
    desk.dataset.page='Listen'
    $('deskTitle').textContent='Listen'
    $('deskClose').textContent=listenParent?'Back':'Close'
    desk.append($('listening'))
    desk.hidden=false
    desk.scrollTop=0
  }
  function endListen(){
    const parent=listenParent
    listenParent=null
    onListenClose()
    $('stage').append($('listening'))
    $('deskClose').textContent='Close'
    body.hidden=false
    if(parent){
      desk.dataset.page=parent.page
      $('deskTitle').textContent=parent.title
      body.scrollTop=parent.scroll
    }
    return parent
  }
  function back(){
    if(desk.dataset.page==='Listen'&&listenParent){
      const {focus}=endListen()
      const target=desk.contains(focus)&&focus.getClientRects().length&&!focus.disabled?focus:$('deskClose')
      target.focus({preventScroll:true})
    }else close()
  }
  function close(focus=true){
    if(desk.hidden)return
    if(desk.dataset.page==='Listen')endListen()
    if(filter){
      filter=null
      for(const row of $('unitList').children)row.hidden=false
    }
    for(const [node,marker] of homes)marker.replaceWith(node)
    homes.clear()
    shortcuts.clear()
    body.replaceChildren()
    desk.hidden=true
    if(opener!==$('map'))opener.setAttribute('aria-expanded','false')
    if(focus)opener.focus({preventScroll:true})
    if(desk.dataset.page==='Combat')onCombatClose()
  }
  function open(name,button){
    if(!desk.hidden&&opener===button&&desk.dataset.page===name)return close()
    close(false)
    opener=button
    desk.dataset.page=name
    if(name==='Orders')onOrders?.()
    $('deskTitle').textContent=name==='Combat'?'Combat watch':name
    if(opener!==$('map'))opener.setAttribute('aria-expanded','true')
    const outside=game.classList.contains('exterior')
    let controls=groups[name]
    if(!$('boatCommand').hidden){
      if(name==='Contacts')controls=['#surveyStations','#unitList','updateContact','#groupWatch','#shipReading','convoyReport']
      if(name==='Camera'&&!outside)controls=['#cameras']
    }
    if(name==='Orders'&&game.classList.contains('sealedHelm'))controls=['watchEvent','changeLane','#orderDetails','brief']
    if(game.classList.contains('waypointPatrol')){
      if(name==='Orders')controls=['brief','changeLane','guide','#orderDetails']
      if(name==='Tools'&&!outside)controls=['waypoint','direct',...controls]
    }
    for(const key of controls){
      if(key.startsWith('@')){
        if(key==='@Camera'&&!outside&&$('boatCommand').hidden)continue
        const row=document.createElement('button')
        // Reserve Camera's place on the chart so later actions stay aligned.
        if(key==='@Tools'&&!outside&&$('boatCommand').hidden)row.className='wide'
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
    body.scrollTop=0
    $('deskClose').focus({preventScroll:true})
  }
  function filterNames(){
    // A report may expire while a player is navigating the group shortcuts.
    if(shortcuts.size){
      const live=new Set([...body.querySelectorAll('[data-unit],[data-report]')].map(b=>b.dataset.unit??b.dataset.report))
      for(const [row,ids] of shortcuts){
        if(ids.every(id=>live.has(id)))continue
        if(document.activeElement===row)$('deskClose').focus()
        row.remove()
        shortcuts.delete(row)
      }
    }
    if(!filter)return
    let remaining=filter.reports
    for(const row of $('unitList').children){
      const hidden=!filter.ids.includes(row.dataset.unit)
      if(!hidden)remaining++
      if(row.hidden!==hidden)row.hidden=hidden
    }
    if(filter.remaining!==remaining){
      filter.remaining=remaining
      const title=remaining===filter.ids.length?remaining+' names from chart':
        remaining===0?'No names left':remaining===1?'1 name left':remaining+' names left'
      if(listenParent)listenParent.title=title
      else $('deskTitle').textContent=title
    }
  }
  function names(members,ids,clusters=[]){
    if(!desk.hidden)return
    open('Names',$('map'))
    if(ids)filter={ids,reports:0}
    else $('deskTitle').textContent='Chart names'
    for(const member of members){
      if(ids&&!ids.includes(member.id))continue
      if(filter)filter.reports++
      const row=document.createElement('button')
      row.dataset.report=member.id
      row.textContent=member.name+' · Report'
      body.append(row)
    }
    for(const cluster of clusters){
      const row=document.createElement('button')
      row.textContent=cluster.ids.length+' names · '+cluster.names.join(', ')
      row.onclick=e=>{
        e.stopPropagation()
        close(false)
        names(members,cluster.ids)
      }
      shortcuts.set(row,cluster.ids)
      body.insertBefore(row,$('unitList'))
    }
    filterNames()
    const current=body.querySelector('[data-unit][aria-pressed=true]:not([hidden])')??body.querySelector('button:not([hidden])')
    if(current)current.focus()
    else body.append('No contacts reported')
  }
  desk.addEventListener('keydown',e=>{
    if(desk.dataset.page!=='Names'||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
    const step=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0
    if(!step)return
    const rows=[...body.querySelectorAll('button:not([hidden])')]
    if(!rows.length)return
    e.preventDefault()
    const i=rows.indexOf(e.target)
    rows[i<0?(step>0?0:rows.length-1):(i+step+rows.length)%rows.length].focus()
  })
  $('contactToggle').onclick=()=>open('Contacts',$('contactToggle'))
  $('ownSystems').onclick=()=>open('Systems',$('ownSystems'))
  task.onclick=()=>open('Orders',task)
  stations.onclick=()=>open('Stations',stations)
  $('deskClose').onclick=back
  // Dismissing the chooser on open water must not also preview a heading.
  $('map').addEventListener('pointerdown',e=>{
    if(desk.hidden||desk.dataset.page!=='Names'||e.button!==0)return
    e.preventDefault()
    e.stopImmediatePropagation()
    close()
  },true)
  game.addEventListener('click',e=>{
    if(!game.classList.contains('patrolShell'))return
    const button=e.target.closest('button')
    if(e.target.closest('#boatCommand')||button===$('contactToggle'))return
    if(e.target.closest('#helm')&&(desk.dataset.page==='Combat'||
      !$('boatCommand').hidden&&desk.dataset.page==='Contacts'))return
    if(button?.matches('[data-act=chart],[data-act=external]')&&followsView())return
    // A group opens on pointer release. Ignore its following canvas click.
    if(filter&&e.target===$('map'))return
    if(!desk.hidden&&desk.dataset.page==='Names'&&body.contains(button)){
      close()
    }else if(button===act('rate')){
      e.stopPropagation()
      open('Time',button)
    }else if(button===$('toggleAhead')){
      // Opening transfers focus to the forecast. Closing returns to Stations.
      close($('depthAhead').hidden)
    }else if(button?.matches('[data-act=waypoint],[data-act=direct],[data-act=guide],[data-rate],[data-act=nextEvent],[data-act=measure],[data-act=clearMeasure]')){
      close()
    }else if(!desk.hidden&&!e.composedPath().includes(desk)&&button!==stations&&button!==task){
      close(desk.dataset.page==='Combat'&&document.activeElement===document.body)
    }
  })
  return {close,back,listen,names,filterNames,followsView,
    combat:()=>open('Combat',stations),
    inCombat:()=>!desk.hidden&&desk.dataset.page==='Combat'}
}
