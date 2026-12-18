// Razumnyy, 1985. Four parallel tubes abreast on each shoulder of
// the deckhouse, with a long clear run forward of the retaining straps.
export function tubeBanks({box,near,quad,tri,y}){
  const pale=0xb5c2bf,fog=0x99acac,steel=0x738991,seam=0x50626a,iron=0x34464e
  for(const side of [-1,1]){
    const x=side*4.12
    box(seam,x,3.48,1.3,2.24,.51,2.37)
    box(iron,x,3.99,1.3,3.12,.29,4.84)
    for(const dx of [-1.14,-.38,.38,1.14]){
      const ring=(z,r)=>Array.from({length:8},(_,i)=>{
        const a=(i+.5)*Math.PI/4
        return [x+dx+r*Math.cos(a),y+4.57+r*Math.sin(a),z]
      })
      const fore=ring(-2.81,.36),aft=ring(5.5,.36)
      for(let i=0;i<8;i++){
        const j=(i+1)%8
        quad(i<4?fog:steel,fore[i],fore[j],aft[j],aft[i])
        if(i>0&&i<7){
          tri(iron,fore[0],fore[j],fore[i])
          tri(seam,aft[0],aft[i],aft[j])
        }
      }
      near(()=>{
        // Bevel the closed forward lids, keeping the dark central face.
        const lid=ring(-2.9,.26)
        for(let i=0;i<8;i++){
          const j=(i+1)%8
          quad(pale,fore[i],lid[i],lid[j],fore[j])
        }
        for(let i=1;i<7;i++)tri(seam,lid[0],lid[i+1],lid[i])
      })
    }
    near(()=>{
      for(const z of [.18,2.64,4.59])box(seam,x,4.18,z,3.13,.77,.17)
    })
  }
}
