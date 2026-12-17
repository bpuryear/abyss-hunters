import {guard} from './iowa-guard.js'

// On the 1980s Iowa the forward pair sits behind the bridge wings,
// the after pair over the boat bay between the funnels.
export function guardStations(tools,deck,details){
  const {block,quad,rail}=tools
  const pale=0xb1bcbd,steel=0x87969b,slate=0x52626a
  const mounts=[],finishes=[],y=deck+13.5
  for(const s of [-1,1])for(const z of [-20.8,10.75]){
    const fore=z<0,x=7.2*s
    const at=(u,h,v)=>[x+s*u,y+h,z+v]
    // Carry the gallery back into the adjacent deckhouse and set its
    // outer edge on a pair of knees. Leave daylight under the overhang.
    const floor=deck+(fore?6.46:7.58)
    block(steel,x-s*1.34,floor,z,2.58,y-floor-.39,5.02,.25)
    block(slate,x-s*.49,y-.43,z,5.48,.27,6.08,.3)
    block(pale,x-s*.49,y-.16,z,5.55,.13,6.16,.29)
    block(0x495358,x-s*.49,y-.03,z,5.4,.03,6.02,.27)
    if(fore)block(slate,x-s*1.82,y-.38,z-3.37,2.68,.35,1.2,.12)
    for(const dz of [-1.88,1.88]){
      rail(slate,at(-.12,-2.59,dz),at(1.96,-.4,dz),.19)
      rail(steel,at(-.12,-1.65,dz),at(.81,-.4,dz),.13)
    }
    // Keep the pivot clear of both the low lifelines and side lockers.
    const {detail,finish,...mount}=guard(tools,[x,y,z],s)
    mounts.push(mount)
    finishes.push(finish)
    details.push(()=>{
      detail()
      for(const sign of [-1,1]){
        const a=sign*2.73
        block(steel,x-s*.66,y,z+a,2.26,1,.44,0,0,true)
        block(pale,x-s*.66,y+1,z+a,2.32,.075,.48,0,0,true)
        block(slate,x+s*.5,y+.11,z+a,.074,.79,.34)
        for(const h of [.24,.72]){
          const v=a+sign*.23
          const left=s*sign>0?-1.75:.43,right=-1.32-left
          quad(slate,at(left,h,v),at(right,h,v),at(right,h+.04,v),at(left,h+.04,v))
        }
        for(const h of [.48,.94])rail(pale,at(.42,h,a),at(2.12,h,a),.032)
      }
      for(const v of [-2.73,-1.37,0,1.37,2.73])
        rail(steel,at(2.12,0,v),at(2.12,.97,v),.046)
      for(const h of [.48,.94])rail(pale,at(2.12,h,-2.73),at(2.12,h,2.73),.034)
    })
  }
  return {mounts,finish:g=>finishes.forEach(f=>f(g))}
}
