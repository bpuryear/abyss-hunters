// Fort-class stores ship impression. Heights relative to the hull sheer datum.
// The deck fan crowns above that datum, so the coamings extend down into it.
export function fortStores({block,pole,quad},L,B,y){
  const steel=0x85969e, wall=0xaab9bf, edge=0xc6d0cf, slate=0x53656d
  const deck=0x404f54, glass=0x203841, dark=0x263338, line=0xe4e3cf
  const buff=0xc99854, orange=0xc85c32, sides=[-1,1]
  const box=(color,x,h,z,w,d,l,c=0,r=0)=>block(color,x,y+h,z,w,d,l,c,r)
  const rod=(color,x,h,z,X,H,Z,r)=>pole(color,[x,y+h,z],[X,y+H,Z],r)
  function panel(color,s,x,h,z,w,d){
    const a=s*x,b=z-s*w/2,e=z+s*w/2
    quad(color,[a,y+h,b],[a,y+h+d,b],[a,y+h+d,e],[a,y+h,e])
  }

  // Overhanging stern platform with contrasting rubbed edges and painted circle.
  const pad=L/2-20
  box(steel,0,0,pad,16,1.07,36,3)
  box(slate,0,1.07,pad,B-.5,.36,37,3.5)
  box(deck,0,1.43,pad,B-.7,.12,36.8,3.5)
  function stripe(x,z,w,l,color=line){
    const h=y+1.58,a=x-w/2,b=x+w/2,f=z-l/2,t=z+l/2
    quad(color,[a,h,f],[a,h,t],[b,h,t],[b,h,f])
  }
  for(const s of sides){
    stripe(10*s,pad,.26,30)
    stripe(1.85*s,pad,.68,5.8)
    stripe(0,pad+15*s,19.74,.26)
    stripe(0,pad+11*s,.28,7)
    for(let i=0;i<8;i++){
      stripe(7.9*s,pad-12+i*3.4,.2,1.65,buff)
      box(steel,10.9*s,1.55,pad-12+i*3.4,.42,.18,.66)
    }
  }
  stripe(0,pad,3.02,.66)
  const arc=(i,r)=>[Math.sin(i*Math.PI/24)*r,y+1.58,pad+Math.cos(i*Math.PI/24)*r]
  for(let i=0;i<48;i++)quad(line,arc(i,6.35),arc(i,6.74),arc(i+1,6.74),arc(i+1,6.35))

  // Hangar, inset shutter and outboard galleries.
  box(steel,0,0,42.5,20,10,23,1)
  box(slate,0,10,42.5,20.8,.35,23.8,1.3)
  box(0x75878b,0,10.35,42.5,20.7,.33,23.7,1.3)
  box(deck,0,10.68,43,12,.14,15,.8)
  for(const z of [38,44]){
    box(dark,0,10.82,z,6,.24,3.8)
    for(const s of sides)box(steel,s*1.4,11.06,z,2.62,.29,3.35)
  }
  box(dark,0,1.56,54.04,14.2,7.75,.14)
  box(steel,0,1.64,54.13,13.5,7.24,.14)
  for(let i=1;i<10;i++)box(slate,0,1.63+i*.72,54.2,13.48,.08,.07)
  box(wall,0,9.31,54.3,15.8,.45,.8)
  for(const s of sides){
    box(wall,s*7.47,1.55,54.24,.72,7.76,.68)
    box(slate,s*9,10.68,45,1.7,1,11,.32)
    for(let i=0;i<5;i++){
      const z=34+i*4.2
      panel(slate,s,10.04,2,z,3.65,5.65)
      panel(i===0?deck:steel,s,10.08,2.35,z,3.23,4.94)
      if(i===0){
        for(let j=0;j<6;j++)panel(steel,s,10.12,2.7+j*.73,z,2.95,.32)
      }else if(i===3){
        panel(dark,s,10.12,2.58,z,1.96,3.62)
        panel(wall,s,10.15,2.65,z,1.67,3.31)
        panel(glass,s,10.18,4.67,z,.73,.72)
        box(slate,s*10.36,2.32,z,.87,.19,2.53)
      }
      box(wall,s*10.17,1.2,z-1.95,.42,8.8,.25)
      panel(dark,s,10.06,8.54,z,2.94,.75)
    }
    panel(deck,s,10.05,7.46,42.5,20,.37)
    box(wall,s*10.45,7.83,42.5,1.01,.28,20)
    rod(edge,s*10.91,9,32.5,s*10.91,9,52.5,.064)
    for(let j=0;j<=5;j++)rod(edge,s*10.91,8.11,32.5+j*4,s*10.91,9,32.5+j*4,.057)
  }

  // Stepped accommodation and a wraparound wheelhouse with deep brows.
  box(steel,0,0,21.5,20,4,19,1.4)
  for(let i=0;i<3;i++){
    const h=4+i*3.1,w=15-i*.55
    box(wall,0,h,21.5,w,2.85,19,1)
    box(slate,0,h+2.85,21.5,w+.88,.25,19.72,1.23)
    for(const s of sides){
      for(let j=0;j<8;j++)panel(glass,s,w/2+.045,h+1.23,14.3+j*2.05,.91,.84)
      box(edge,s*(w/2+.15),h+.91,21.5,.34,.15,16.9)
    }
    for(let j=-3;j<=3;j++)box(glass,j*1.62,h+1.2,11.97,1,.81,.11)
  }
  box(steel,0,13.3,16.4,22.2,.54,10.4,1.45)
  box(wall,0,13.84,16.4,20.2,1.31,8.6,1)
  box(glass,0,15.15,16.4,20,1.36,8.4,1,-.28)
  box(slate,0,16.51,16.12,21.7,.23,9.8,1.4)
  box(steel,0,16.74,16.12,21.64,.31,9.74,1.4)
  for(let j=-6;j<=6;j++)box(wall,j*1.46,15.15,12.17,.16,1.36,.21,0,-.28)
  for(const s of sides){
    for(let j=0;j<5;j++)box(wall,s*10,15.15,13.4+j*1.46,.22,1.36,.16,0,-.28)
    rod(steel,s*6.85,9.86,14,s*10.33,13.38,14,.25)
    // Enclosed boats in paired davits.
    for(const z of [19,26]){
      box(slate,s*8.16,4,z,.45,4.38,.46)
      rod(edge,s*8.16,8.32,z,s*10.35,9.1,z,.18)
      rod(dark,s*10.35,9.1,z,s*10.35,6.45,z,.052)
    }
    box(orange,s*9.94,5.45,22.5,2.68,1.21,9.35,1.22)
    box(line,s*9.94,6.66,22.5,2.49,.32,8.92,1.11)
    box(orange,s*9.94,6.98,22.5,2.12,.82,6.25,.94)
    panel(glass,s,11.04,7.18,21.3,1.45,.39)
  }
  // Tripod footplates and two raised roof vents behind the bridge lights.
  box(slate,0,17.05,15,1.28,.19,1.34,.16)
  for(const s of sides){
    box(slate,s*3,17.05,19,1.12,.19,1.1,.12)
    box(steel,s*3,17.24,19,.74,.18,.76,.09)
    box(slate,s*6.4,17.05,17.5,2.12,.15,2.9,.19)
    box(wall,s*6.4,17.2,17.5,1.86,.58,2.64,.17)
    box(dark,s*6.4,17.78,17.5,1.54,.05,2.32)
    for(let j=-4;j<=4;j++)box(steel,s*6.4,17.83,17.5+j*.25,1.64,.09,.128)
    for(const h of [17.59,18.07])rod(edge,s*10.49,h,15.55,s*10.49,h,19.3,.047)
    for(let i=0;i<4;i++){
      const z=15.55+i*1.25
      box(slate,s*10.49,17.05,z,.2,.12,.21)
      rod(wall,s*10.49,17.16,z,s*10.49,18.11,z,.055)
    }
    box(slate,s*5.7,17.05,12.53,4.78,.028,1.55)
    for(let j=0;j<6;j++)box(steel,s*(3.78+j*.77),17.078,12.53,.72,.019,1.44)
    box(buff,6.4*s,17.05,11.61,5.8,.024,.095)
  }
  // Raked blue-grey uptake and open tripod.
  box(steel,0,13.3,26,7.5,6.7,7.8,1.68,1.5)
  box(0x425c71,0,20,27.5,7.5,1.55,7.8,1.68,.35)
  box(dark,0,21.55,27.85,7.5,1.18,7.8,1.68,.26)
  for(const s of sides){
    rod(dark,s*1.57,22.73,28,s*1.57,23.26,28,1.16)
    rod(steel,s*3,17.05,19,0,25,16.7,.23)
    for(let i=0;i<5;i++)panel(slate,s,3.79,15+i*.68,26.52+i*.15,3.68,.34)
  }
  rod(wall,0,17.05,15,0,28.5,17.45,.31)
  for(const h of [22,25.5])box(edge,0,h,15+(h-17)*.214,h===22?10:6,.23,.47)
  rod(dark,0,28.5,17.45,0,31.6,18.1,.1)

  // Long forward well. Raised covers alternate with open transfer portals.
  for(const z of [-59,-42,-26,-5]){
    const l=z===-59?8:11.7
    box(dark,0,0,z,13.8,1.92,l,.55)
    box(steel,0,1.92,z,14.1,.26,l+.32,.63)
    for(let i=-2;i<=2;i++)box(deck,i*2.68,2.18,z,2.53,.16,l-.38)
  }
  for(const station of [-51,-15]){
    // Stagger the aft portal to leave a clear gap between its legs in profile.
    const skew=station===-15?-1.74:0
    for(const h of [15.35,16.23])
      rod(h>16?wall:slate,-8.3,h,station-skew,8.3,h,station+skew,.32)
    for(const s of sides){
      const x=s*8.3,z=station+s*skew
      box(deck,x,0,z,2.54,2.8,4.74,.42)
      box(wall,x,2.8,z,1.42,15,1.43)
      box(slate,x,17.8,z,1.82,.4,1.88)
      box(buff,x,18.2,z,1.12,.7,1.14)
      rod(steel,x,11.36,z,x*.42,15.35,station+s*skew*.42,.29)
      for(const t of sides){
        rod(steel,x,2.62,z+t*2.03,x,10.35,z+t*.53,.24)
        box(slate,x,10.94,z+t*.73,.65,3.72,.11)
        box(slate,x,0,z+t*9,.85,1.15,1.22)
        rod(dark,x,17.55,z+t*.65,x,1,z+t*9,.057)
      }
      box(slate,x,9.95,z,3.38,.42,2.73)
      box(buff,s*9.82,10.37,z,.37,.93,2.37)
      box(steel,s*10,0,z,1.18,3.14,2.12)
    }
  }
  // Twin lattice derricks flanking the forward holds.
  for(const [z,t] of [[-68,1],[5,-1]]){
    box(steel,0,0,z,4.2,5.6,4.3,1)
    box(slate,0,5.6,z,4.6,.76,4.7,1)
    box(wall,0,6.36,z,3.46,5,3.47,.5)
    box(slate,0,11.36,z,2.09,1.55,1.65)
    box(glass,0,9.15,z+t*1.83,2.26,1.18,.31)
    for(const s of sides){
      const x=s*4.85,reach=12+s*1.45,tip=z+t*reach
      rod(steel,s*1.38,6.68,z,x,12.7,tip,.38)
      rod(edge,s*1.38,8.17,z,x,13.24,tip,.22)
      rod(dark,0,12.82,z,x,13.24,tip,.068)
      rod(dark,x,12.7,tip,x,9.64,tip,.071)
      box(buff,x,9.18,tip,.64,.63,.62)
      for(let i=1;i<=5;i++){
        const a=i/6
        rod(steel,s*(1.38+3.47*a),6.68+6.02*a,z+t*reach*a,s*(1.38+3.47*a),8.17+5.07*a,z+t*reach*a,.1)
      }
    }
  }
  for(const s of sides){
    box(steel,s*3,0,-77,2.27,2.13,4.81,.5)
    rod(dark,s*3,2.13,-77,s*3,2.93,-77,1)
  }
  return [0,y+31.6,18.1]
}
