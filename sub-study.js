export function study(){
 const el=id=>document.getElementById(id),game=el('game')
 function button(host,id,text,fn){
  const b=document.createElement('button')
  if(id)b.id=id
  b.textContent=text;b.onclick=fn;host.append(b);return b
 }
 const act=name=>game.querySelector('[data-act="'+name+'"]')
 let detail=false,editor=null
 const task=button(el('top'),'studyTask','',()=>act('brief').click())
 act('menu').after(task)
 const bar=document.createElement('div');bar.id='helmStudy';game.append(bar)
 button(bar,'','Chart  V',()=>act('chart').click())
 button(bar,'','Watch  K',()=>act('watchHistory').click())
 const tools=button(game,'studyTools','Instruments',()=>{detail=!detail;update()})
 function close(){
  if(!editor)return
  const {row,button}=editor;editor=null
  row.classList.remove('editDial');button.setAttribute('aria-expanded','false')
  if(row.contains(document.activeElement))button.focus({preventScroll:true})
 }
 function wire(){
  for(const row of el('helm').querySelectorAll('.instrument')){
   if(row.querySelector('.readDial'))continue
   const input=row.querySelector('input')
   const b=button(row,'',row.querySelector('label').textContent,()=>{
    const same=row===editor?.row;close();if(same)return
    editor={row,button:b};row.classList.add('editDial')
    b.setAttribute('aria-expanded','true');input.focus({preventScroll:true})
   })
   b.className='readDial';b.setAttribute('aria-expanded','false')
   b.setAttribute('aria-controls',input.id+'Controls');b.setAttribute('aria-describedby',input.id+'Val')
   row.prepend(b)
  }
 }
 document.addEventListener('keydown',e=>{
  if(editor&&e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();close()}
 },true)
 document.addEventListener('pointerdown',e=>{if(editor&&!editor.row.contains(e.target))close()},true)
 document.addEventListener('focusin',e=>{if(editor&&!editor.row.contains(e.target))close()})
 function update(){
  const available=game.classList.contains('bridge')&&el('depthAhead').hidden
  if(!available)detail=false
  const clean=available&&!detail&&!game.classList.contains('bridgeRepair')&&
   el('helmDrift').hidden&&!el('helm').querySelector('.limited,.thermal.alert')&&
   !game.querySelector('[data-act=holdView][aria-pressed=true],[data-act=pinCamera][aria-pressed=true]')&&
   !el('hint').classList.contains('alarm')&&!el('watchLine').querySelector('.booked')&&
   !el('helmMode').textContent.includes('Auto')&&el('conditions').hidden
  game.classList.toggle('cleanSea',!!clean)
  if(!clean)close()
  tools.hidden=!clean&&!detail
  if(!available)return
  if(!el('helm').querySelector('.readDial'))wire()
  const title=detail?'Close instruments':'Instruments'
  if(tools.textContent!==title)tools.textContent=title
  if(!clean)return
  const text=el('liveLeg').querySelector('p').textContent.replace(/^Now · /,'')||el('patrolTask').textContent||'Free patrol'
  if(task.textContent!==text)task.textContent=text
  el('hint').classList.toggle('simplePause',/^PAUSED · (Space to resume|Battle restored)$/i.test(el('hintText').textContent))
 }
 return update
}
