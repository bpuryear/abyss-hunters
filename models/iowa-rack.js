// A single bank of four covered canisters. The high ends face local -Z.
export function canisterRack({quad,tri,vertexCount},details,point){
  const paint=0xb2bdc0,cover=0x814547,steel=0x87969e,shadow=0x52646d
  const c=Math.sqrt(3)/2
  const inclined=(x,y,z)=>point(x,2.14+c*y-.5*z,.5*y+c*z)

  // Sections run counterclockwise as seen from the low end.
  function band(color,a,b){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      quad(color,a[i],a[j],b[j],b[i])
    }
  }
  function ends(front,back,a,b){
    for(let i=2;i<a.length;i++){
      tri(front,a[0],a[i],a[i-1])
    }
    for(let i=2;i<b.length;i++){
      tri(back,b[0],b[i-1],b[i])
    }
  }
  function solid(color,a,b){
    band(color,a,b)
    ends(color,color,a,b)
  }
  function ring(x,y,z,r){
    return Array.from({length:10},(_,i)=>{
      const t=i*Math.PI/5
      return inclined(x+r*Math.cos(t),y+r*Math.sin(t),z)
    })
  }
  const sides=[]
  const centers=[[-.48,-.43],[.48,-.43],[-.48,.43],[.48,.43]]
  for(const [x,y] of centers){
    const a=ring(x,y,-2.27,.425),b=ring(x,y,2.27,.425)
    const start=vertexCount()
    band(paint,a,b)
    sides.push([start,vertexCount()])
    const cap=ring(x,y,-2.24,.37)
    band(0x59686e,cap,a)
    ends(cover,steel,cap,b)
  }

  // The top of the pedestal follows the lower row. Its foot stays level.
  const cheek=x=>[point(x,0,-1.165),inclined(x,-.79,-.89),
    inclined(x,-.79,2.2),point(x,0,1.51)]
  solid(shadow,cheek(-.64),cheek(.64))

  details.push(()=>{
    for(const [x,y] of centers){
      for(const v of [-1.53,1.54]){
        const lip=ring(x,y,v,.453)
        band(0x88989f,ring(x,y,v-.078,.425),lip)
        band(0x61727b,lip,ring(x,y,v+.078,.425))
      }
    }
    for(const z of [-.75,1.42]){
      const section=v=>[[-1,-.95],[1,-.95],[1,-.78],[-1,-.78]]
        .map(([x,y])=>inclined(x,y,v))
      solid(steel,section(z-.084),section(z+.084))
    }
    for(const x of [-.87,.87]){
      const strut=u=>[point(u,0,-.51),point(u,1.74,-1.13),
        point(u,1.74,-1.03),point(u,0,-.41)]
      solid(shadow,strut(x-.055),strut(x+.055))
    }
  })

  // Round only the long painted sides. Leave the rims and the covers flat.
  return ({attributes:{normal}})=>{
    const center=point(0,0,0)
    const radial=Array.from({length:10},(_,i)=>{
      const t=i*Math.PI/5
      const v=point(Math.cos(t),c*Math.sin(t),.5*Math.sin(t))
      return v.map((n,k)=>n-center[k])
    })
    for(const [start,end] of sides){
      for(let i=start;i<end;i+=6){
        const j=(i-start)/6
        const u=radial[j],v=radial[(j+1)%radial.length]
        normal.setXYZ(i,...u)
        normal.setXYZ(i+1,...v)
        normal.setXYZ(i+2,...v)
        normal.setXYZ(i+3,...u)
        normal.setXYZ(i+4,...v)
        normal.setXYZ(i+5,...u)
      }
    }
  }
}
