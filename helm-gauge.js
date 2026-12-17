// Bearings increase clockwise from the top of the dial.
function point(degrees,radius){
  const angle=degrees*Math.PI/180
  return [(radius*Math.sin(angle)).toFixed(2),(-radius*Math.cos(angle)).toFixed(2)]
}

function sweep(value,max){
  return -105+210*Math.max(0,Math.min(1,value/max))
}

function scale(key,max,heading=0){
  const compass=key==='heading'
  const divisions=compass?72:key==='speed'?28:44
  const step=compass?9:divisions/4
  let major='',minor='',labels=''
  for(let i=0;i<=(compass?divisions-1:divisions);i++){
    const value=compass?i*5:i*max/divisions
    const angle=compass?(value-heading+540)%360-180:sweep(value,max)
    if(Math.abs(angle)>105)continue
    const start='M'+point(angle,46.5)+'L'
    if(i%step){
      minor+=start+point(angle,43)
      continue
    }
    major+=start+point(angle,40)
    if(compass&&Math.abs(angle)>64)continue
    const mark=compass&&'NESW'[i/18]||Math.round(value)
    const [x,y]=point(Math.max(-95,Math.min(95,angle)),Math.abs(angle)>90?30:33)
    labels+=`<text x="${x}" y="${y}" dy=".33em" fill="${mark==='N'?'#ffad7b':'#dae6df'}"
      class="${Math.abs(angle)>54?'endpoint':''}">${mark}</text>`
  }
  return `<path d="${minor}" stroke="#92a09e"/>
    <path d="${major}" stroke="#ece1bf" stroke-width="1.7"/>${labels}`
}

export function gaugeMarkup({key,max}){
  return `<svg class="helmGauge" viewBox="-55 -55 110 110" aria-hidden="true" focusable="false">
    <circle r="54" fill="#071215" stroke="#65757a"/>
    <circle r="51.5" fill="none" stroke="#26363a" stroke-width="2"/>
    <circle r="49" fill="#101f24" stroke="#70776c" stroke-width=".8"/>
    <g class="graduations" text-anchor="middle">${scale(key,max)}</g>
    <path class="travel" fill="none" stroke="#e9c889" stroke-width="2"/>
    <path class="pointer" d="M-5 -50H5L0 -38Z" fill="#e9c889" stroke="#0a161b"/>
    <path class="orderMark" display="none" d="M-3 -52L0 -48L3 -52" fill="none" stroke="#ffb281" stroke-width="2"/>
    <path class="underline" d="M-19 35H19" stroke="#82938e" opacity=".45"/>
  </svg>`
}

export function updateGauge(svg,actual,ordered,max,key){
  if(svg.dataset.reading===String(actual)&&svg.dataset.order===String(ordered))return
  svg.dataset.order=ordered
  const compass=key==='heading'
  if(svg.dataset.reading!==String(actual)){
    svg.dataset.reading=actual
    if(compass)svg.querySelector('.graduations').innerHTML=scale(key,max,actual)
    else{
      const angle=sweep(actual,max)
      svg.querySelector('.pointer').setAttribute('transform',`rotate(${angle})`)
      svg.querySelector('.travel').setAttribute('d',actual>0?
        `M${point(-105,48)}A48 48 0 ${Number(angle>75)} 1 ${point(angle,48)}`:'')
    }
  }
  const offset=compass?(ordered-actual+540)%360-180:sweep(ordered,max)
  // A course outside the visible sector still has an exact numeric order.
  const mark=svg.querySelector('.orderMark')
  if(ordered===actual||Math.abs(offset)>105)mark.setAttribute('display','none')
  else{
    mark.removeAttribute('display')
    mark.setAttribute('transform',`rotate(${offset})`)
  }
}
