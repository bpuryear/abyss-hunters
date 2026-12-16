// Original 1987 support ship impression. Heights here are above the main deck.
// Leave the long waist open between the two unequal transfer frames.
export function fleetOiler({block,pole,quad},L,B,y){
  const steel=0x76878a,light=0xa4b1ae,edge=0xbac4bc,shadow=0x506165
  const iron=0x344348,glass=0x1c3541,black=0x202b30,ochre=0xd39a46
  const sides=[-1,1]
  const box=(c,x,h,z,...size)=>block(c,x,y+h,z,...size)
  const rod=(c,x,h,z,u,k,d,r)=>pole(c,[x,y+h,z],[u,y+k,d],r)
  function windows(x,h,z,count,pitch,w,height){
    for(let i=0;i<count;i++){
      const a=z+i*pitch-w/2,b=a+w
      const pane=[[x,y+h,a],[x,y+h+height,a],[x,y+h+height,b],[x,y+h,b]]
      quad(i%4===1?iron:glass,...(x>0?pane:pane.reverse()))
    }
  }

  // A long low accommodation deck, recessed galleries and overhanging wings.
  for(const [h,w,z,len,col] of [[0,15.6,49,25,steel],[2.8,13.6,47,20,light],[5.6,12.8,45,15,light]]){
    box(col,0,h,z,w,2.61,len,1.1)
    box(shadow,0,h+2.61,z,w+1.2,.22,len+1,.95)
    const face=z-len/2-.025
    for(let i=-3;i<=3;i++){
      const x=1.43*i
      quad(glass,[x-.45,y+h+1.86,face],[x+.45,y+h+1.86,face],
        [x+.45,y+h+1.12,face],[x-.45,y+h+1.12,face])
    }
    box(iron,0,h+2.23,face,w-2.3,.38,.12)
    for(const s of sides){
      windows(s*(w/2+.03),h+1.18,z-len*.32,7,len*.105,.76,.7)
      box(edge,s*(w/2+.57),h+2.65,z,.1,.14,len-1)
      box(shadow,s*(w/2+.04),h,z+len*.4,.1,1.95,.92)
    }
  }
  box(steel,0,8.4,46,10,2.6,10,.8)
  box(iron,0,8.13,39.8,B*.915,.25,6.22,.85)
  box(shadow,0,8.38,39.8,B*.94,.28,6.4,.85)
  box(light,0,8.66,39.8,B*.91,1.13,6,1)
  box(glass,0,9.79,39.8,B*.91,1.04,6,1,-.33)
  box(edge,0,10.83,39.47,B*.945,.24,6.4,1)
  box(shadow,0,11.07,39.47,B*.9,.12,6,.9)
  for(let i=-6;i<=6;i++)box(light,i*1.36,9.77,36.79,.135,1.09,.15,0,-.33)
  for(const s of sides){
    for(let i=0;i<4;i++)box(light,s*B*.455,9.77,38+i*1.16,.15,1.09,.14,0,-.33)
    for(const z of [38.8,41.6])rod(steel,6*s,5.6,z,9.3*s,8.45,z,.17)
    // Circular raft canisters on cradles against the front bulkhead.
    box(iron,4*s,2.85,36.64,3.6,.24,.88)
    rod(edge,2.5*s,3.5,36.61,5.5*s,3.5,36.61,.46)
    for(const x of [3,5])rod(steel,s*x,3.5,36.61,s*(x+.14),3.5,36.61,.49)
  }
  // Non-skid mats and plated ends where the stays meet the bridge wings.
  for(const s of sides){
    box(iron,s*5,11.19,38,.58,.12,.73)
    box(ochre,s*5,11.31,38,.24,.21,.42)
    box(shadow,s*4,11,46,.6,.17,.73)
    box(edge,s*4,11.17,46,.25,.22,.42)
    for(let i=0;i<5;i++){
      const x=s*(3.8+.94*i)
      box(iron,x,11.19,40.54,.87,.03,1.35)
      box(0x657073,x,11.22,40.54,.77,.025,1.23)
    }
    // Short rails across the back edge leave the lamp's face unobstructed.
    for(const h of [11.7,12.17])rod(light,s*5.35,h,42.28,s*8.15,h,42.28,.046)
    for(let i=0;i<3;i++)rod(edge,s*(5.35+1.4*i),11.19,42.28,s*(5.35+1.4*i),12.19,42.28,.047)
  }
  box(iron,0,11.19,39,2.6,.17,1.89,.22)
  box(steel,0,11.36,39,2.39,.25,1.69,.16)
  for(let j=-3;j<=3;j++)box(edge,0,11.61,39+j*.2,1.8,.046,.095)
  // Raked exhaust casing with a dark cap.
  box(steel,0,0,65.5,11,2.82,10,1.2)
  box(shadow,0,2.82,65.5,11.5,.22,10.6,1.3)
  box(light,0,3,64,8,3.1,9,1,1)
  box(0x514a44,0,6.1,65,5.8,4.39,7,1.25,1.24)
  box(0x994c35,0,10.49,66.24,5.8,.96,7,1.25,.26)
  box(edge,0,11.45,66.5,5.8,.55,7,1.25,.15)
  box(black,0,12,66.65,5.85,1.85,7.05,1.27,.5)
  for(const s of sides){
    rod(iron,s*1.28,13.8,67.15,s*1.28,14.38,67.15,1.03)
    for(let i=0;i<5;i++)box(iron,4.02*s,3.65+i*.35,64.4+i*.11,.09,.19,4.8)
    // Davits and suspended enclosed launches.
    const x=8.35*s
    for(const z of [50,56]){
      rod(light,s*7.35,2.8,z,s*7.35,6.8,z,.16)
      rod(light,s*7.35,6.8,z,x,7.42,z,.16)
      rod(black,x,7.42,z,x,4.7,z,.05)
    }
    box(iron,x,3.6,53,1.74,.44,7.35,.77)
    box(0xc96b34,x,4.04,53,2.26,.78,8.46,1.04)
    box(edge,x,4.82,53,1.92,.6,7.08,.9)
    windows(x+.98*s,4.94,51.1,5,.95,.59,.33)
    // Open galleries forward of the launches. Carry the upper rail aft
    // along the exposed edge of the funnel deck as well.
    for(const [x,h,z,len] of [[8.27,2.82,38,10],[7.27,5.62,38,8],[5.61,3.04,61.6,7.8]]){
      box(edge,x*s,h+.91,z+len/2,.076,.077,len)
      for(let i=0;i<5;i++)box(light,x*s,h,z+i*len/4,.083,.95,.09)
    }
    rod(iron,s*4,11,46,0,18.8,47,.053)
    rod(iron,s*5,11.2,38,0,18.8,47,.047)
  }
  rod(steel,0,11,46,0,19,47,.26)
  rod(iron,0,18.9,47,0,22,47.4,.112)
  for(const [h,w,z] of [[15,9,46.5],[18.7,6,47]])box(light,0,h,z,w,.23,.32)
  box(edge,0,21.9,47.4,.37,.56,.37)

  // Runs of pipe beneath the catwalk. The arch bases interrupt the walkway.
  for(let i=-2;i<=2;i++)rod(i===0?0x96533d:steel,i*.8,1.48,-56,i*.8,1.48,37,.26)
  for(const [a,b] of [[-55,-34],[-29,6.5],[11.5,36.5]]){
    const mid=(a+b)/2,len=b-a
    box(light,0,2.55,mid,2.56,.29,len)
    for(const s of sides){
      box(iron,s*1.17,3.67,mid,.092,.096,len)
      for(let j=0;j<=5;j++)box(steel,s*1.17,0,a+.12+(len-.24)*j/5,.16,3.74,.21)
    }
  }
  for(const [z,r] of [[-48,1.18],[-41,0],[-21,1.35],[-10,.92],[1,0],[18,1.28],[27,0]]){
    box(shadow,0,0,z,13.8,1.25,.72)
    for(const s of sides){
      if(r){
        rod(iron,s*5.8,0,z,s*5.8,1.31,z,r)
        rod(steel,s*5.8,1.31,z,s*5.8,1.52,z,r*.88)
      }else{
        const len=z===27?5.6:3.3
        box(steel,s*5.6,0,z,2.8,1.54,len,.38)
        box(shadow,s*5.6,1.54,z,3,.22,len+.2,.42)
        for(const d of sides)box(iron,s*7.02,.68,z+d*len*.2,.08,.58,len*.28)
      }
    }
  }

  // Continuous square sections share corners through the bends of the hoses.
  function hose(x,h,z,length,sag){
    let prev
    for(let j=0;j<=8;j++){
      const t=j/8,k=3*t-1.5
      const v=y+h+sag*(Math.cosh(k)-Math.cosh(1.5))
      const slope=3*sag*Math.sinh(k)/length
      const r=.176/Math.hypot(1,slope)
      const ring=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>[x+a*.176,v+b*r,z+t*length-b*r*slope])
      if(prev)for(let i=0;i<4;i++)quad(black,prev[i],ring[i],ring[(i+1)%4],prev[(i+1)%4])
      prev=ring
    }
  }
  for(const [mid,h] of [[-.195*L,10],[.055*L,12.4]]){
    box(iron,0,0,mid,16,1.8,5)
    box(steel,0,1.8,mid,16.4,.26,5.2)
    box(iron,0,h-.91,mid,12.6,.29,1.48)
    box(light,0,h-.62,mid,13,.82,1.55)
    box(shadow,0,h+.2,mid,13.45,.24,1.8)
    box(edge,0,h+1.26,mid,12,.1,.12)
    for(const s of sides){
      const x=s*6.65,u=s*5
      box(ochre,x,2.06,mid,1.77,1.38,3.8)
      for(const d of sides){
        rod(light,x,3.3,mid+d*1.37,u,h,mid+d*.45,.34)
        rod(iron,x,2.06,mid+2*d,u,h,mid,.061)
      }
      box(shadow,u,h-1.8,mid,2.08,.48,2.22)
      box(edge,u,h+.4,mid,.12,.94,.12)
      box(edge,s*1.7,h+.4,mid,.12,.94,.12)
      const tip=h*.79
      rod(ochre,x,3.1,mid,x,tip,mid+8,.235)
      rod(black,u,h+.22,mid,x,tip,mid+8,.07)
      rod(iron,u,h,mid,x,0,mid-7,.053)
      // Ladder at the outer edge of the work deck.
      for(const d of sides)box(light,s*8.03,0,mid+.4*d,.1,3.05,.1)
      for(let i=1;i<=5;i++)box(steel,s*8.03,i*.38,mid,.14,.09,.8)
      box(ochre,7.9*s,2.05,mid-1.51,.21,.87,.22)
      box(ochre,7.9*s,2.05,mid+1.51,.21,.87,.22)
      box(ochre,x,tip-.32,mid+8,1.58,.64,.72)
      box(steel,x,tip-.3,mid,1.58,.6,.89)
      rod(steel,u,h-1.6,mid,x,tip,mid,.16)
      // Stagger the two sides vertically so each span reads in profile.
      hose(x,tip,mid,8,s>0?3.69:1.88)
    }
  }

  // Raised forecastle workshop, slim foremast and low mooring fittings.
  box(steel,0,0,-60,10.6,3.14,9.8,.88)
  box(light,0,3.14,-60,11.2,.32,10.4,.88)
  rod(light,0,3.46,-60,0,12,-59.3,.2)
  rod(iron,0,12,-59.3,0,14,-59.15,.085)
  box(steel,0,10.2,-59.45,6,.21,.27)
  for(const s of sides){
    box(edge,s*5.4,4.38,-60,.085,.085,8.6)
    for(let i=-2;i<=2;i++)box(light,s*5.4,3.45,-60+2.15*i,.09,.96,.09)
    windows(5.33*s,1.94,-63,5,1.44,.77,.55)
    rod(iron,4.8*s,3.46,-56,0,12,-59.3,.05)
    rod(iron,3*s,2.24,-70,0,12,-59.3,.05)
    for(const z of [-70,74]){
      box(steel,s*3,0,z,2.25,1.37,3.8,.5)
      rod(iron,s*3,1.37,z,s*3,2.13,z,.83)
      rod(light,s*3,2.13,z,s*3,2.29,z,.91)
    }
  }
  return [0,y+21.75,47.49]
}
