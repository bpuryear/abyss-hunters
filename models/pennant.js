import * as T from 'three'

// A two-sided house pennant. Keep its 12 cloth strips at the end of the
// same hull draw. The stationary edge shares a line with the mast.
const strips=12
export function pennant(quad,[x,y,z],stores){
  for(let i=0;i<strips;i++){
    const color=i<3?0xf0e7d3:stores?0xcc5b32:0x397d99
    const edge=u=>[x,y,z+2.7*u]
    const bottom=u=>[x,y-1.2+.82*u,z+2.7*u]
    const u=i/strips,v=(i+1)/strips
    quad(color,edge(u),bottom(u),bottom(v),edge(v))
    quad(color,edge(v),bottom(v),bottom(u),edge(u))
  }
}

export function pennantMotion(geometry,[x,y,z],solidCount){
  const {position,normal}=geometry.attributes
  const start=position.count-strips*12
  const points=Array.from({length:(strips+1)*2},()=>new T.Vector3())
  const a=new T.Vector3(),b=new T.Vector3()
  const order=[0,1,3,0,3,2,2,3,1,2,1,0]
  return (seconds,speed,storm,ppm=Infinity)=>{
    // Fine lines and cloth retire together when they fall below a pixel.
    geometry.setDrawRange(0,ppm<1.15?solidCount:Infinity)
    if(ppm<1.15)return
    const wind=Math.min(1,.18+Math.abs(speed)*.035+storm*.6)
    const phase=seconds*3*Math.PI+z
    for(let i=0;i<=strips;i++){
      const u=i/strips
      const wave=Math.sin(phase-6*u)+.3*Math.sin(seconds*5*Math.PI+1.7*z-11*u)
      const left=x+u*(.64+.24*wind*wave)
      const top=y-u*u*(.65-.53*wind)+u*.09*wave
      points[2*i].set(left,top,z+u*2.58)
      points[2*i+1].set(left+u*.04*wave,top-1.2+.82*u,z+u*2.58)
    }
    for(let i=0;i<strips;i++)for(let j=0;j<12;j+=3){
      const k=i*2,p=points[k+order[j]]
      a.subVectors(points[k+order[j+1]],p)
      b.subVectors(points[k+order[j+2]],p)
      a.cross(b).normalize()
      for(let m=j;m<j+3;m++){
        const v=points[k+order[m]],index=start+i*12+m
        position.setXYZ(index,v.x,v.y,v.z)
        normal.setXYZ(index,a.x,a.y,a.z)
      }
    }
    for(const attr of [position,normal]){
      attr.clearUpdateRanges()
      attr.addUpdateRange(start*3,(position.count-start)*3)
      attr.needsUpdate=true
    }
  }
}
