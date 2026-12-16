import {launchHull} from './launch-hull.js'
import {launchCabin} from './launch-cabin.js'
import {launchDeck} from './launch-deck.js'

// A single launch mesh in either local boat or parent ship coordinates.
// One metre per unit, port is -X. Only the gallery carries the falls.
export const berth={x:-11.8,y:6.08,z:-9.5}
export const eyes=[[-4.5,1.16],[4.5,1.08]]
export function kestrel(tools,x=0,y=0,z=0){
  const at=([u,v,w])=>[x+u,y+v,z+w]
  const local={
    block:(paint,u,v,w,...size)=>tools.block(paint,x+u,y+v,z+w,...size),
    pole:(paint,a,b,r)=>tools.pole(paint,at(a),at(b),r),
    quad:(paint,...face)=>tools.quad(paint,...face.map(at)),
    tri:(paint,...face)=>tools.tri(paint,...face.map(at))
  }
  launchHull(local)
  launchCabin(local)
  launchDeck(local)
  const {pole,block,quad}=local
  const iron=0x223136,steel=0x92a7a4,ivory=0xffefcf
  for(const [w,h] of eyes){
    block(iron,0,h-.04,w,.43,.11,.38,.06)
    for(const s of [-1,1])block(steel,s*.126,h+.07,w,.066,.22,.14)
    block(iron,0,h+.29,w,.34,.065,.14)
  }
  // Shaded skirts at the wheelhouse and seat feet on the flat aft deck.
  const shadow=(paint,x,z,w,l,h)=>{
    const a=x-w/2,b=x+w/2,f=z-l/2,t=z+l/2
    quad(paint,[a,h,f],[a,h,t],[b,h,t],[b,h,f])
  }
  shadow(0x306564,0,-.82,2.37,4.31,1.086)
  shadow(0x254e51,0,-.82,2.19,4.13,1.094)
  for(const s of [-1,1]){
    shadow(0x2d5e5c,s*1.01,3.24,.69,3.09,1.086)
    for(const w of [1.95,3.24,4.53])shadow(0x204b4d,s*.99,w,.58,.21,1.095)
  }
  // The short bow rail follows the rising sheer, leaving the centre clear.
  for(const s of [-1,1]){
    let previous
    for(const [u,v,w] of [[1.31,1.07,-3.34],[.99,1.13,-4.21],[.52,1.26,-5.24]]){
      const top=[s*u,v+.52,w]
      pole(steel,[s*u,v,w],top,.032)
      if(previous)pole(ivory,previous,top,.035)
      previous=top
    }
  }
  // The roof number follows both slopes of the crown.
  function stroke(u,v,w,h){
    const point=(a,b)=>[a,3.399-Math.abs(a)*.03/.61,b]
    quad(ivory,point(u,v),point(u,v+h),point(u+w,v+h),point(u+w,v))
  }
  stroke(-.36,-1.94,.115,.96)
  stroke(-.49,-1.84,.13,.12)
  for(const w of [-1.94,-1.52,-1.10])stroke(.05,w,.46,.12)
  stroke(.395,-1.82,.115,.30)
  stroke(.05,-1.40,.115,.30)
}
