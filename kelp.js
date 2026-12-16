import {centers} from './centers.js'

// Seed from the chart's regional metric grid, independent of camera, time
// and patrol origin. Each 22 m cell can hold a loose clump with open lanes.
const cell=22,reach=135
function hash(i,j){
  let x=Math.imul(i,0x632be5ab)^Math.imul(j,0x85157af5)
  x=Math.imul(x^(x>>>16),0x7feb352d)
  x=Math.imul(x^(x>>>15),0x846ca68b)
  return ((x^(x>>>16))>>>0)/4294967296
}

export function kelpSites(bed,east,north){
  const chart=/^gebco26-([02])-([012])$/.exec(bed?.id)
  if(!chart||!Number.isFinite(east)||!Number.isFinite(north))return []
  const [e,n]=centers[chart[1]][chart[2]]
  const ox=e*1000,oy=n*1000
  const col=Math.floor((east+ox)/cell),row=Math.floor((north+oy)/cell)
  const sites=[]
  for(let i=col-7;i<=col+7;i++)for(let j=row-7;j<=row+7;j++){
    const cover=hash(i,j)
    if(cover<.43)continue
    // Slide rows sideways and bend them over the same regional field.
    // Bend before subtracting the chart origin so adjoining patrols agree.
    const x0=cell*(i+.27+.46*hash(i+1345,j)+hash(853,j)-.5)
    const u=x0/48,knot=Math.floor(u),f=u-knot
    const bend=(1-f)*hash(knot,3721)+f*hash(knot+1,3721)-.5
    const cx=x0-ox
    const cy=cell*(j+.30+.40*hash(i,j-921)+bend)-oy
    const count=2+Math.floor(7*(cover-.43)/.57)
    const spread=.78+.22*hash(i-173,j+79)
    for(let k=0;k<count;k++){
      const a=hash(i+413,j)*Math.PI*2+2.4*k
      const d=(.77+1.3*hash(i+311,j+47*k))*Math.sqrt(k)*spread
      const x=cx+d*Math.cos(a),z=-(cy+d*Math.sin(a))
      if((x-east)**2+(z+north)**2>reach**2)continue
      const y=bed.elevation(x,-z)
      if(!(y<=-5&&y>=-32))continue
      const size=hash(i-211*k,j+48)
      const scale=(.54+.96*size)*(1-.38*Math.max(0,(-y-20)/12))
      const form=hash(i+564+23*k,j-911)
      sites.push({x,y,z,scale,form,angle:hash(i+199,j-153*k)*Math.PI*2})
    }
  }
  return sites
}
