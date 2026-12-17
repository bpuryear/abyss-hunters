// Open bridge on the flat crown of the 1987 Oberon. Local heights
// start at the existing roof, which remains visible as the well floor.
export function oberonBridge({block,quad,tri,closeOnly,loft},{beam,length}){
  const y=beam/2+.72+6.45,z=-.093*length
  const shadow=0x172326,green=0x435352,edge=0x707b76,rail=0x91998d
  // The high rounded lip falls away to an open rail at the after end.
  // Each station gives half-width, distance aft of centre and rim height.
  const side=[
    [.4,-3.13,1.05],[.84,-2.98,1.05],[1.09,-2.65,1.05],
    [1.16,-2.16,1.05],[1.16,-.85,1.05],[1.16,-.22,.42],
    [1.16,2.43,.42],[.9,2.79,.42],[.44,2.91,.42]
  ]
  const outline=side.concat(side.slice().reverse().map(([x,d,h])=>[-x,d,h]))
  const ring=(scale,base,follow=0)=>outline.map(([x,d,h])=>
    [x*scale,y+base+follow*h,z+d*scale])

  // Walk up the painted shell, across the rolled edge and down the
  // inside. Continuing the winding turns the inner normals into the well.
  loft(outline.length,[0,1,2,3,4,5,6,9],()=>{
    let last=ring(1,-.04)
    for(const [paint,row] of [
      [0x303e3e,ring(1,.09)],[green,ring(.975,-.16,1)],
      [0x283737,ring(.975,-.1,1)],[edge,ring(1.018,-.065,1)],
      [0x5d6c68,ring(1.018,0,1)],[0x53635f,ring(.89,0,1)],
      [0x485855,ring(.89,-.1,1)],[0x293838,ring(.89,.13)],
      [shadow,ring(.89,-.01)]
    ]){
      for(let i=0;i<row.length;i++){
        const j=(i+1)%row.length
        quad(paint,last[j],last[i],row[i],row[j])
      }
      last=row
    }
  })
  closeOnly(()=>{
    // Flush nonslip strips on the well floor.
    for(let i=-4;i<=4;i++){
      const len=4.65-.045*i*i
      const at=(u,v)=>[.18*i+u,y+.015,z-.055+v*len]
      quad(i%3?0x303d3c:0x394542,at(-.078,-.5),at(-.078,.5),at(.078,.5),at(.078,-.5))
    }
    for(const sign of [-1,1]){
      const x=sign*1.102
      for(const d of [-.24,.61,1.46,2.31]){
        block(green,x,y+.4,z+d,.082,.71,.082)
        block(0x596661,x,y+.415,z+d,.116,.091,.114)
      }
      block(rail,x,y+1.065,z+1.01,.079,.077,2.74)
      block(edge,x,y+.767,z+1.01,.068,.062,2.69)
      // Flecks of old primer on the outer faces of the forward return.
      for(const [d,w,h] of [[-2.06,.41,.081],[-1.62,.14,.044],[-1.19,.19,.052]]){
        const at=(u,v)=>[sign*1.16*(1-.025*(v-.09)/.8+.003),y+v,z+u]
        const points=[at(d,.87),at(d+w*.22,.87-h),at(d+w,.86)]
        tri(0x9b7657,...(sign<0?points:points.reverse()))
      }
    }
    // Stowed bridge fittings stay inside the coaming.
    block(shadow,0,y+.018,z-1.19,.66,.16,.78,.17)
    block(green,0,y+.17,z-1.19,.37,.51,.42,.1)
    block(edge,0,y+.68,z-1.19,.58,.047,.46,.04)
    for(const side of [-1,1]){
      block(shadow,side*.14,y+.72,z-1.22,.164,.17,.56,.046)
      block(green,side*.14,y+.71,z-1.46,.21,.21,.13,.06)
      block(0x10191c,side*.14,y+.735,z-1.48,.155,.155,.032,.046)
    }
    block(rail,0,y+1.063,z+2.33,2.28,.085,.09)
    block(edge,0,y+.765,z+2.33,2.24,.062,.064)
  })
}
