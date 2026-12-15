// Small north-up direction marks use a shared orientation and fixed length.
export function showMotion(node,report){
  const m=report.motion
  node.hidden=!m
  if(!m)return
  const rows=[['Through water',m.heading,report.speed],['Over ground',m.track,m.speed],['Current to',m.set,m.drift]]
  node.replaceChildren(...rows.map(([label,angle,speed])=>{
    const row=document.createElement('div')
    for(const text of [label,angle,speed]){
      const cell=document.createElement('span')
      cell.textContent=text
      row.append(cell)
    }
    if(angle!=='—')row.style.setProperty('--angle',parseInt(angle,10)+'deg')
    return row
  }))
}
