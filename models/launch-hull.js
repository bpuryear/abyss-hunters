// Kestrel. Deck Z, half-beam, sheer height, waterline half-beam,
// keel depth and longitudinal setback of the foot of the stem (metres).
const stations=[
  [-6.23,.05,1.46,.025,.46,1.33],
  [-5.70,.47,1.34,.25,.60,.91],
  [-5.00,.88,1.22,.56,.73,.56],
  [-4.20,1.21,1.13,.91,.80,.28],
  [-3.40,1.43,1.08,1.20,.84,.10],
  [-2.20,1.58,1.08,1.44,.85,0],
  [-.60,1.64,1.08,1.54,.85,0],
  [1.70,1.64,1.08,1.55,.81,0],
  [3.60,1.59,1.08,1.51,.72,0],
  [4.90,1.52,1.08,1.43,.62,0],
  [5.80,1.44,1.08,1.34,.54,0],
  [6.23,1.37,1.08,1.26,.48,0]
]

export function launchHull({quad,tri}){
  const keel=0x17474a, bottom=0x226568, boot=0x18282c, red=0xd64e28
  const cream=0xf1e3bd, rubber=0x182125, deck=0x397674
  const paint=[keel,bottom,bottom,boot,red,cream,red,rubber,rubber,rubber]

  // Each paint break shares an edge with the next strake. Carry the
  // projecting rubber around the narrow stem and across the transom.
  function section([z,w,h,b,d,r],side){
    const p=(x,y,setback=0)=>[side*x,y,z+r*setback]
    return [
      p(0,-d,1),p(.64*b,-.69*d,.8),p(.94*b,-.39*d,.62),
      p(.99*b,-.09,.50),p(1.01*b,.13,.39),
      p(w-.14*(w-b),h-.36,.107),p(w-.10*(w-b),h-.30,.081),
      p(w,h-.19,.041),p(w+.08,h-.14,.022),p(w+.08,h-.04),p(w,h)
    ]
  }

  const rings=stations.map(s=>[section(s,-1),section(s,1)])
  for(let i=1;i<rings.length;i++){
    const [a,b]=rings[i-1],[c,d]=rings[i]
    for(const [j,color] of paint.entries()){
      quad(color,a[j],c[j],c[j+1],a[j+1])
      quad(color,b[j],b[j+1],d[j+1],d[j])
    }
    quad(deck,a.at(-1),c.at(-1),d.at(-1),b.at(-1))
  }
  for(const [left,right] of [rings[0].slice().reverse(),rings.at(-1)]){
    tri(keel,left[0],right[1],left[1])
    for(let j=1;j<paint.length;j++){
      quad(paint[j],left[j],right[j],right[j+1],left[j+1])
    }
  }
}
