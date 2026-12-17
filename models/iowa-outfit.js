// The late-service skyline. Heights are measured from the weather deck.
// Keep air between the antenna frames so they read against a bright sky.
export function iowaOutfit({block,pole,quad},y){
  const black=0x27343b,navy=0x3a474e,steel=0x758692,edge=0xa4adb1,ivory=0xd8d9cd
  const foot=(x,h,z)=>[x,y+h,z]
  const rod=(col,a,b,r)=>pole(col,foot(...a),foot(...b),r)
  function drum(col,x,h,z,height,r){
    rod(col,[x,h,z],[x,h+height,z],r)
  }
  function yard(x,h,z,w){
    rod(black,[x-w,h,z],[x+w,h,z],.17)
    for(const s of [-1,1]){
      const u=x+s*w
      rod(navy,[x,h-2.6,z],[u,h,z],.125)
      rod(black,[u,h,z],[u,h+1.8,z],.066)
    }
  }
  function director(z,h){
    drum(steel,0,h,z,2.53,1.9)
    drum(edge,0,h+2.49,z,.36,2.08)
    block(steel,0,y+h+2.82,z,9.26,1.06,1.58,.26)
    for(const side of [-1,1]){
      rod(navy,[side*3.02,h+3.83,z],[side*1.87,h+5.3,z],.15)
      rod(navy,[side*1.81,h+3.83,z],[side*1.81,h+5.24,z],.18)
    }
    rod(edge,[-2.29,h+5.33,z],[2.29,h+5.33,z],.73)
  }
  function screen(x,h,z,angle){
    const point=(u,v)=>[x+u*Math.cos(angle),h+v,z+u*Math.sin(angle)]
    for(const v of [0,1.6,3.2])rod(black,point(-3.7,v),point(3.7,v),.14)
    for(let i=-3;i<=3;i++){
      const a=point(i*1.19,0),b=point(i*1.19,3.2)
      rod(navy,a,b,.11)
      if(i!==3)rod(navy,a,point((i+1)*1.19,3.2),.061)
    }
    drum(black,x,h-1.1,z,1.55,.47)
  }
  // Open lattice on the foremast and a dark director above the bridge.
  director(-37.05,19.55)
  director(47.8,12.46)
  screen(0,32.1,-30.3,-.33)
  rod(navy,[0,30.98,-30.3],[0,30.98,-28.55],.27)
  yard(0,30.9,-28.5,7.05)
  for(const s of [-1,1]){
    const x=s*7.52
    drum(steel,x,16.6,-31.8,1.61,.87)
    drum(black,x,18.1,-31.8,.31,1.03)
    drum(ivory,x,18.4,-31.8,1.27,.85)
    drum(ivory,x,19.6,-31.8,.26,.61)
    rod(navy,[s*8.7,16.6,-34],[s*9.36,24.1,-35.3],.107)
    // Platforms, lockers and pale electronics housings beside the stacks.
    for(const z of [-7,23]){
      const u=s*6.47
      block(navy,u,y+9.54,z,3.68,.52,7.4,.6)
      for(const dz of [-2.54,2.54])
        rod(steel,[s*7,7.71,z+dz],[s*8.1,9.64,z+dz],.175)
      block(steel,u,y+10,z,2.98,1.7,5.82,.44)
      block(navy,u,y+11.65,z,3.18,.21,6.12,.38)
      drum(edge,u,11.85,z,1.3,1.12)
      drum(black,u,13.1,z,.42,.99)
      drum(0xeeeae0,u,13.51,z,1.75,.87)
      drum(ivory,u,15.25,z,.31,.72)
      rod(navy,[u,10,z-3.2],[u,18,z-3.2],.118)
    }
    for(const z of [3.2,12.8]){
      block(steel,s*3.74,y+7.54,z,2.4,3.12,5.58,.27)
      block(edge,s*3.74,y+10.61,z,2.69,.22,5.73,.34)
      for(const d of [-1.8,0,1.8]){
        const x=s*4.95
        const at=(a,b)=>foot(x,a,z+s*b+d)
        quad(navy,at(8,-.8),at(10.32,-.8),at(10.32,.8),at(8,.8))
      }
    }
  }
  // Step up the silhouette between the forward stack and the bridge.
  drum(steel,0,0,-16.8,11.6,2.58)
  drum(navy,0,11.44,-16.8,.38,2.76)
  drum(steel,0,11.8,-16.8,6.47,1.54)
  drum(steel,0,18.26,-16.8,3.0,2.12)
  drum(navy,0,21.24,-16.8,.55,2.66)
  block(steel,0,y+21.75,-16.8,4.13,2.47,3.95,.72)
  drum(black,0,24.21,-16.8,8.83,.43)
  yard(0,27,-16.8,5.7)
  screen(0,32.6,-16.8,.57)
  drum(black,0,32.7,-16.8,6.4,.165)
  yard(0,21.21,43.8,6.9)
  // The after tripod carries a compact platform below a long whip.
  drum(navy,0,26.52,44.55,.4,1.66)
  drum(black,0,26.91,44.55,4.73,.155)
  for(const side of [-1,1]){
    // Triangulate the exposed braces behind the bridge.
    const brace=(s,t)=>[s*(2.95-2.78*t),10+20.9*t,-10.7-6.1*t]
    rod(navy,[side*2.19,11.8,-16.8],[side*1.23,18.62,-16.8],.19)
    rod(black,brace(side,0),brace(side,1),.21)
    rod(navy,brace(side,.44),brace(-side,.78),.165)
    rod(navy,brace(side,.78),[0,30,-16.8],.125)
    rod(black,[side*.64,27,-16.8],[side*2.1,27,-14.3],.15)
    rod(navy,[side*2.1,27,-14.3],[side*4.9,27,-16.8],.15)
    rod(black,[side*4,27,-16.8],[side*4,30,-16.8],.089)
  }
}
