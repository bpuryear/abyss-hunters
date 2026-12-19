// Two crossing streams at different heights. Each cell travels with its
// flock, so even a long patrol never has to wrap or respawn a bird.
const {sin,cos,PI,atan2}=Math
const spacing=360
const streams=[{bearing:1.24,speed:15,level:18},{bearing:-.92,speed:16.3,level:30}]

export function seabirdTracks(east,north,t,visit){
  for(const {bearing,speed,level} of streams){
    const s=sin(bearing),c=cos(bearing)
    const along=east*s+north*c-speed*t,across=east*c-north*s
    const row=Math.round(along/spacing),column=Math.round(across/spacing)
    // Maximum displacement from a cell centre is under 170 m on either axis.
    for(let i=row-1;i<=row+1;i++)for(let j=column-1;j<=column+1;j++){
      let seed=(Math.imul(i,73856093)+Math.imul(j,19349663)+Math.imul(level,83492791))>>>0
      const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
      const lead=i*spacing-along+180*(random()-.5)
      const lane=j*spacing-across+180*(random()-.5)
      const turn=t*.19+2*PI*random()
      const soar=t*.31+2*PI*random()
      const altitude=level+4*(random()-.5)
      const count=2+Math.floor(4*random())
      const hand=random()<.5?-1:1
      for(let k=0;k<count;k++){
        const delay=k*.5+.15*random()
        const offset=2*PI*random()
        const scale=.9+.15*random()
        const beat=2*PI*((2.85+.3*random())*t+random())
        const arc=turn-.19*delay,sway=.36*t+offset
        const forward=lead-speed*delay
        const right=lane+30*sin(arc)+hand*(k%2?1:-1)*k*4+2*sin(sway)
        const dx=s*forward+c*right,dy=c*forward-s*right
        if(dx*dx+dy*dy>230*230)continue

        // Point along the tangent and bank into the lateral acceleration.
        const lateral=5.7*cos(arc)+.72*cos(sway)
        const velocity=Math.hypot(speed,lateral)
        const bank=(-30*.19*.19*sin(arc)-2*.36*.36*sin(sway))*speed/velocity
        const climb=soar-.31*delay
        const height=altitude+2*sin(climb)+sin(sway)
        const pitch=atan2(.62*cos(climb)+.36*cos(sway),velocity)
        const flap=Math.max(0,Math.min(1,2*cos(.87*t+offset)-.5))
        visit(dx,dy,height,bearing+atan2(lateral,speed),pitch,atan2(bank,9.81),
          scale,beat,flap*flap*(3-2*flap))
      }
    }
  }
}
