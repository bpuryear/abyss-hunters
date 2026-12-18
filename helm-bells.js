import {stopHold} from './live-forecast.js'
// Bell positions use Sable's supported 0–28 kn order range. The drive
// may currently be limited. Keep the requested speed separate from it.
export function mountBells({line,max,commit,cancel}){
  const deck=document.createElement('div')
  deck.className='speedBells'
  deck.innerHTML=`<header>Speed order <small>Applies immediately</small><button type="button" aria-label="Close speed order">×</button></header>
    <div class="bellState" id="bellState" tabindex="-1" role="group" aria-label="Speed order. Choose a bell to order immediately."><span></span><b></b></div>
    <div class="bellList">${[['Stop',0],['Slow',4],['Half',9],['Full',18],['Flank',max]].map(([name,n])=>
      `<button type="button" id="bell${n}" data-bell="${n}"><span>${name}</span><i style="--power:${100*n/max}%" aria-hidden="true"></i><b>${n} kn</b></button>`).join('')}</div>
    <div class="fineSpeed"><button type="button">−1 kn</button><span></span><button type="button">+1 kn</button></div>`
  line.append(deck)
  const bells=Array.from(deck.querySelectorAll('[data-bell]'))
  const [minus,plus]=deck.querySelectorAll('.fineSpeed button')
  const now=deck.querySelector('.bellState span'),cap=deck.querySelector('.bellState b')
  const order=deck.querySelector('.fineSpeed span')
  const power=bells[0].querySelector('i')
  const preview=document.createElement('small')
  preview.hidden=true
  power.after(preview)
  let target=0,state,opened=false
  function showStop(){
    const label=stopHold(state)
    preview.hidden=!label
    power.hidden=!!label
    if(preview.textContent!==label)preview.textContent=label
  }
  deck.querySelector('header button').onclick=cancel
  for(const bell of bells)bell.onclick=()=>commit(Number(bell.dataset.bell))
  minus.onclick=()=>commit(target-1)
  plus.onclick=()=>commit(target+1)
  deck.onkeydown=e=>{
    if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault()
    const step={ArrowUp:-1,ArrowDown:1}[e.key]
    if(!step)return
    e.preventDefault()
    if(e.target.id==='bellState')return bells[step>0?0:bells.length-1].focus()
    if(!e.target.hasAttribute('data-bell'))return
    bells[(bells.indexOf(e.target)+step+bells.length)%bells.length].focus()
  }
  return {
    open(){
      opened=true
      showStop()
      now.parentElement.focus({preventScroll:true})
    },
    update(actual,value,limit,s){
      state=s
      if(opened)showStop()
      const current='Current '+actual+' kn'
      const restriction=limit.cause?limit.cause+' max '+limit.max+' kn':''
      if(now.textContent!==current)now.textContent=current
      if(cap.textContent!==restriction)cap.textContent=restriction
      if(target===value&&order.textContent)return
      target=value
      order.textContent='Order '+value+' kn'
      for(const bell of bells)bell.setAttribute('aria-pressed',String(+bell.dataset.bell===value))
      minus.disabled=value<=0
      plus.disabled=value>=max
    },
    close(){opened=false}
  }
}
