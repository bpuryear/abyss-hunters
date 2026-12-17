// Six enclosed twin 5-inch mounts retained after modernization. The
// second pair stands one deck higher, just inboard of the first.
export function secondaries({quad,tri},deckY){
  const steel=0x9aa7a9,edge=0xbcc5c5,slate=0x53656a,shadow=0x1c262c
  function band(col,a,b){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      quad(col,a[i],b[i],b[j],a[j])
    }
  }
  function cap(col,ring){
    for(let i=2;i<ring.length;i++)tri(col,ring[0],ring[i-1],ring[i])
  }
  function mount(x,z,lift,angle){
    const y=deckY+lift
    const c=Math.cos(angle),s=Math.sin(angle)
    const at=(u,h,v)=>[x+c*u-s*v,y+h,z+s*u+c*v]
    const drum=(h,r)=>Array.from({length:8},(_,i)=>{
      const a=(i+.5)*Math.PI/4
      return at(r*Math.cos(a),h,r*Math.sin(a))
    })
    const base=drum(.23,2.16),race=drum(.32,1.91)
    band(lift?steel:slate,drum(-lift,2.16),base)
    band(edge,base,race)
    band(shadow,race,drum(.53,1.91))

    // Side plates follow the knuckle in the front shield. Leave two
    // dark elevation slots running up over the sloping shoulders.
    const profile=[[.53,-2.04],[1.36,-2.04],[2.46,-2.04],[3.53,-.88],
      [3.53,2.12],[3.22,2.53],[.53,2.53]]
    const wall=u=>profile.map(([h,v])=>at(u,h,v))
    const left=wall(-2.36),right=wall(2.36)
    cap(steel,right.slice(3).concat(right.slice(0,3)))
    cap(steel,left.slice().reverse())
    const panel=(col,a,b,i)=>{
      const j=(i+1)%a.length
      quad(col,a[i],a[j],b[j],b[i])
    }
    panel(steel,left,right,0)
    for(let i=3;i<7;i++)panel([slate,edge,steel,shadow][i-3],left,right,i)
    let prev=left
    for(const u of [-1.36,-.54,.54,1.36,2.36]){
      const next=wall(u),slot=u===-.54||u===1.36
      panel(slot?shadow:steel,prev,next,1)
      panel(slot?slate:edge,prev,next,2)
      prev=next
    }

    // Raised sight hood on the after half of the roof.
    const hood=(w,h)=>[[w,.58],[w,1.66],[-w,1.66],[-w,.58]].map(([u,v])=>at(u,h,v))
    const slit=hood(.58,3.79),lid=hood(.62,3.92)
    band(steel,hood(.62,3.53),slit)
    band(shadow,slit,lid)
    cap(edge,lid.slice().reverse())

    // Six-sided tapered jackets, rolled lips and recessed bores.
    const pitch=.18,rise=Math.sin(pitch),run=Math.cos(pitch)
    for(const u of [-.95,.95]){
      const section=(d,r)=>Array.from({length:6},(_,i)=>{
        const a=i*Math.PI/3,h=r*Math.sin(a)
        return at(u+r*Math.cos(a),1.98+rise*d+h*run,-2.04-run*d+h*rise)
      })
      const boot=section(.53,.29),root=section(.56,.21)
      const mouth=section(4.08,.143),lip=section(4.08,.085),bore=section(3.76,.085)
      band(0x333f47,section(-.1,.39),boot)
      band(slate,boot,root)
      band(steel,root,mouth)
      band(edge,mouth,lip)
      band(0x172127,lip,bore)
      cap(0x0e151b,bore.slice().reverse())
    }
  }
  for(const side of [-1,1]){
    mount(side*12.4,-29,0,side*.29)
    mount(side*11.91,-19,3.4,side*.18)
    mount(side*12.4,23,0,Math.PI-side*.29)
  }
}
