// Krivak I forecastle. The close Yorktown view shows a single flat roof
// over four dished covers, with a pair of raised bosses on each cover.
export function foredeck({box,rod,near,quad,tri,y}){
  const fog=0x9eafb1,pale=0xbec7c4,steel=0x768990,seam=0x52666e,iron=0x33434a
  const p=(x,h,z)=>[x,y+h,z]
  const ring=(n,point)=>Array.from({length:n},(_,i)=>{
    const t=2*Math.PI*i/n
    return point(Math.cos(t),Math.sin(t))
  })
  function band(c,a,b){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      quad(c,a[i],b[i],b[j],a[j])
    }
  }
  function cap(c,a){
    for(let i=2;i<a.length;i++)tri(c,a[0],a[i],a[i-1])
  }
  const disc=(x,h,z,r,n=16)=>ring(n,(u,v)=>p(x+r*u,h,z+r*v))
  box(seam,0,0,-36,4.85,.48,5.3,.45)
  box(steel,0,.48,-36,5.9,.82,6.86,.34)
  const rise=z=>(-31.82-z)*.05
  const ink=0x17272d
  // Extrude the two semicircular ends of a single transverse section.
  const caseRing=z=>Array.from({length:18},(_,i)=>{
    const a=(i%9-4)*Math.PI/8
    const s=i<9?1:-1
    return p(s*(2.64+.96*Math.cos(a)),1.85+rise(z)+s*.96*Math.sin(a),z)
  })
  const aft=caseRing(-31.82),fore=caseRing(-39.88)
  band(fog,aft,fore)
  cap(steel,aft.reverse())
  cap(iron,fore)
  // Stencils read from the bow, where +X is to the viewer's left.
  const digits=['bc','abged','abgcd','fgbc']
  const strokes={
    a:[-.16,.16,.16,.25],g:[-.16,-.095,.16,-.005],d:[-.16,-.35,.16,-.26],
    b:[.06,-.005,.16,.16],c:[.06,-.26,.16,-.095],
    e:[-.16,-.26,-.06,-.095],f:[-.16,-.005,-.06,.16]
  }
  for(const [i,x] of [2.64,.88,-.88,-2.64].entries()){
    const lid=(z,r)=>ring(16,(u,v)=>p(x+r*u,1.85+rise(z)+r*v,z))
    const rim=lid(-40.01,.872),bead=lid(-40.04,.79)
    const face=lid(-40.23,.67),crown=lid(-40.32,.47)
    band(ink,lid(-39.87,.872),rim)
    band(ink,rim,bead)
    band(0x768e94,bead,face)
    band(fog,face,crown)
    cap(fog,crown)
    near(()=>{
      for(const s of [-1,1]){
        const u=x+s*.37
        rod(seam,[u,2.71,-40.17],[u,2.71,-40.44],.15)
      }
      box(seam,x,3.09,-39.96,.085,.11,.21)
      const mark=(u,h)=>p(x-u+(i===0?.11:0),1.85+rise(-40.32)+h,-40.331)
      for(const stroke of digits[i]){
        const [l,b,r,t]=strokes[stroke]
        quad(ink,mark(l,b),mark(r,b),mark(r,t),mark(l,t))
      }
    })
  }
  near(()=>{
    for(const z of [-38.85,-36.45,-34.05,-32.24]){
      box(seam,0,2.803+rise(z),z,5.32,.047,.085)
    }
    for(const s of [-1,1]){
      rod(steel,[s*2.55,3.21,-39.77],[s*2.55,2.822,-31.93],.044)
      for(const z of [-38.32,-34.58]){
        rod(iron,[s*.14,3.03+rise(z),z],[s*2.38,3.03+rise(z),z],.036)
        for(const x of [.14,2.38])rod(fog,[s*x,2.81+rise(z),z],[s*x,3.03+rise(z),z],.032)
      }
      for(const z of [-38.5,-35.7,-32.9]){
        box(seam,s*3.59,1.74+rise(z),z,.075,.18,.36)
      }
    }
  })

  // Centre hatch and its raised coaming between the two upright clusters.
  const hatch=disc(0,3.75,-28.3,1.35,20)
  band(seam,disc(0,3.48,-28.3,1.35,20),hatch)
  const cover=disc(0,3.87,-28.3,1.18,20)
  band(fog,hatch,cover)
  cap(0xb1bbb7,cover)
  near(()=>{
    for(const s of [-1,1])box(steel,s*.91,3.86,-28.3,.11,.065,.52)
  })
  for(const s of [-1,1]){
    const x=s*3.64,z=-27.39
    box(fog,x,3.48,z,2.61,.23,2.24,.21)
    rod(seam,[x,3.71,z],[x,4.15,z],.88)
    rod(steel,[x,4.15,z],[x,6.48,z],.56)
    for(const side of [-1,1]){
      box(steel,x+side*1.01,3.71,z,.22,1.91,.66)
      near(()=>rod(fog,[x+side*.91,5.39,z],[x+side*1.22,5.39,z],.27))
    }
    // The annular belt ties the individual tubes together at mid-height.
    const low=disc(x,5.14,z,.96,24),belt=disc(x,5.64,z,.96,24)
    band(0x82949b,low,belt)
    cap(iron,low.reverse())
    cap(seam,belt)
    // At range the belt and central drum retain the silhouette.
    near(()=>{
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6,u=x+.75*Math.cos(a),v=z+.75*Math.sin(a)
        const tube=(h,r)=>disc(u,h,v,r,6)
        const root=tube(4.07,.18),mouth=tube(6.67,.18),lip=tube(6.67,.124)
        band(i%2?steel:fog,root,mouth)
        cap(iron,root.reverse())
        band(pale,mouth,lip)
        const throat=tube(6.49,.124)
        band(iron,lip,throat)
        cap(0x162328,throat)
      }
    })
  }
}
