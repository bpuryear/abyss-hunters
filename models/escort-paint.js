// Fictional side number for the Norwegian Sea escort. Project the same
// artwork onto each flank between the two rows of the flared bow plating.
export function escortNumber({quad},low,high){
  const [a,b]=low.slice(5,7),[c,d]=high.slice(5,7)
  for(const side of [-1,1]){
    // Thin charcoal offset below chalk. Avoid coplanar paint at grazing angles.
    for(const shadow of [true,false]){
      const ink=shadow?0x394d56:0xe9e5cf
      function at(u,v){
        const y=1.42+v-(shadow?.054:0)
        const z=-39.65-side*(u+(shadow?.05:0))
        const t=(y-a[1])/(c[1]-a[1])
        const across=(z-a[2]-(c[2]-a[2])*t)/(b[2]-a[2]+(d[2]-c[2]-b[2]+a[2])*t)
        const x=(1-t)*(a[0]+across*(b[0]-a[0]))+t*(c[0]+across*(d[0]-c[0]))
        return [side*(x+(shadow?.024:.045)),y,z]
      }
      // Widths are measured in the plane seen by an observer on either beam.
      const stroke=(left,right,bottom,top,shift=0)=>
        quad(ink,at(left,bottom),at(right,bottom),at(right+shift,top),at(left+shift,top))
      stroke(-2.11,-.83,1.75,2.07)
      stroke(-1.91,-1.56,0,1.75,.73)
      stroke(-.16,.16,.29,2.07)
      quad(ink,at(-.47,1.49),at(-.16,1.7),at(-.16,2.07),at(-.47,1.81))
      stroke(-.49,.49,0,.29)
      quad(ink,at(.84,1.75),at(2.10,1.75),at(1.83,2.07),at(.84,2.07))
      stroke(1.78,2.10,1.18,1.75)
      stroke(.99,2.10,.9,1.18)
      stroke(1.78,2.10,.31,.9)
      quad(ink,at(.84,0),at(1.83,0),at(2.10,.31),at(.84,.31))
    }
  }
}
