// Three's orbit azimuth subtracts from the displayed compass heading.
// Counter the boat's turn while leaving the player's own orbit free.
export function compassHold(){
  let enabled=false,previous,offset=0,bias=0

  function reset(){
    enabled=false
    previous=undefined
    offset=bias=0
  }

  function set(on,frame){
    if(on===enabled)return 0
    if(on){
      enabled=true
      // A fixed camera may no longer point along the underlying orbit.
      if(frame){
        previous=frame.heading
        offset=Math.atan2(-frame.direction.x,-frame.direction.z)-frame.orbit
      }
      return 0
    }
    // Add this once to both current and target azimuth on release.
    const adjustment=bias
    reset()
    return adjustment
  }

  function update(heading,normalOffset,orbit=0,radius=Infinity){
    if(!enabled)return normalOffset
    // The exterior looks six metres ahead of the orbit centre. Work in
    // sight angles so changing zoom or elevation cannot turn the horizon.
    const ratio=6/radius
    if(previous===undefined){
      const angle=orbit+normalOffset
      offset=normalOffset-Math.atan2(ratio*Math.sin(angle),1+ratio*Math.cos(angle))
    }else{
      const delta=heading-previous
      offset+=(delta-360*Math.round(delta/360))*Math.PI/180
    }
    previous=heading
    const adjusted=offset+Math.asin(ratio*Math.sin(orbit+offset))
    bias=adjusted-normalOffset
    return adjusted
  }

  return {set,update,reset,get adjustment(){return bias}}
}
