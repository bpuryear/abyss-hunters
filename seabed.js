// Fictional bathymetry. East, north and positive-down depth are metres.
// Depth orders reference the boat's centreline.
export const keel=5

function sample(x,y) {
  let h=Math.imul(x,3266489917)^Math.imul(y,668265263)
  h=Math.imul(h^(h>>>15),2246822519)
  return ((h^(h>>>13))>>>0)/4294967296-.5
}
function noise(x,y) {
  const i=Math.floor(x),j=Math.floor(y)
  x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y)
  return ((1-x)*sample(i,j)+x*sample(i+1,j))*(1-y)
    +((1-x)*sample(i,j+1)+x*sample(i+1,j+1))*y
}

// Leave the old chart shading available for historical watches.
export function ridges(x,y){
  const u=x+.37*y+320*noise(x/920,y/1100), v=y-.37*x
  return .63*noise(u/3500,v/5100)+.29*noise(u/1600,v/2500)
    +.12*noise(u/710,v/1040)+.056*noise(u/310,v/510)+.022*noise(u/130,v/240)
}

export function floorAt(x,y,banks=[],bed=null){
  if(bed)return Math.max(0,-(bed.elevation(x,y)??0))
  // Broad basins with folded ridgelines and fine relief. Offset the noise
  // octaves together so their shared lattice corner is away from the origin.
  const relief=ridges(x+28319,y-61421)
  const deep=264+115*Math.tanh(3.5*relief)+8*noise(x/65,y/89)
  let floor=deep
  for(const bank of banks){
    // The charted circle guarantees a constant centreline limit. Slopes
    // outside it join the surrounding bottom with zero shoulder gradient.
    const dx=x-bank.x,dy=y-bank.y,r=bank.radius
    const width=Math.max(600,r)
    const d2=dx*dx+dy*dy
    if(d2>=(r+width)**2)continue
    const t=Math.max(0,(Math.sqrt(d2)-r)/width)
    const top=bank.limit+keel
    floor=Math.min(floor,top+(deep-top)*t*t*(3-2*t))
  }
  return floor
}
