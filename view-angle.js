// Sea coordinates rotate with Sable. Undo that rotation to get north up.
// At the vertical the
// horizontal projection is too small to give a useful compass direction.
export function viewAngle({x,z},heading){
  if(!(Math.hypot(x,z)>.05))return null
  return (Math.round(Math.atan2(x,-z)*180/Math.PI+heading)+360)%360
}
const points=['N','NE','E','SE','S','SW','W','NW']
export function showAngle(el,degrees){
  const text=degrees==null?'':'View '+String(degrees).padStart(3,'0')+'° '+points[Math.round(degrees/45)%8]
  if(el.textContent===text)return
  el.textContent=text
  if(text)el.style.setProperty('--direction',degrees+'deg')
}
