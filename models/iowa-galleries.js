import {armoredBox} from './iowa-box.js'
import {canisterRack} from './iowa-rack.js'

// Closed display fittings on the 1987 ship. Heights are relative to
// the weather deck. The platform outline leaves the launch davits below.
export function missileGalleries(tools,deck,details){
  const {tri,quad,rail,block}=tools
  const finishes=[]
  const paint=0x92a1a6,lip=0xaab6b9,dark=0x38474e,shadow=0x26313a
  for(const s of [-1,1]){
    const at=(u,h,z)=>[s*u,deck+h,z]
    // Rotate the same object on both sides without reversing winding.
    function place(x,h,z,angle){
      const a=Math.cos(angle),b=Math.sin(angle)*s
      return (u,y,v)=>[s*x+a*u-b*v,deck+h+y,z+b*u+a*v]
    }
    function shelf(h,plan){
      const ring=dy=>plan.map(([x,z])=>at(x,h+dy,z))
      const bottom=ring(-.37),rim=ring(-.12),top=ring(0)
      if(s<0)for(const r of [bottom,rim,top])r.reverse()
      for(let i=0;i<top.length;i++){
        const j=(i+1)%top.length
        quad(0x62737b,bottom[i],rim[i],rim[j],bottom[j])
        quad(lip,rim[i],top[i],top[j],rim[j])
        if(i>1){
          tri(dark,top[0],top[i],top[i-1])
          tri(shadow,bottom[0],bottom[i-1],bottom[i])
        }
      }
    }
    function knee(z,x,h){
      rail(paint,at(6.28,7.37,z),at(x,h-.28,z),.19)
      rail(dark,at(6.28,7.37,z),at(x-1.78,h-.28,z),.14)
    }
    function lifeline(h,points){
      for(const [u,v] of points)rail(paint,at(u,h,v),at(u,h+.91,v),.031)
      for(let i=1;i<points.length;i++){
        const [x,z]=points[i-1],[u,v]=points[i]
        for(const y of [.46,.89])rail(lip,at(x,h+y,z),at(u,h+y,v),.022)
      }
    }

    // The transverse pair sits forward of the after close-in gallery.
    block(0x758792,s*4.63,deck+7.56,3.77,3.23,2.85,6.63,.29)
    shelf(10.75,[[2.9,-.29],[11.94,-.29],[12.33,.21],[12.33,6.99],[11.89,7.45],[2.9,7.45]])
    for(const z of [1.5,5.48]){
      knee(z,11.75,10.75)
      armoredBox(tools,details,place(8.03,10.75,z,Math.PI/2))
    }
    // Offset the inclined racks from the after uptake.
    shelf(10.62,[[4.56,15.02],[9.92,15.02],[10.85,16.1],[10.85,23.93],[4.56,23.93]])
    for(const z of [17.7,21.5]){
      rail(paint,at(7.43,8.16,z),at(10.48,10.31,z),.18)
      finishes.push(canisterRack(tools,details,place(8.22,10.62,z,1.05)))
    }
    // The after pair angles in towards the centerline. The gallery
    // narrows to pass alongside the raised windows on the after house.
    block(0x758792,s*4.95,deck+7.54,34.95,2.98,2.42,9.37,.28)
    shelf(10.3,[[3.23,28.98],[11.64,28.98],[12.51,30.07],[12.51,37.04],[9.06,43.15],[5.86,43.15],[3.23,39.03]])
    for(const z of [32.97,39.04]){
      knee(z,11.31,10.3)
      armoredBox(tools,details,place(8.89,10.3,z,.555))
    }
    details.push(()=>{
      lifeline(10.75,[[12.14,.26],[12.14,3.6],[12.14,6.95]])
      lifeline(10.62,[[10.69,16.32],[10.69,20],[10.69,23.71]])
      lifeline(10.3,[[12.38,30.21],[12.38,33.5],[12.38,36.94],[10.7,39.96],[8.97,43.02]])
    })
  }
  return geometry=>finishes.forEach(f=>f(geometry))
}
