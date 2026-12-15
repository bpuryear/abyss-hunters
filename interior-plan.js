import {diagram} from './diagram.js'
import {modules,waterLevel} from './integrity.js'

export function bindDecks(sheet,show){
  const buttons=sheet.querySelectorAll('button[data-deck]')
  function select(key){
    const changed=sheet.dataset.deck!==key
    sheet.dataset.deck=key
    if(changed)sheet.deckChanged?.()
    for(const button of buttons)button.setAttribute('aria-pressed',button.dataset.deck===key)
    show(key)
  }
  for(const button of buttons){
    button.disabled=false
    button.onclick=()=>select(button.dataset.deck)
  }
  select(sheet.dataset.deck||'main')
}

export function planView(sheet,s){
  for(let i=0;i<3;i++)sheet.style.removeProperty('--station'+i)
  const mount=sheet.querySelector('.cutawayScene')
  const rooms=sheet.querySelectorAll('.roomBar button')
  let last
  function draw(){
    const own=s.battle.own,items=modules(own)
    rooms.forEach((button,i)=>{
      items[i]={name:button.firstChild.firstChild.textContent,status:(button.querySelector("em")?.textContent??"")+" "+button.lastChild.textContent,bad:button.classList.contains('hurt')}
    })
    mount.innerHTML=diagram(items,waterLevel(own)).replaceAll('watch-','sheet-')
    if(sheet.dataset.deck==='support'){
      for(const label of mount.querySelectorAll('text'))label.setAttribute('font-size','9')
    }
    last=s.time
  }
  for(const button of sheet.querySelectorAll('[data-room]')){
    button.onclick=null
    button.disabled=true
    button.removeAttribute('aria-pressed')
  }
  sheet.querySelector('.inspectHint').textContent='3D unavailable · Plan view'
  sheet.querySelector('.sheetClock').disabled=false
  sheet.animateWater=()=>{if(last!==s.time)draw()}
  sheet.dataset.ready='true'
  bindDecks(sheet,draw)
}
