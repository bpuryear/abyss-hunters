// A symbolic register, with the water gauge in the fourth bay. Labels are
// printed below the engraving so the fill can never obscure them.
const escape = value => String(value).replace(/[&<>"']/g, c=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'
})[c])
export function diagram(items,water=0) {
  const ink='#283736', rust='#90391e', sea='#286368'
  const hull='M13 28 Q43 17 66 17 H228 C258 17 259 40 228 40 H66 Q43 40 13 29Z'
  const centers=[37,99,161,223]
  const description=items.map(i=>escape(i.name)+' '+escape(i.status)).join(', ')
  return `<svg viewBox="0 0 260 65" width="260" height="65" role="img" aria-label="${description}"
    style="display:block;width:100%;height:auto" xmlns="http://www.w3.org/2000/svg">
    <title>${description}</title>
    <defs>
      <clipPath id="watch-hull"><path d="${hull}"/></clipPath>
      <pattern id="watch-hatch" width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M-1 1L1 -1 M0 5L5 0 M4 6L6 4" stroke="${rust}" stroke-width="1.8"/>
      </pattern>
    </defs>
    <g fill="none" stroke="${ink}" stroke-width="1.25" stroke-linejoin="round">
      <path d="M27 23L19 12H29L45 20 M27 34L19 45H29L45 37 M7 28h7 M7 24v9"/>
      <path d="M79 17L85 14H175L187 17 M88 14L92 6H110L113 14 M97 6V2H100 M105 6V1 M91 9H111"/>
      <path d="M118 15h39 M166 14v-2h5v2" stroke-width=".7"/>
      <g clip-path="url(#watch-hull)">
        ${items.map(({bad},i)=>{
          const left=6+62*i
          if(!bad||i===3&&!water)return ''
          if(i===3)return `<path d="M192 ${40-23*water}q6 -2 12 0t12 0t12 0t12 0t12 0V44H192Z" stroke="${sea}" fill="${sea}" fill-opacity=".74"/>`
          return `<rect x="${left}" y="16" width="62" height="26" stroke="none" fill="url(#watch-hatch)"/>`
        }).join('')}
        <path d="M68 16V41M130 16V41M192 16V41"/>
        <path d="M65 16V41M127 16V41M189 16V41 M21 28.5H249" stroke-width=".65" stroke-dasharray="3 2"/>
      </g>
      <path d="${hull}"/>
    </g>
    ${items.map(({name,bad},i)=>{
      const warn=bad&&(i!==3||water>0)
      const x=centers[i],color=warn?rust:ink
      return `<g fill="${color}" stroke="${color}">
        <path d="M${x} ${i?40:36}V48" stroke-width="1"/>
        <circle cx="${x}" cy="48" r="1.35" stroke="none"/>
        <text text-anchor="middle" x="${x}" y="62" stroke="none" font-size="12" font-weight="600" font-family="Libre Franklin,sans-serif">${escape(name)}${warn?' !':''}</text>
      </g>`
    }).join('')}
  </svg>`
}
