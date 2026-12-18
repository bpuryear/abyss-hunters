// Bridge-wing signal lamps. The broad pale rims and dark faces are visible
// in the Yorktown encounter photo. Shutters and controls are inferred.
export function bridgeLamps({block,pole,quad,tri,vertexCount,near},y){
  const pale=0xbcc6c1,steel=0x788e98,seam=0x536870,iron=0x35484f
  return [-1,1].map(side=>{
    const x=side*3.73,h=y+11.52,z=-21
    const at=(u,v,w)=>[x+u,h+v,z+w]
    const pivot=at(0,0,0),drum={pivot,ranges:[]}
    const fork={pivot,ranges:[],rifles:[drum]}
    function span(part,draw){
      const first=vertexCount()
      draw()
      part.ranges.push([first,vertexCount()])
    }

    // Leave a 4 mm joint between the stationary column and turning fork.
    pole(iron,[x,y+9.94,z],at(0,-.784,0),.165,'base')
    span(fork,()=>{
      for(const s of [-1,1])pole(iron,at(s*.435,0,0),at(s*.68,0,0),.107)
      block(seam,x,h-.78,z,1.28,.12,.26)
      for(const s of [-1,1])block(steel,x+s*.58,h-.66,z,.12,.79,.21,0,0,true)
    })

    const ring=(radius,w)=>Array.from({length:10},(_,i)=>{
      const angle=i*Math.PI/5
      return at(radius*Math.cos(angle),radius*Math.sin(angle),w)
    })
    function band(color,a,b){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length
        quad(color,a[i],a[j],b[j],b[i])
      }
    }
    function cap(color,r){
      for(let i=2;i<r.length;i++)tri(color,r[0],r[i-1],r[i])
    }
    const rear=ring(.45,.34),rim=ring(.50,-.40)
    const glass=ring(.412,-.32)
    span(drum,()=>{
      cap(seam,rear)
      band(steel,rim,rear)
      band(pale,glass,rim)
      cap(0x203943,glass.slice().reverse())
    })

    near(()=>{
      span(drum,()=>{
        band(pale,rim,ring(.5,-.326))
        // Folded slats catch light on the upper edge.
        for(let j=-2;j<=2;j++){
          const v=.122*j,u=[.44,.42,.36][Math.abs(j)]
          const a=s=>at(s*u,v+.027,-.34)
          const b=s=>at(s*u,v+.008,-.39)
          const c=s=>at(s*u,v-.024,-.39)
          quad(steel,a(-1),a(1),b(1),b(-1))
          quad(seam,b(-1),b(1),c(1),c(-1))
        }
        for(const s of [-1,1])block(steel,x,h+s*.15-.026,z+.43,.073,.052,.19)
        block(iron,x,h-.124,z+.494,.061,.248,.06)
      })
    })
    return fork
  })
}
