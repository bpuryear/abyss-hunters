// Dnestr, 1987. Two covered foundations on a common platform, with
// the cargo derricks resting inboard of them. No guns on this fit.
export function keldaBow({block,pole,rail,quad,tri,closeOnly}){
  const pale=0xc6c7b8,steel=0x9a9e96,deck=0x545957,ink=0x202c32
  const shade=0x53616a,canvas=0x888981,wire=0x373f40
  const sheer=z=>6.4+Math.max(0,-56-z)*.088
  const sides=[-1,1]
  function guard(points,y){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i]
      const n=Math.ceil(Math.hypot(u-x,v-z)/2.2)
      for(let j=0;j<n;j++){
        const a=x+(u-x)*j/n,b=z+(v-z)*j/n
        rail(steel,[a,y,b],[a,y+.96,b],.044)
      }
      for(const h of [.48,.94])rail(steel,[x,y+h,z],[u,y+h,v],.038)
    }
  }
  function drum(col,x,y,z,r,h,n){
    const rim=Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n
      return [x+r*Math.cos(a),y+h,z+r*Math.sin(a)]
    })
    for(let i=0;i<n;i++){
      const a=rim[i],b=rim[(i+1)%n]
      quad(col,[a[0],y,a[2]],a,b,[b[0],y,b[2]])
      if(i>0&&i<n-1)tri(col,rim[0],b,a)
    }
  }
  // The jackstaff and centreline bitts follow the rise of the forecastle.
  pole(steel,[0,sheer(-78.7),-78.7],[0,12.7,-78.7],.075,'base')
  function bitts(x,z,dx,dz){
    const y=sheer(z)
    block(ink,x,y-.14,z,.8+Math.abs(dx),.28,.8+Math.abs(dz))
    for(const t of sides){
      const u=x+t*dx/2,v=z+t*dz/2
      pole(ink,[u,y+.13,v],[u,y+.88,v],.26,'both')
      pole(pale,[u,y+.87,v],[u,y+.98,v],.31,'base')
    }
  }
  closeOnly(()=>bitts(0,-75,0,1.85))

  // Platform, cargo hatch, winch house and the kingpost crosshead.
  block(pale,0,6.4,-52.2,6.8,3.02,6.1)
  block(pale,0,9.35,-52.2,17.5,.37,7.6,1.45)
  block(steel,0,9.72,-52.2,17.4,.065,7.5,1.44)
  block(shade,0,6.4,-44.8,6.2,.92,5.6,.62)
  block(steel,0,7.32,-44.8,6.4,.19,5.8,.64)
  block(pale,0,6.4,-35.7,14.2,3.1,7.6,1.2)
  block(steel,0,9.5,-35.7,14.5,.21,7.9,1.27)
  block(pale,0,6.4,-29,12.6,2.55,3.6)
  block(pale,0,18.5,-29,12.5,.83,1.35)
  block(steel,0,19.33,-29,13.1,.14,1.85)
  block(steel,0,9.52,-44,1.42,.22,9)
  block(steel,0,9.48,-31.12,1.42,.22,1.48)
  block(pale,0,8.95,-29,1.45,.75,3.12)
  closeOnly(()=>{
    for(const s of sides){
      guard([[s*.66,-48.45],[s*.66,-39.56]],9.74)
      for(let j=0;j<9;j++){
        const z=-48.3+j*.3,y=9.48-.36*j
        block(steel,s*4.45,y,z,1,.13,.32)
      }
      for(const t of sides){
        const u=4.45*s+t*.48
        rail(pale,[u,9.6,-48.49],[u,6.4,-45.77],.1)
        rail(steel,[u,10.53,-48.49],[u,7.35,-45.77],.058)
        for(let j=0;j<=2;j++)rail(steel,[u,9.6-1.6*j,-48.49+1.36*j],[u,10.55-1.6*j,-48.49+1.36*j],.05)
      }
    }
    for(let x=-2;x<=2;x++)block(canvas,x,7.51,-44.8,.075,.07,5.64)
    guard([[-7.3,-56],[7.3,-56]],9.77)
    guard([[-6.5,-29.88],[6.5,-29.88]],19.46)
    guard([[6.5,-28.12],[-6.5,-28.12]],19.46)
    block(steel,0,9.32,-56.72,5.5,.25,1.45)
    guard([[-2.7,-55.94],[-2.7,-57.4],[2.7,-57.4],[2.7,-55.94]],9.56)
  })

  for(const s of sides){
    // The chain runs outboard to the hawse and inboard to the locker.
    const x=2*s
    block(ink,x,sheer(-63)-.41,-63,2.3,.85,4.6,.51)
    drum(wire,x,7.12,-62.2,1,1,10)
    drum(pale,x,8.12,-62.2,1.06,.23,10)
    block(shade,x,7.18,-64.2,1.44,.85,1.66)
    pole(ink,[x,7.7,-64.3],[s*4.48,7.54,-66.55],.17,'both')
    closeOnly(()=>{
      drum(ink,x,8.35,-62.2,.32,.16,6)
      drum(ink,4.48*s,sheer(-66.55)-.08,-66.55,.68,.26,10)
      drum(ink,.86*s,7.26,-66.88,.49,.26,8)
      rail(ink,[1.52*s,7.72,-63.96],[.86*s,7.48,-66.88],.16)
      for(let i=1;i<7;i++){
        const t=i/7,u=s*(2+2.48*t),v=-64.3-2.25*t
        rail(shade,[u-.11,7.9-.16*t,v-.11],[u+.11,7.9-.16*t,v+.11],.085)
      }
      block(pale,x,6.74,-60.66,2.45,1,.22)
      bitts(5.35*s,-58.9,1.36,0)
      bitts(3.28*s,-71.2,.6,1.15)
      for(const z of [-69,-61]){
        const u=s*(z===-69?6.1:8.14)
        block(ink,u,sheer(z)-.1,z,1.15,.28,1.55)
        for(const j of sides)rail(ink,[u-.48,sheer(z)+.18,z+j*.47],[u+.48,sheer(z)+.18,z+j*.47],.21)
      }
    })
    const cx=5.5*s
    drum(pale,cx,6.4,-52.2,2.78,3,16)
    drum(deck,cx,9.785,-52.2,2.87,.25,16)
    drum(canvas,cx,10.035,-52.2,2.6,.47,12)
    closeOnly(()=>{
      for(let i=-5;i<=5;i++){
        const a=i*Math.PI/10,u=cx+s*2.78*Math.cos(a),v=-52.2+2.78*Math.sin(a)
        rail(steel,[u,6.4,v],[u,9.36,v],.105)
      }
      drum(steel,cx,10.505,-52.2,2.17,.09,8)
      guard([[7.3*s,-56],[8.72*s,-54.55],[8.72*s,-49.85],[7.3*s,-48.44],[3.1*s,-48.44]],9.76)
      guard([[2.5*s,-39.6],[5.96*s,-39.6],[7.2*s,-38.4],[7.2*s,-33.1],[6*s,-31.8]],9.7)
    })
    // The pipes continue into the forward pump room. A reel sits
    // alongside each run, clear of the passage to the side walk.
    for(const a of [2.97,3.64,4.21])
      pole(a===3.64?shade:steel,[s*a,7.05,-27.25],[s*a,7.05,-23],a===4.21 ? .18 : .27,'both')
    pole(shade,[5.1*s,7.83,-25],[8*s,7.83,-25],.2)
    block(shade,s*6.56,6.4,-25,2.9,.36,2.86)
    pole(wire,[5.5*s,7.83,-25],[7.6*s,7.83,-25],.92,'both')
    for(const u of [5.49,7.61]){
      pole(steel,[(u-.1)*s,7.83,-25],[(u+.1)*s,7.83,-25],1.07)
      block(pale,(u+(u>6 ? .22 : -.22))*s,6.76,-25,.26,1.32,.42)
    }
    closeOnly(()=>{
      for(const u of [5.95,6.37,6.79,7.21])
        pole(ink,[u*s,7.83,-25],[(u+.08)*s,7.83,-25],.962)
      for(const u of [2.97,3.64,4.21])
        pole(shade,[u*s,7.05,-23.23],[u*s,7.05,-23.05],u===4.21 ? .23 : .32)
      block(shade,s*3.56,6.4,-25,1.98,.47,.32)
      block(steel,s*7.12,6.48,-35.5,.09,2.07,1.08)
      block(ink,s*7.18,7.65,-35.5,.05,.48,.55)
      for(const z of [-37.66,-33.8])
        block(shade,s*7.1,8.15,z,.09,.52,.84)
      block(steel,s*2.15,6.5,-55.27,1.02,2.13,.12)
      block(ink,s*2.15,7.73,-55.36,.56,.56,.08)
    })
    // Flared pair of derricks with open space below the runners.
    const heel=[s*5.15,10.96,-36.6],tip=[s*1.72,10.5,-53.8]
    drum(pale,heel[0],9.71,heel[2],1.08,1.25,8)
    pole(pale,heel,tip,.37)
    block(steel,tip[0],9.785,tip[2],1,.73,1.25)
    rail(wire,[s*5.87,19.9,-29.7],tip,.064)
    closeOnly(()=>{
      const head=[tip[0],11.5,tip[2]]
      rail(steel,head,tip,.145)
      rail(steel,head,[heel[0],11.94,heel[2]],.108)
      for(let i=0;i<5;i++){
        const t=i/5,u=heel[0]+t*(tip[0]-heel[0]),v=heel[2]-17.2*t,y=heel[1]-.46*t
        rail(pale,[u,y,v],[u,y+1,v],.119)
      }
      rail(wire,[s*5.87,19.55,-29.7],head,.046)
      pole(shade,[s*3.74,10.42,-33.7],[s*5.8,10.42,-33.7],.6)
      for(const i of [3.7,5.8])block(steel,s*i,9.71,-33.7,.22,1.38,1.64)
    })
    const post=5.87*s
    block(pale,post,8.9,-29,1.26,11.25,1.52)
    block(pale,s*7.38,18.84,-29,3.68,.54,1.86)
    block(steel,s*7.38,19.38,-29,3.72,.12,1.94)
    pole(steel,[post,20.15,-29],[post,21,-29],.39,'base')
    pole(pale,[post,16.82,-29],[s*9.1,18.96,-29],.18)
    closeOnly(()=>{
      guard([[6.54*s,-29.93],[9.18*s,-29.93],[9.18*s,-28.07],[6.54*s,-28.07]],19.5)
      for(let i=0;i<5;i++)block(shade,s*(6.88+i*.48),18.66,-29,.16,.23,1.56)
      for(const i of sides)rail(steel,[post+i*.29,8.95,-28.05],[post+i*.29,19.34,-28.05],.056)
      for(let j=0;j<=4;j++){
        for(const i of sides)rail(steel,[post+i*.29,9.25+j*2.28,-28.32],[post+i*.29,9.25+j*2.28,-28.05],.06)
      }
      for(let i=0;i<24;i++)rail(steel,[post-.29,9.25+i*.43,-28.05],[post+.29,9.25+i*.43,-28.05],.045)
    })
  }
}
