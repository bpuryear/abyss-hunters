import {centers} from './centers.js'

// The camera may be 44.2 m from its snapped anchor. Include the entire
// 34 m fade disk plus clearance for the widest 1.2 m group.
const reach=82,cell=4
function hash(i,j,salt){
  let x=Math.imul(i,0x632be5ab)^Math.imul(j,0x85157af5)^Math.imul(salt,0x9e3779b9)
  x=Math.imul(x^(x>>>16),0x7feb352d)
  x=Math.imul(x^(x>>>15),0x846ca68b)
  return ((x^(x>>>16))>>>0)/4294967296
}

export function shingleSites(bed,u,v){
  const chart=/^gebco26-([02])-([012])$/.exec(bed?.id)
  if(!chart||!Number.isFinite(u)||!Number.isFinite(v))return []
  const [east,north]=centers[chart[1]][chart[2]]
  const ox=east*1000,oz=-north*1000
  const col=Math.floor((u+ox)/cell),row=Math.floor((v+oz)/cell)
  const sites=[]
  // One fully jittered candidate per cell. Vary the coverage over larger
  // patches and let the earlier *candidate* win each overlap, even if it
  // was itself rejected. This keeps decisions local across patch shifts.
  const radius=Math.ceil(reach/cell)+1
  let previous=[]
  for(let j=-radius;j<=radius;j++){
    const line=[]
    for(let i=-radius;i<=radius;i++){
      const a=col+i,b=row+j,k=i+radius
      const cover=hash(Math.floor(a/3),Math.floor(b/3),1)
      if(hash(a,b,2)>.24+.71*cover)continue
      const x=(a+hash(a,b,3))*cell-ox,z=(b+hash(a,b,4))*cell-oz
      const scale=.38+.62*hash(a,b,5)
      line[k]={x,z,scale}
      if((x-u)**2+(z-v)**2>reach**2)continue
      const touches=p=>p&&(x-p.x)**2+(z-p.z)**2<(1.2*(scale+p.scale))**2
      if(touches(line[k-1])||touches(previous[k-1])||touches(previous[k])||touches(previous[k+1]))continue
      const y=bed.elevation(x,-z)
      if(!(y>=-75&&y<=-5))continue
      // Reject missing coverage and steep terrain across the group.
      const gentle=h=>Number.isFinite(h)&&Math.abs(h-y)<=.42
      if(!gentle(bed.elevation(x+1.2,-z))||!gentle(bed.elevation(x-1.2,-z))||
         !gentle(bed.elevation(x,-z+1.2))||!gentle(bed.elevation(x,-z-1.2)))continue
      sites.push({x,z,scale,angle:hash(a,b,6)*2*Math.PI,kind:hash(a,b,7)<.5?0:1})
    }
    previous=line
  }
  return sites
}
