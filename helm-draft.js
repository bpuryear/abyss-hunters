// Static graduations stay mounted. Only the markers and readings move.
function rose(){
  let ticks=''
  for(let angle=0;angle<360;angle+=5){
    const major=angle%30===0
    ticks+=`<path transform="rotate(${angle} 92 92)" d="M92 10v${major?10:angle%10?3:6}"
      stroke="${major?'#efe6d3':'#90a7a7'}" stroke-width="${major?1.6:1}"/>`
    if(major){
      const radians=angle*Math.PI/180
      ticks+=`<text x="${92+61*Math.sin(radians)}" y="${92-61*Math.cos(radians)}" dy=".35em"
        font-size="${angle%90?11:15}" fill="${!angle?'#ffb281':angle%90?'#b9cacd':'#faf7eb'}">${'NESW'[angle/90]||angle}</text>`
    }
  }
  return `<circle cx="92" cy="92" r="86" fill="#10232c" stroke="#53696d"/>
    <circle cx="92" cy="92" r="48" fill="#08171f" stroke="#35484d"/>${ticks}
    <circle class="draftTravel" cx="92" cy="92" r="86" pathLength="360" fill="none" stroke="currentColor" stroke-width="3"/>
    <path class="draftMark" d="M85 2H99L92 17Z" stroke="#08171f"/>
    <circle class="draftNow" cx="92" cy="6" r="4" stroke="#08171f" fill="#c7ffdd"/>`
}

const level=(depth,max)=>12+160*depth/max

function depthScale(max){
  let ticks=''
  for(let m=0;m<=max;m+=5){
    const y=level(m,max)
    if(m%20===0)ticks+=`<path stroke="#9bbac445" d="M12 ${y}H116"/>
      <text x="143" y="${y}" dy=".35em" font-size="11" fill="#cfdbdc">${m}</text>`
    ticks+=`<path d="M116 ${y}h${m%20?m%10?4:7:10}" stroke="#a4bec4"/>`
  }
  return `<defs><linearGradient id="draftWater" x2="0" y2="1">
      <stop stop-color="#214a59"/><stop offset="1" stop-color="#0a1d28"/></linearGradient></defs>
    <rect x="12" y="12" width="104" height="160" fill="url(#draftWater)"/>${ticks}
    <path d="M12 12H116V172" fill="none" stroke="#9fc6d7"/>
    <rect class="draftTravel" x="12" width="104" opacity=".15"/>
    <g class="draftMark"><path d="M12 0H116" stroke="currentColor" stroke-width="2"/>
      <path d="M4 -6L14 0 4 6Z"/><circle cx="116" r="5" stroke="#08171f"/></g>
    <g class="draftNow" fill="#c7ffdd"><path d="M20 0H116" stroke="#c7ffdd" stroke-dasharray="3 3"/>
      <path d="M30 0l-2-5 5 2 1 2 25-1 1-4h7l2 4h14q8 0 9 3-3 3-10 3H51L34 2l-5 3Z" stroke="#09222a" stroke-width=".6"/></g>`
}

export function mountDraft({key,max,line,input,commit,cancel}){
  const deep=key==='depth',large=deep?10:15,unit=deep?' m':'°'
  const format=n=>(deep?String(n):String(n).padStart(3,'0'))+unit
  const panel=document.createElement('div')
  panel.className='helm-draft'
  panel.hidden=true
  panel.innerHTML=`
    <div class="draftHead">${deep?'Depth':'Heading'} order
      <button type="button" data-cancel aria-label="Cancel ${key} order">×</button>
    </div>
    <div class="draftScale" role="slider" tabindex="0" aria-label="Order ${key}"
      aria-orientation="${deep?'vertical':'horizontal'}" aria-valuemin="0" aria-valuemax="${max}">
      <svg viewBox="0 0 ${deep?280:184} 184" aria-hidden="true" fill="currentColor" text-anchor="middle">
        ${deep?depthScale(max):rose()}
        <g transform="translate(${deep?217:92} 0)">
          <text y="76" font-size="12" fill="#c7ffdd"></text>
          <text y="103" font-size="25"></text>
          <text y="121" font-size="12"></text>
        </g>
      </svg>
    </div>
    <div class="draftSteps">${[-large,-1,1,large].map(step=>
      `<button type="button" data-shift="${step}">${step<0?'−':'+'}${Math.abs(step)}${unit}</button>`).join('')}</div>
    <button type="button" data-commit>Set ${key} <span aria-live="polite"></span></button>`
  line.append(panel)
  const find=q=>panel.querySelector(q)
  const scale=find('.draftScale'),svg=find('svg'),submit=find('[data-commit]')
  scale.id=key+'Draft'
  const now=find('.draftNow'),mark=find('.draftMark'),travel=find('.draftTravel')
  const [current,proposal,change]=svg.lastElementChild.children
  let value,actual,ordered,pointer

  function set(n){
    n=Math.round(n)
    value=deep?Math.max(0,Math.min(max,n)):(n%360+360)%360
    const delta=deep?value-actual:(value-actual+539)%360-179
    const direction=!delta?'Steady':deep?(delta>0?'Dive ':'Rise ')+Math.abs(delta)+unit:
      Math.abs(delta)+unit+(delta>0?' stbd':' port')
    current.textContent='Now '+format(actual)
    proposal.textContent=submit.firstElementChild.textContent=format(value)
    change.textContent=direction
    scale.setAttribute('aria-valuenow',value)
    scale.setAttribute('aria-valuetext',[format(value),current.textContent,direction].join(', '))
    if(deep){
      const y=level(actual,max),draft=level(value,max)
      travel.setAttribute('y',Math.min(y,draft))
      travel.setAttribute('height',Math.abs(y-draft))
      now.setAttribute('transform',`translate(0 ${y})`)
      mark.setAttribute('transform',`translate(0 ${draft})`)
    }else{
      travel.setAttribute('transform',`rotate(${(delta<0?value:actual)-90} 92 92)`)
      travel.setAttribute('stroke-dasharray',Math.abs(delta)+' 360')
      now.setAttribute('transform',`rotate(${actual} 92 92)`)
      mark.setAttribute('transform',`rotate(${value} 92 92)`)
    }
  }

  function drag(e){
    const r=svg.getBoundingClientRect()
    const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
    if(deep)set(max*(.5+y*184/r.height/160))
    else if(Math.hypot(x,y)>r.width*.26)set(Math.atan2(x,-y)*180/Math.PI)
  }
  function release(){
    if(pointer!==undefined&&scale.hasPointerCapture(pointer))scale.releasePointerCapture(pointer)
    pointer=undefined
  }
  // Keep focus inside the editor when grabbing a marker or tapping its margins.
  panel.onpointerdown=e=>{
    const button=e.target.closest('button')
    if(button)button.focus({preventScroll:true})
    else e.preventDefault()
  }
  scale.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||pointer!==undefined)return
    scale.focus({preventScroll:true})
    const r=svg.getBoundingClientRect()
    if(deep&&e.clientX>r.left+r.width*.57)return
    pointer=e.pointerId
    scale.setPointerCapture(pointer)
    drag(e)
  }
  scale.onpointermove=e=>{if(e.pointerId===pointer)drag(e)}
  scale.onpointerup=scale.onpointercancel=scale.onlostpointercapture=e=>{
    if(e.pointerId===pointer)release()
  }
  function send(){
    if(!panel.hidden&&!input.disabled&&pointer===undefined)commit(value)
  }
  panel.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
    if(e.key==='Escape'){
      e.preventDefault()
      e.stopPropagation()
      return cancel()
    }
    if(e.target!==scale){
      if(e.repeat&&e.key==='Enter')e.preventDefault()
      return
    }
    if(e.key==='Home'||e.key==='End'){
      e.preventDefault()
      e.stopPropagation()
      return set(e.key==='Home'?0:max)
    }
    const shift={ArrowLeft:-1,ArrowRight:1,ArrowUp:deep?-1:1,ArrowDown:deep?1:-1}[e.key]
    if(!shift&&e.key!=='Enter')return
    e.preventDefault()
    e.stopPropagation()
    if(shift)set(value+shift*(e.shiftKey?10:1))
    else if(!e.repeat)send()
  }
  for(const button of panel.querySelectorAll('[data-shift]'))button.onclick=()=>set(value+Number(button.dataset.shift))
  find('[data-cancel]').onclick=cancel
  submit.onclick=send
  return {
    open(n=ordered){
      panel.hidden=false
      set(n)
      scale.focus({preventScroll:true})
    },
    update(reading,order){
      ordered=order
      if(reading===actual)return
      actual=reading
      if(!panel.hidden)set(value)
    },
    close(){
      release()
      panel.hidden=true
    }
  }
}
