// Kestrel wheelhouse. The forward windows slope back, the aft bulkhead stays plumb.
export function launchCabin({block,pole,quad}){
  const cream=0xe8e2cc, steel=0x91a6a4, sill=0x386066, gasket=0x14272e
  const glass=0x19455b, sky=0x39687a, orange=0xe35526, lip=0xab391e
  const bow=y=>-2.82+.42*Math.max(0,y-2.12)
  function ring(y){
    const z=bow(y)
    return [[.9,z],[1.04,z+.14],[1.04,1.07],[.94,1.17],
      [-.94,1.17],[-1.04,1.07],[-1.04,z+.14],[-.9,z]].map(([x,t])=>[x,y,t])
  }
  let lower=ring(1.08)
  for(const [y,c] of [[1.23,sill],[2.05,cream],[2.12,steel],[3.12,cream],[3.19,sill]]){
    const upper=ring(y)
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      quad(c,lower[i],upper[i],upper[j],lower[j])
    }
    lower=upper
  }

  // Rubber surrounds and a shallow sky reflection under the brow.
  function window(point,a,b){
    function pane(c,l,r,y,h,d){
      quad(c,point(l,y,d),point(l,h,d),point(r,h,d),point(r,y,d))
    }
    pane(gasket,a,b,2.2,3.04,.009)
    pane(glass,a+.043,b-.043,2.25,2.99,.018)
    pane(sky,a+.043,b-.043,2.85,2.99,.027)
  }
  for(const x of [-.57,0,.57])window((u,y,d)=>[u,y,bow(y)-d],x-.254,x+.254)
  for(const s of [-1,1]){
    // Side panes follow the windshield at the leading edge only.
    for(const [a,b,rake] of [[-2.51,-1.31,.42],[-1.2,-.15,0],[-.04,.94,0]]){
      window((u,y,d)=>{
        const z=s*u
        return [s*(1.04+d),y,z+(z<(a+b)/2?rake*(y-2.12):0)]
      },s>0?a:-b,s>0?b:-a)
    }
    block(sill,1.055*s,2.035,-.78,.075,.075,3.56)
    // Low engine-space louvres aft.
    for(let i=0;i<4;i++){
      const y=1.49+i*.095,x=s*1.05,a=.56-s*.29,b=.56+s*.29
      quad(sill,[x,y,a],[x,y+.052,a],[x,y+.052,b],[x,y,b])
    }
  }

  // Sliding door, shadow gap, upper runner and grab handle.
  block(gasket,-.36,1.16,1.19,.97,1.92,.06)
  block(cream,-.36,1.2,1.23,.89,1.84,.05)
  block(steel,0,3.075,1.225,1.88,.072,.125)
  window((u,y,d)=>[-u,y,1.255+d],.045,.675)
  window((u,y,d)=>[-u,y,1.17+d],-.8,-.25)
  block(sill,-.715,1.82,1.29,.044,.31,.075)

  // Cambered roof with a dark return under the overhang.
  const f=-2.65,t=1.33,h=3.16
  const ribs=[[-1.135,3.27],[-.61,3.36],[0,3.39],[.61,3.36],[1.135,3.27]]
  for(let i=1;i<ribs.length;i++){
    const [a,y]=ribs[i-1],[b,k]=ribs[i]
    quad(orange,[a,y,f],[a,y,t],[b,k,t],[b,k,f])
    quad(lip,[a,h,f],[a,y,f],[b,k,f],[b,h,f])
    quad(lip,[b,h,t],[b,k,t],[a,y,t],[a,h,t])
    quad(sill,[a,h,f],[b,h,f],[b,h,t],[a,h,t])
  }
  for(const s of [-1,1]){
    const x=1.135*s,a=s>0?f:t,b=s>0?t:f
    quad(lip,[x,h,a],[x,3.27,a],[x,3.27,b],[x,h,b])
    block(gasket,.95*s,3.27,-1.89,.33,.19,.44)
    block(s>0?0x27c87d:0xff3529,.95*s,3.46,-1.93,.29,.17,.32)
    block(cream,.95*s,3.63,-1.89,.34,.05,.45)
    const u=.88*s
    pole(steel,[u,3.48,-1.4],[u,3.48,1.09],.028)
    for(const z of [-1.38,-.15,1.07])pole(steel,[u,3.28,z],[u,3.48,z],.025)
  }
  block(lip,0,3.34,.41,.95,.105,1.04,.095)
  block(cream,0,3.445,.41,.89,.055,.98,.08)
}
