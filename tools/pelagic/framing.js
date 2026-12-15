// The first roll teaches camera controls. Further rolls ask for field marks
// that are easiest to photograph from different angles.
export function frameAdvice(index,roll,yaw,pitch,zoom){
  if(zoom<.74)return 'Zoom in'
  if(zoom>1.17)return 'Zoom out'
  if(Math.abs(pitch)>.54)return 'Level the camera'
  const side=Math.abs(Math.sin(yaw)),front=Math.cos(yaw)
  if(roll>0){
    if(index===0&&pitch>-.28)return 'Drag up for throat pleats'
    if(index===1&&front<.79)return 'Orbit toward the open mouth'
    if(index===2&&side<.992)return 'Turn for a full side view'
    if(index===3&&zoom>.84)return 'Zoom out to show the school'
  }
  if(side<.55)return 'Orbit toward the flank'
  return ''
}
