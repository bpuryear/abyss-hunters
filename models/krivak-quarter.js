// Project 1135. The inclined ladders land either side of the after gun.
export function quarterdeck({box,rod,near,quad,tri,y}){
  const grey=0x97a9ab,light=0xbcc6c1,steel=0x738993,seam=0x4b6069,iron=0x2d4049
  const sides=[-1,1]
  for(const s of sides){
    const x=s*4.22
    for(const u of [x-.45,x+.45]){
      rod(seam,[u,0,39.03],[u,3.46,37.08],.088)
      rod(light,[u,.88,39.03],[u,4.34,37.08],.046)
      for(const t of [0,.5,1]){
        const h=3.46*t,z=39.03-1.95*t
        rod(grey,[u,h,z],[u,h+.88,z],.044)
      }
    }
    for(let i=1;i<12;i++)box(steel,x,.29*i-.055,39.03-1.95*i/12,.9,.055,.22)

    // Shadow line around the watertight door on the flat aft bulkhead.
    const door=s*2.87
    box(seam,door,.19,37.025,1.02,2.07,.075)
    box(grey,door,.26,37.08,.9,1.93,.09)
    near(()=>{
      box(light,door,2.28,37.1,1.17,.078,.22)
      box(iron,door-s*.28,1.14,37.15,.27,.07,.08)
      for(const h of [.52,1.79])box(steel,door+s*.44,h,37.13,.14,.18,.08)

      // Scuttle, raised surround and dark glass.
      const port=(r,z,i)=>{
        const t=i*Math.PI/5
        return [s*.74+r*Math.cos(t),y+1.84+r*Math.sin(t),z]
      }
      for(let i=0;i<10;i++){
        const a=port(.2,37.06,i),b=port(.2,37.06,i+1)
        quad(steel,port(.26,37.01,i),port(.26,37.01,i+1),b,a)
        tri(0x1c333e,port(0,37.06,0),a,b)
      }

      // White bands wrap around the orange life buoy.
      const rim=(r,z,i)=>{
        const t=(i-.5)*Math.PI/8
        return [s*1.73+r*Math.cos(t),y+1.55+r*Math.sin(t),z]
      }
      for(let i=0;i<16;i++){
        const paint=i%4?0xd5632e:0xe5e2d2
        for(const [a,z,b,w] of [[.46,37.005,.42,37.14],[.42,37.14,.29,37.14],[.29,37.14,.25,37.005]])
          quad(paint,rim(a,z,i),rim(a,z,i+1),rim(b,w,i+1),rim(b,w,i))
      }

      // Cable reels abaft the muzzle sweep, inboard of the mooring bitts.
      const reel=s*3.16
      box(seam,reel,0,53.45,1.72,.14,1.22)
      rod(iron,[reel-.56,.79,53.45],[reel+.56,.79,53.45],.49)
      for(const d of sides){
        const u=reel+d*.75
        box(steel,u,.14,53.45,.12,.67,.58)
        rod(grey,[u-d*.22,.79,53.45],[u-d*.12,.79,53.45],.67)
        rod(seam,[u-d*.12,.79,53.45],[u+d*.13,.79,53.45],.16)
      }
    })
  }
  near(()=>{
    box(seam,0,0,53,3.28,.29,3.66,.26)
    box(steel,0,.29,53,3.43,.13,3.81,.3)
    box(grey,0,.42,53,3.13,.06,3.51,.24)
    for(const x of [-1,1]){
      box(iron,x,.32,51.1,.44,.16,.18)
      box(seam,x,.41,54.61,.12,.13,.38)
    }
  })
}
