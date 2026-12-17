// The existing charcoal roof closes the well and shows between the plates.
export function victorBridge({quad,tri,closeOnly},{beam:B,length:L}){
  const roof=B/2+.23+5.07
  const seam=0x223139,blue=0x293b44,steel=0x41545c,lip=0x526468
  // Sweep each course from the rounded brow to the narrow trailing edge.
  // Heights at the two ends let the back of the crown fall into the roof.
  const half=[[.18,0],[.54,.02],[.8,.062],[.96,.124],[1,.21],
    [1,.49],[.91,.7],[.71,.86],[.43,.96],[.15,1]]
  const shape=half.concat(half.slice().reverse().map(([x,t])=>[-x,t]))
  function loft(courses){
    let prev
    for(const [paint,w,fore,aft,front,back] of courses){
      const ring=shape.map(([x,t])=>[x*w,roof+front+(back-front)*t,L*(fore+(aft-fore)*t)])
      if(prev)for(let i=0;i<ring.length;i++){
        const j=(i+1)%ring.length
        quad(paint,prev[i],ring[i],ring[j],prev[j])
      }
      prev=ring
    }
    return prev
  }

  // Turn the last courses inward, then down. The exposed edge catches
  // the light while the inside face drops into shadow.
  loft([
    [null,1.24,-.192,-.128,-.04,-.04],
    [seam,1.24,-.192,-.128,.045,.034],
    [steel,1.21,-.191,-.129,.22,.1],
    [blue,1.08,-.188,-.132,.72,.24],
    [steel,1,-.186,-.134,.84,.31],
    [lip,.88,-.184,-.137,.91,.34],
    [blue,.75,-.181,-.146,.91,.61],
    [steel,.73,-.1808,-.1462,.96,.66],
    [lip,.63,-.18,-.147,.96,.66],
    [blue,.62,-.1798,-.1472,.83,.53],
    [seam,.62,-.1798,-.1472,-.02,-.02]
  ])
  // A pair of shallow, bevelled plates follows the shrinking roof width.
  closeOnly(()=>{
    // Lowered mast sockets in the recessed crown.
    for(const d of [-.17,-.157]){
      const ring=(r,h,i)=>[r*Math.cos(i*Math.PI/6),roof+h,L*d+r*Math.sin(i*Math.PI/6)]
      for(let i=0;i<12;i++){
        const j=i+1
        quad(blue,ring(.39,0,i),ring(.39,.38,i),ring(.39,.38,j),ring(.39,0,j))
        quad(lip,ring(.39,.38,i),ring(.26,.38,i),ring(.26,.38,j),ring(.39,.38,j))
        tri(0x11191e,ring(0,.36,0),ring(.26,.38,j),ring(.26,.38,i))
      }
    }
    for(const [w,a,b,h] of [[.91,-.126,-.104,.23],[.59,-.102,-.082,.16]]){
      const top=loft([
        [null,w,a,b,-.03,-.03],
        [seam,w,a,b,.04,.028],
        [steel,w-.09,a+.001,b-.001,h,.11],
        [blue,w-.17,a+.002,b-.002,h,.11]
      ])
      for(let i=1;i<top.length-1;i++)tri(0x243138,top[0],top[i+1],top[i])
    }
  })
}
