// Same Y rotation as ocean.js locate. At heading zero the axes are
// east, up, south. The renderer's constant surface offset cancels out.
function rotate({x,y,z},degrees){
  const angle=degrees*Math.PI/180
  const c=Math.cos(angle),s=Math.sin(angle)
  return {x:x*c+z*s,y,z:z*c-x*s}
}

export function pinView(s,eye,direction,rise){
  const p=rotate(eye,-s.heading)
  return {
    eye:{x:p.x+s.x,y:p.y-s.depth,z:p.z-s.y},
    direction:rotate(direction,-s.heading),
    rise
  }
}

export function pinnedView(anchor,s){
  const {eye,direction,rise}=anchor
  return {
    eye:rotate({x:eye.x-s.x,y:eye.y+s.depth,z:eye.z+s.y},s.heading),
    direction:rotate(direction,s.heading),
    rise
  }
}
