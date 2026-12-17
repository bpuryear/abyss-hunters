// Forecastle house and pennant rig. Heights are relative to the weather deck.
export function capitalBridge({block,pole,quad,tri,glazing},y){
  const steel=0x77858d,edge=0xaab5b8,shadow=0x303d46,slate=0x485961
  const chalk=0x93a1a6,glass=[0x1d323f,0x203c4a]
  const sides=[-1,1]
  // Trace a continuous shell up the tower, stepping out for the balconies.
  // The same corners define the sill, flared lights and projecting brow.
  let last
  function tier(col,h,w,f,a,k,windows){
    const ring=[[w-k,f],[w,f+k],[w,a-k],[w-k,a],[k-w,a],[-w,a-k],[-w,f+k],[k-w,f]]
      .map(([x,z])=>[x,y+h,z])
    if(last)for(let i=0;i<8;i++){
      const j=(i+1)%8
      const at=(r,t)=>r[i].map((v,d)=>v+(r[j][d]-v)*t)
      const count=windows?.[i]
      if(!count)quad(col,last[i],ring[i],ring[j],last[j])
      else {
        // Fold both rails into the wall. Keep the end posts flush so each
        // angled facet meets its neighbour at the original tower corners.
        const dx=ring[j][0]-ring[i][0],dz=ring[j][2]-ring[i][2]
        const length=Math.hypot(dx,dz)
        const inset=(t,v)=>{
          const low=at(last,t),high=at(ring,t)
          const [x,h,z]=low.map((a,d)=>a+(high[d]-a)*v)
          return [x-.12*dz/length,h,z+.12*dx/length]
        }
        const margin=.08/count,end=1-margin
        const left=at(last,margin),right=at(last,end)
        const topLeft=at(ring,margin),topRight=at(ring,end)
        quad(col,last[i],ring[i],topLeft,left)
        quad(col,right,topRight,ring[j],last[j])
        quad(0x79888f,left,inset(margin,.09),inset(end,.09),right)
        quad(0x202e37,inset(margin,.87),topLeft,topRight,inset(end,.87))
        quad(slate,left,topLeft,inset(margin,.87),inset(margin,.09))
        quad(slate,inset(end,.09),inset(end,.87),topRight,right)

        // Fade the sky tint up into the shade. Side panes catch less light.
        const reflection=dz===0?0x486d7e:dx===0?0x335562:0x406170
        const shade=dz===0?0x192e39:dx===0?0x142631:0x172a34
        const post=col===shadow?0x697d86:0x82929a
        for(let n=0;n<count;n++){
          const p=n/count+margin,q=(n+1)/count-margin
          glazing(reflection,shade,inset(p,.09),inset(p,.87),inset(q,.87),inset(q,.09))
          if(n+1<count){
            const r=(n+1)/count+margin
            quad(post,inset(q,.09),inset(q,.87),inset(r,.87),inset(r,.09))
          }
        }
      }
    }
    last=ring
  }
  tier(null,0,8.8,-40,-15.1,3)
  tier(steel,2.95,8.8,-40,-15.1,3)
  tier(shadow,3.17,9.3,-40.55,-15.05,3)
  tier(chalk,3.39,9.3,-40.55,-15.05,3)
  tier(slate,3.39,7.3,-39,-17,2.7)
  tier(steel,6,7.3,-39,-17,2.7)
  tier(shadow,6.25,7.9,-39.6,-16.7,2.7)
  tier(edge,6.46,7.9,-39.6,-16.7,2.7)
  tier(slate,6.46,5.4,-38.4,-20,2.2)
  tier(steel,9.6,5.4,-38.4,-20,2.2)
  tier(shadow,10,6.1,-39,-20,2.2)
  tier(chalk,10.18,6.1,-39,-20,2.2)
  tier(slate,10.18,5.15,-38,-21,2)
  // Carry shade down the recessed wall so the wing stays legible from above.
  tier(0x63737d,11.1,5.15,-38,-21,2)
  tier(slate,12.3,5.15,-38,-21,2)
  tier(shadow,12.8,5.15,-38,-21,2)
  tier(shadow,13.12,10.4,-40.2,-24.2,2.8)
  tier(slate,13.32,10.4,-40.2,-24.2,2.8)
  tier(edge,13.62,10.4,-40.2,-24.2,2.8)
  tier(slate,13.62,9.2,-39,-25.7,2.6)
  tier(0x63737d,13.78,9.2,-39,-25.7,2.6)
  tier(chalk,14.86,9.2,-39,-25.7,2.6)
  tier(shadow,15,9.28,-39.08,-25.62,2.6)
  tier(chalk,16.25,9.55,-39.35,-25.35,2.6,[3,6,2,0,2,6,3,11])
  tier(shadow,16.33,10,-39.8,-24.9,2.6)
  tier(shadow,16.45,10,-39.8,-24.9,2.6)
  tier(edge,16.63,10,-39.8,-24.9,2.6)
  tier(slate,16.63,5.6,-38.4,-26,2.1)
  tier(steel,17.8,5.6,-38.4,-26,2.1)
  tier(shadow,19.12,5.94,-38.74,-25.66,2.1,[2,6,0,0,0,6,2,7])
  tier(shadow,19.28,6.6,-39.4,-25,2.1)
  tier(chalk,19.55,6.6,-39.4,-25,2.1)
  tier(slate,19.55,4,-35,-26,1.5)
  tier(steel,21.7,4,-35,-26,1.5)
  tier(shadow,22,4.6,-35.6,-25.4,1.5)
  tier(edge,22.21,4.6,-35.6,-25.4,1.5)
  for(let i=1;i<7;i++)tri(slate,last[0],last[i+1],last[i])

  for(const x of [-1.8,0,1.8]){
    pole(slate,[x,y+8.28,-38.38],[x,y+8.28,-38.52],.32)
    pole(glass[0],[x,y+8.28,-38.5],[x,y+8.28,-38.56],.23)
  }

  // Offset the forward access hatch from the centre seam.
  block(shadow,-3.2,y+.14,-40.05,1.16,2.05,.14)
  block(chalk,-3.2,y+.21,-40.13,.98,1.91,.08)
  block(0xc79962,-2.96,y+1,-40.2,.32,.09,.09)

  function rail(x,h,z,end){
    const foot=y+h
    for(const rise of [.48,.96])pole(edge,[x,foot+rise,z],[x,foot+rise,end],.042)
    const n=Math.ceil((end-z)/2.5)
    for(let i=0;i<=n;i++){
      const v=z+(end-z)*i/n
      pole(chalk,[x,foot,v],[x,foot+.96,v],.048)
    }
  }
  // Flush plates on the long cabin sides. Keep door furniture and
  // vent slats within a few centimetres of the underlying panel.
  function face(col,x,h,z,height,length){
    const d=Math.sign(x)*length/2
    quad(col,[x,y+h,z-d],[x,y+h+height,z-d],[x,y+h+height,z+d],[x,y+h,z+d])
  }
  for(const s of sides){
    rail(s*9.15,3.39,-37.3,-18.3)
    rail(s*7.75,6.46,-36.7,-19.7)
    rail(s*10.24,13.62,-37.24,-27.18)
    for(const z of [-35,-32,-29]){
      pole(slate,[s*5.08,y+10.5,z],[s*9.4,y+13.15,z],.18)
      pole(steel,[s*5.08,y+11.5,z],[s*7.2,y+13.2,z],.11)
    }
    for(const [w,h,z] of [[8.8,0,-34],[8.8,0,-21],[7.3,3.39,-28],[5.4,6.46,-24],[4,19.55,-31]]){
      face(shadow,s*(w+.045),h+.1,z,1.99,1.12)
      face(chalk,s*(w+.072),h+.17,z,1.85,.95)
      face(0xc79962,s*(w+.105),h+1,z-.24,.09,.31)
    }
    for(const z of [-34,-32,-24]){
      pole(shadow,[s*7.28,y+5.05,z],[s*7.39,y+5.05,z],.28)
      pole(glass[1],[s*7.38,y+5.05,z],[s*7.41,y+5.05,z],.2)
    }
    for(const z of [-29,-25]){
      face(slate,s*8.87,.65,z,1.65,2.55)
      for(let i=0;i<5;i++)face(steel,s*8.91,.76+.31*i,z,.14,2.5)
    }
    block(shadow,s*9.7,y+16.63,-32,.43,.42,.68)
    block(s>0?0x598d7a:0xb5523b,s*9.7,y+17.05,-32,.32,.25,.45)
  }

  // A tapering triangular section leaves clear sky between the three legs.
  function station(h,w,z){
    return [[-w,y+h,z-w*.6],[w,y+h,z-w*.6],[0,y+h,z+w]]
  }
  const foot=station(22.21,3.55,-30),head=station(35.6,.82,-27.8)
  const level=t=>foot.map((a,i)=>a.map((v,d)=>v+t*(head[i][d]-v)))
  for(let i=0;i<3;i++){
    pole(slate,foot[i],head[i],.24)
    const j=(i+1)%3
    for(let n=0;n<3;n++){
      const lo=level(n/3),hi=level((n+1)/3)
      pole(steel,hi[i],hi[j],.13)
      pole(slate,lo[i],hi[j],.11)
      pole(slate,lo[j],hi[i],.11)
    }
  }
  block(shadow,0,y+35.5,-27.8,3.4,.41,3,.56)
  const tip=[0,y+40.6,-27.8]
  pole(slate,[0,y+35.91,-27.8],tip,.16)
  for(const [t,w] of [[1/3,8.5],[1,5.6]]){
    const [,h,z]=level(t)[0]
    pole(slate,[-w,h,z],[w,h,z],.16)
    for(const s of sides){
      const end=[s*w,h,z]
      pole(steel,level(t-.15)[s>0?1:0],end,.105)
      const mid=[s*(w+.3),y+17+(h-y-17)*.42,t===1?-27.6:-31]
      pole(shadow,end,mid,.036)
      // Give the thin stays visible feet where they meet the bridge roof.
      const x=s*9,base=y+16.63,d=t===1?-28:-33
      const rim=[[x-.17,base,d-.2],[x-.17,base,d+.2],[x+.17,base,d+.2],[x+.17,base,d-.2]]
      const toe=[x,base+.24,d]
      for(let i=0;i<4;i++)tri(i%2?slate:0x987753,rim[i],rim[(i+1)%4],toe)
      pole(shadow,mid,[x,base+.16,d],.036)
    }
  }
  return tip
}
