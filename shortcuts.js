// Keep station commands, chart navigation and retired layout keys out of
// the pool. Space remains available for pause and native activation only.
export const defaultKeys=Object.freeze({pause:'Space',view:'KeyV',log:'KeyK',rate:'KeyT',mast:'KeyE',scope:'KeyF'})
const names={pause:'Pause or resume',view:'Change view',log:'Watch log',rate:'Cycle time',mast:'Raise or lower mast',scope:'Enter or leave periscope'}
const actions=Object.keys(defaultKeys)
const pool=[...'AEFKSTVXZ'].map(k=>'Key'+k).concat([...'1234567890'].map(k=>'Digit'+k))
const allowed=(action,code)=>pool.includes(code)||action==='pause'&&code==='Space'
const label=code=>code.replace(/^(Key|Digit)/,'')
export function readKeys(raw){
  const keys={...defaultKeys}
  if(!raw||typeof raw!=='object')return keys
  // Older profiles may already use E or F. Keep every saved assignment
  // and reserve the other new command's default before choosing a free key.
  if(!('mast' in raw)&&!('scope' in raw)){
    raw={...raw,mast:defaultKeys.mast,scope:defaultKeys.scope}
    const used=[raw.pause,raw.view,raw.log,raw.rate]
    for(const action of ['mast','scope']){
      if(used.includes(raw[action]))raw[action]=pool.find(code=>!Object.values(raw).includes(code))
    }
  }
  for(const action of actions){
    if(!allowed(action,raw[action]))return {...defaultKeys}
    keys[action]=raw[action]
  }
  return new Set(Object.values(keys)).size===actions.length?keys:{...defaultKeys}
}
export function changeKey(keys,action,code){
  if(!actions.includes(action)||!allowed(action,code))return null
  const other=actions.find(id=>id!==action&&keys[id]===code)
  const next={...keys,[action]:code}
  if(other){
    if(!allowed(other,keys[action]))return {other,next:null}
    next[other]=keys[action]
  }
  return {other,next}
}
export function keyLabels(keys){
  return Object.fromEntries(actions.map(id=>[id,label(keys[id])]))
}
export function keyFields(){
  const fields=actions.map(action=>{
    const codes=action==='pause'?['Space',...pool]:pool
    return `<label>${names[action]}<select aria-describedby="keyHelp" id="bind-${action}">${codes.map(code=>
      '<option value="'+code+'">'+label(code)+'</option>').join('')}</select></label>`
  })
  return `<p id="keyHelp">Choose a key, then Apply or Swap. Escape cancels the change.</p>
    <div id="keyFields">${fields.join('')}</div>
    <div id="keyConflict" hidden>
      <p role="alert"></p>
      <button id="cancelKeys">Cancel</button>
      <button id="applyKey">Apply key</button>
      <button id="swapKeys">Swap keys</button>
    </div>
    <div id="keyActions"><button id="resetKeys">Restore default keys</button><span id="keyStatus" role="status"></span></div>`
}
export function bindKeys(panel,prefs,apply){
  const get=id=>panel.querySelector('#'+id)
  const conflict=get('keyConflict'),status=get('keyStatus')
  const cancel=get('cancelKeys'),swap=get('swapKeys'),accept=get('applyKey')
  const select=id=>get('bind-'+id)
  function sync(){
    for(const id of actions){
      select(id).value=prefs.keys[id]
      select(id).disabled=false
    }
    conflict.hidden=true
  }
  function commit(next,message){
    prefs.keys=next
    sync()
    status.textContent=apply()?message:'Changed for this session. Browser storage unavailable.'
  }
  function choose(action){
    const field=select(action),code=field.value
    status.textContent=''
    if(code===prefs.keys[action])return sync()
    const {other,next}=changeKey(prefs.keys,action,code)
    const old=label(prefs.keys[action])
    const message=names[action]+' · '+old+' → '+label(code)
    conflict.querySelector('p').textContent=!other?message:label(code)+' already controls '+names[other]+'. '+
      (next?'Swap so '+names[action]+' uses '+label(code)+' and '+names[other]+' uses '+old+'?':
        'Space is reserved for Pause. Choose a free key or move '+names[other]+' first.')
    swap.hidden=!other||!next
    accept.hidden=!!other
    conflict.hidden=false
    for(const id of actions)select(id).disabled=id!==action
    cancel.onclick=()=>{sync();field.focus()}
    accept.onclick=swap.onclick=()=>{commit(next,other?'Keys swapped':message);field.focus()}
    conflict.scrollIntoView({block:'nearest'})
  }
  for(const id of actions)select(id).onchange=()=>choose(id)
  get('resetKeys').onclick=()=>commit({...defaultKeys},'Defaults restored')
  sync()
}
