// Single battle opening layout, in chart metres. Preserve the traffic crossing,
// passage geometry and vessel dimensions. Only translate the starting positions.
export function spreadFleet(s){
  if(!s.single||s.time!==0||s.battle.offshore)return s
  for(const v of s.contacts){
    if(v.id==='C04'){
      v.x=Math.round(3.6*v.x)
      v.y=-650
    }else if(v.id==='C05'){
      // Use the western lane, clear of Tern's northern approach.
      v.x=v.x-3400
      v.y=1270
    }else if(v.id==='C06'){
      const r=Math.hypot(v.x,v.y)
      const scale=Math.min(1,4*r/Math.hypot(2*Math.abs(v.x)+890,2*v.y+1350))
      v.x=Math.sign(v.x)*Math.floor((2*Math.abs(v.x)+890)*scale)
      v.y=Math.floor((2*v.y+1350)*scale)
    }else if(v.id==='C07'){
      const bank=s.hazards.find(h=>h.name==='Skeld')
      v.x=bank.x=Math.round(2.4*v.x)+300
      v.y=bank.y=3200
    }
  }
  s.battle.offshore=true
  return s
}
