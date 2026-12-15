// Keep one extra 30° interval at each edge. Recycle labels as the view
// crosses a major tick, including the transition between 359° and north.
const wrap=n=>(n%360+360)%360
const number=n=>String(n).padStart(3,'0')
const marks=Array.from({length:37},(_,i)=>
  '<i style="left:'+((i-18)*15)+'px">'+(i%6?'':'<span></span>')+'</i>').join('')

const ribbon=`<style>
#viewRibbon{width:360px;height:46px;pointer-events:none;user-select:none}
#viewRibbon .scale{
  position:relative;width:100%;height:46px;overflow:hidden;
  color:#fff;text-align:center;font:500 12px/15px var(--mono,monospace);
  text-shadow:0 1px 2px #001115,0 0 5px #001115;
  mask-image:linear-gradient(90deg,transparent,#000 15%,#000 85%,transparent)
}
#viewRibbon .marks{position:absolute;top:22px;left:50%}
#viewRibbon i{
  position:absolute;top:0;width:1px;height:4px;background:#ffffffe0;
  box-shadow:0 1px 2px #001115;font-style:normal
}
#viewRibbon i:nth-child(2n+1){height:6px}
#viewRibbon i:nth-child(6n+1){height:9px;background:#fff}
#viewRibbon span{position:absolute;top:9px;left:-16px;width:32px}
#viewRibbon b{display:block;color:#ffcb78;font:600 14px/16px var(--mono,monospace)}
#viewRibbon b:after{
  content:'';display:block;margin:1px auto 0;width:0;
  border:5px solid transparent;border-top:7px solid currentColor;
  filter:drop-shadow(0 1px 1px #001115)
}
</style><div class="scale" hidden><div class="marks" aria-hidden="true">${marks}</div><b></b></div>`

export function mountRibbon(host){
  host.innerHTML=ribbon
  const scale=host.querySelector('.scale'),rail=host.querySelector('.marks')
  const labels=rail.querySelectorAll('span'),value=scale.querySelector('b')
  let previous=null,sector
  return degrees=>{
    const angle=Number.isFinite(degrees)?wrap(Math.round(degrees)):null
    if(angle===previous)return
    previous=angle
    scale.hidden=angle===null
    if(angle===null)return
    const center=Math.round(angle/30)*30
    if(center!==sector){
      sector=center
      labels.forEach((label,i)=>label.textContent=number(wrap(center+(i-3)*30)))
    }
    rail.style.transform='translateX('+((center-angle)*3)+'px)'
    value.textContent=number(angle)+'°'
  }
}
