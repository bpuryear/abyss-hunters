export function crossing(){
const names=['Sable','Bergen','Fjord','Puffin'],routes=['North','Outer']
const stories=[
 ['Back on schedule','Bergen caught up. The group clears North and takes the Outer crossing.',12,21],
 ['Group holding','Fjord and Puffin wait for Bergen near the junction. Both routes lose time.',19,16],
 ['Group split','Fjord proceeds alone. Puffin stays with Bergen in North. Outer is clear.',22,11]
]
function start(caseId,signal=-1){return {caseId,signal,reading:1,follow:-1,back:-1,route:-1,draft:-1,stage:0,delay:0}}
function scenario(id){
 const clue=(id+1+Math.floor(Math.random()*2))%3
 return start(id,clue)
}
function eta(s,i){return stories[s.caseId][2+i]+s.delay}
function move(s,act){
 const t={...s},n=Number(act.slice(1))
 if(/^i[0-3]$/.test(act))t.reading=n
 else if(act==='follow'&&s.follow!==s.reading){t.back=s.follow;t.follow=s.reading}
 else if(act==='back'){t.follow=s.back;t.back=-1}
 else if(act==='wide'){t.follow=-1;t.back=-1}
 else if(act==='retry'&&s.stage===3)return start(s.caseId,s.signal)
 else if(act==='next'&&s.stage===3)return scenario(Math.floor(Math.random()*3))
 else if(act==='cancel')t.draft=-1
 else if(s.stage<3){
   if(s.stage!==1&&/^r[01]$/.test(act)&&n!==s.route)t.draft=n
   if(act==='wait'&&s.stage===0&&s.draft<0){t.stage=2;t.delay=3}
   if(act==='report'&&s.stage===1&&s.draft<0)t.stage=2
   if(act==='confirm'&&s.draft>=0){
     if(s.stage===2&&s.route>=0)t.delay=7
     t.route=s.draft;t.draft=-1;t.stage=s.stage===2?3:1
   }
   if(act==='finish'&&s.stage===2&&s.draft<0&&s.route>=0)t.stage=3
 }
 return t
}
const clock=m=>'00:'+String(m).padStart(2,'0')
function view(s){
 const known=s.stage>=2,done=s.stage===3,f=stories[s.caseId],chosen=s.route>=0
 const cost=s.stage===2&&chosen?7:s.delay
 const times=routes.map((_,i)=>{
  if(known)return clock(f[2+i]+(i===s.route?s.delay:cost))
  const range=stories.filter((_,j)=>j!==s.signal).map(item=>item[i+2])
  return Math.min(...range)+'–'+Math.max(...range)+' min'
 })
 const time=done?eta(s,s.route):known?3:0
 const forecast=['Bergen cannot catch up. The group may wait or split.','Fjord will keep moving, with or without Bergen.','The ships will stay together. Bergen may still catch up.'][s.signal]||'Bergen has fallen behind.'
 const note=known?f[0]+'. '+f[1]:forecast+' Update due at 00:03. Waiting costs 3 min. Changing passage later costs 7 min.'
 const delay=s.delay===3?'Waited 3 min':s.delay===7?'Changed route · 7 min cost':'Departed immediately'
 const status=done?(time===18?'On time · no margin':time<18?'On time · '+(18-time)+' min spare':'Late by '+(time-18)+' min'):known?'Convoy update · 00:03':s.stage===1?'Order acknowledged':'Unconfirmed delay'
 const advice=s.draft>=0?'Preview · '+routes[s.draft]+' · '+times[s.draft]+(s.stage===2&&chosen?' including 7 min to change route':'') :
 done?delay+'. Immediate departure would have reached North at '+clock(f[2])+' or Outer at '+clock(f[3])+'.':
 s.stage===1?'Under way. Advance to the next report.':known?(chosen?'Keep the order or preview a change. Switching costs 7 min.':'Choose a passage. Both times include the wait.'):'Preview a passage before issuing an order.'
 const pos=[[134,185],[305,153],[398,95],[263,92]]
 if(known){
   pos[0]=done?[542,182]:chosen?[208,s.route?243:108]:pos[0]
   if(s.caseId===0){pos[1]=[394,222];pos[2]=[479,274];pos[3]=[315,271]}
   if(s.caseId===2){pos[2]=[491,83];pos[1]=[332,130];pos[3]=[257,75]}
 }
 const detail=[done?'At passage exit':chosen?'Ordered via '+routes[s.route]:'Awaiting orders',
 known?['Regained pace','Delayed at junction','Holding in North'][s.caseId]:'Behind schedule',
 known?['Leading the group','Waiting for Bergen','Continuing alone'][s.caseId]:'Group lead',
 known?['Following Bergen','Waiting at junction','Staying with Bergen'][s.caseId]:'Travelling with Bergen']
 return {time,known,done,chosen,note,status,advice,pos,detail,times,order:chosen?routes[s.route]:'Hold',read:names[s.reading],camera:names[s.follow]||'Overview'}
}
return {start,scenario,move,view,names,routes,clock}
}

export function mount(root,first){
const g=crossing(),get=id=>root.querySelector('#ac-'+id),button=a=>root.querySelector('button[data-action="'+a+'"]')
let s=g.scenario(first)
function plot(v){
 // Keep the entire exit and the followed ship inside the plot.
 const [x,y]=v.pos[s.follow]||[330,164]
 const c=s.follow<0?[330,164]:[Math.max(346,x),Math.min(240,Math.max(120,y))]
 const zoom=s.follow<0?1:1.26
 const tracks=['M134 185 Q208 38 326 52 T542 182','M134 185 Q240 300 347 292 T542 182']
 const grid='<defs><pattern id="ac-grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="#2b484c" stroke-width="1"/></pattern></defs><rect x="-500" y="-500" width="1700" height="1400" fill="url(#ac-grid)"/>'
 let field=''
 for(let i=0;i<13;i++){
  field+='<path d="M-300 '+(210+i*13)+' Q90 '+(142+i*7)+' 145 '+(301+i*7)+' T600 '+(436+i*8)+'" fill="none" stroke="#204346"/>'
  field+='<path d="M300 '+(-232+i*10)+' Q589 '+(-122+i*7)+' 577 '+(20+i*9)+' T910 '+(158+i*4)+'" fill="none" stroke="#214449"/>'
 }
 const svg=get('svg')
 const textSize=Math.max(14,Math.min(24,Math.round(7900/(Math.min(svg.clientWidth,svg.clientHeight*2)||600))))
 const label=(x,y,str,color,size)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" font-family="monospace" font-size="'+(size||textSize)+'" fill="'+color+'" stroke="#102c32" stroke-width="4" paint-order="stroke">'+str+'</text>'
 const ships=v.pos.map(([x,y],i)=>{
 const selected=i===s.reading,col=i===0?'#92ecd0':selected?'#ffd289':'#e6ede3'
 return '<g data-action="i'+i+'" transform="translate('+x+','+y+')"><rect x="-41" y="-19" width="82" height="59" fill="transparent"/>'+
 (selected?'<circle r="16" fill="none" stroke="#ffd289" stroke-width="1.7"/>':'')+
 (s.follow===i?'<circle r="21" fill="none" stroke="#c8f3e8" stroke-dasharray="3 4"/>':'')+
 '<path d="M-10 -4 L6 -4 L13 0 L6 4 L-10 4Z" fill="'+col+'" transform="rotate('+(i===0?-18:18)+')"/>'+
 label(0,i===0&&v.done?45:35,g.names[i],col,Math.max(12,textSize/zoom))+'</g>'
 }).join('')
 const lines=tracks.map((d,i)=>'<path d="'+d+'" fill="none" stroke="'+(i===s.draft?'#ffd289':i===s.route?'#8be3c4':'#729698')+'" stroke-width="'+(i===s.draft||i===s.route?3:1.6)+'" stroke-dasharray="'+(i===s.route?'none':'7 6')+'"/>').join('')
 svg.innerHTML=grid+'<g transform="translate(330,164) scale('+zoom+') translate('+(-c[0])+','+(-c[1])+')">'+field+lines+
 label(317,31,'NORTH','#a8c8cb')+label(183,313,'OUTER','#a8c8cb')+
 '<circle cx="542" cy="182" r="25" stroke="#efc487" stroke-width="1.5" fill="none"/>'+label(565,143,'EXIT','#ffcd80')+ships+'</g>'
}
function render(){
 const v=g.view(s)
 get('time').textContent=g.clock(v.time)+' / 00:18 · '+(v.done?'End':'Paused')
 get('order').textContent=v.order
 get('view').textContent=v.camera
 get('info').innerHTML='<small>INSPECTING · '+v.read+'</small><br>'+v.detail[s.reading]
 get('status').textContent=v.status
 get('report').textContent=v.note
 get('advice').textContent=v.advice
 const show=(id,on)=>button(id).hidden=!on
 g.names.forEach((_,i)=>button('i'+i).setAttribute('aria-pressed',String(s.reading===i)))
 button('follow').textContent=s.follow===s.reading?'Following '+v.read:'Follow '+v.read
 button('follow').disabled=s.reading===s.follow
 show('back',s.back>=0)
 show('wide',s.follow>=0)
 for(let i=0;i<2;i++){
   const b=button('r'+i)
   b.hidden=s.stage===1||v.done
   b.textContent=g.routes[i]+' · '+v.times[i]
   b.disabled=s.route===i
   b.setAttribute('aria-pressed',String(s.draft===i))
 }
 const pending=s.draft>=0
 show('wait',!pending&&s.stage===0)
 show('report',s.stage===1)
 show('finish',!pending&&v.chosen&&s.stage===2)
 show('cancel',pending)
 show('confirm',pending)
 button('confirm').textContent=pending?'Confirm '+g.routes[s.draft]:'Confirm'
 show('retry',v.done)
 show('next',v.done)
 plot(v)
}
function run(a){
 const old=root.ownerDocument.activeElement
 s=g.move(s,a)
 render()
 if(old&&(old.hidden||old.disabled)){
   const next=['confirm','report','finish','retry','r0','r1','wide','i'+s.reading].map(button).find(b=>!b.hidden&&!b.disabled)
   if(next)next.focus({preventScroll:true})
 }
}
root.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(b&&!b.disabled&&!b.hidden)run(b.dataset.action)})
root.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&s.draft>=0){e.preventDefault();run('cancel')}
 if(e.repeat&&e.key==='Enter')e.preventDefault()
})
render()
if(typeof ResizeObserver==='undefined')return
const observer=new ResizeObserver(()=>plot(g.view(s)))
observer.observe(get('svg'))
return ()=>observer.disconnect()
}

export const crossingMarkup=`<section id="abyss-cross" aria-label="The Late Crossing. Standalone interface trial">

<header><div><h3>The Late Crossing</h3><small>ABYSS  /  PASSAGE TRIAL</small></div><time id="ac-time"></time><button id="exitCrossing">Back to plan</button></header>
<div class="rail"><span>Exit by <b>00:18</b></span><span>Command <b>Sable</b></span><span>Order <b id="ac-order"></b></span><span>View <b id="ac-view"></b></span></div>
<div class="plot"><svg id="ac-svg" viewBox="0 0 660 328" role="img" aria-label="Fictional passage diagram. North and Outer meet the same exit. Inspect ships using the four buttons below."></svg></div>
<div class="picks" aria-label="Inspect vessel"><button data-action="i0">Sable</button><button data-action="i1">Bergen</button><button data-action="i2">Fjord</button><button data-action="i3">Puffin</button></div>
<div class="row"><div class="info" id="ac-info" aria-live="polite"></div><button data-action="follow">Follow</button><button data-action="back">Previous view</button><button data-action="wide">Overview</button></div>
<div class="log" aria-live="polite"><strong id="ac-status"></strong><p id="ac-report"></p></div>
<div class="cmd">
<div class="row"><button data-action="r0"></button><button data-action="r1"></button><button data-action="wait">Wait 3 min</button></div>
<footer><span id="ac-advice" aria-live="polite"></span><button data-action="cancel">Cancel</button><button class="go" data-action="confirm"></button><button class="go" data-action="report">Next report</button><button class="go" data-action="finish">Keep order</button><button data-action="retry">Retry case</button><button class="go" data-action="next">New case</button></footer>
</div>
<small class="note">Orders advance time. Reports can leave two outcomes possible. Positions are illustrative. No saves.</small></section>`

export function openCrossing(){
  const dialog=document.createElement('dialog')
  dialog.id='crossTrial'
  dialog.setAttribute('aria-label','The Late Crossing')
  dialog.innerHTML=crossingMarkup
  document.body.append(dialog)
  dialog.showModal()
  const disconnect=mount(dialog.querySelector('#abyss-cross'),Math.floor(Math.random()*3))
  dialog.querySelector('#exitCrossing').onclick=()=>dialog.close()
  dialog.onclose=()=>{
    disconnect?.()
    dialog.remove()
  }
}
