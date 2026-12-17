// Visual motion only. A full cycle of the two aerials lasts 12 s.
export const sweep=(time,i)=>i===2?.18*Math.sin(time*Math.PI/6):time*Math.PI*(i===0?1/3:1/2)

export function islandRig({block,pole,quad,tri,vertexCount},d,x){
  const dark=0x252e35,metal=0x586871,light=0xb6c1c4,grey=0x89989e,white=0xd6dbda
  const point=(a,h,z)=>[x+a,d+h,z]
  const rod=(col,a,b,r)=>pole(col,point(...a),point(...b),r)
  const aerials=[]
  function rotor(name,y,z,draw){
    const start=vertexCount()
    draw()
    aerials.push({name,pivot:point(0,y,z),ranges:[[start,vertexCount()]]})
  }
  function drum(col,y,z,h,r){
    rod(col,[0,y,z],[0,y+h,z],r)
  }
  function dome(z,h,r){
    const ring=a=>Array.from({length:12},(_,i)=>{
      const t=i*Math.PI/6,w=Math.cos(a)*r
      return point(w*Math.cos(t),h+r*Math.sin(a),z+w*Math.sin(t))
    })
    drum(light,h-r*.54,z,r*.55,r)
    let a=ring(0)
    for(const v of [.42,.84,1.26]){
      const b=ring(v)
      for(let i=0;i<12;i++)quad(white,a[i],b[i],b[(i+1)%12],a[(i+1)%12])
      a=b
    }
    for(let i=0;i<12;i++)tri(white,a[i],point(0,h+r,z),a[(i+1)%12])
  }
  for(const [z,h,r] of [[-33.7,9.7,2.49],[23.6,7.9,2.08]]){
    block(grey,x,d,z,6.13,h-1.24,6.56,.92)
    block(light,x,d+h-1.26,z,6.46,.24,6.86,1)
    dome(z,h,r)
  }
  // Second tier of bridge glazing on the forward face.
  block(metal,x,d+7.25,-28,9.06,.36,5.47,1)
  block(0x213943,x,d+7.61,-28,8.64,1.12,5.25,1)
  for(let i=-2;i<=2;i++)rod(grey,[i*1.4,7.6,-30.66],[i*1.4,8.72,-30.66],.072)

  // A sloping mesh reflector on the short forward pedestal.
  const f=-22
  drum(grey,14.28,f,2.45,.91)
  block(grey,x,d+16.63,f,5.87,.34,3.41,.41)
  drum(metal,16.97,f,1.01,.62)
  rotor('ForeScreen',18,f,()=>{
    drum(dark,17.98,f,1.46,.79)
    for(const s of [-1,1]){
      rod(grey,[0,18.45,f],[s*3.68,19,f-.66],.2)
      rod(grey,[0,18.45,f],[s*1.77,20.63,f+.12],.14)
    }
    for(let i=0;i<=3;i++){
      const a=i*.7
      rod(i===0?metal:dark,[-4.64,18.89+a,f-.72+a*.4],[4.64,18.89+a,f-.72+a*.4],i===0?.145:.084)
    }
    for(let i=-7;i<=7;i++)
      rod(metal,[i*.65,18.89,f-.72],[i*.65,20.99,f+.12],.068)
  })

  // Slender foremast behind the bridge. Keep the wide array clear
  // throughout its sweep and brace the yardarms from below.
  const fore=-15.39
  rod(grey,[0,11.52,fore],[0,17.66,fore],.49)
  rod(dark,[0,17.62,fore],[0,25.32,fore],.32)
  rod(light,[0,25.31,fore],[0,27.33,fore],.13)
  for(const s of [-1,1]){
    rod(metal,[s*2.31,11.48,fore],[0,17.79,fore],.21)
    for(const [h,w] of [[18.16,5.27],[23.83,4.04]]){
      rod(dark,[0,h,fore],[s*w,h,fore],.126)
      rod(metal,[0,h-1.53,fore],[s*w,h,fore],.093)
      rod(dark,[s*w,h,fore],[s*w,h+1.26,fore],.071)
    }
  }
  drum(white,25.35,fore,.68,.46)

  // Tapered black-topped mainmast between the two funnels.
  const z=1.38
  const corners=(h,r)=>[[r,-r],[r,r],[-r,r],[-r,-r]].map(([u,v])=>point(u,h,z+v))
  let row=corners(11.54,1.56)
  for(const [h,r,col] of [[19.43,1.04,grey],[26.27,.66,dark]]){
    const top=corners(h,r)
    for(let i=0;i<4;i++)quad(col,row[i],top[i],top[(i+1)%4],row[(i+1)%4])
    row=top
  }
  for(const [h,w] of [[21.6,5.52],[25.69,4.3]]){
    rod(dark,[-w,h,z],[w,h,z],.18)
    for(const s of [-1,1]){
      rod(metal,[0,h-2,z],[s*w,h,z],.11)
      rod(dark,[s*w,h-.66,z],[s*w,h+1.13,z],.074)
    }
  }
  drum(dark,26.26,z,.37,1.25)
  drum(grey,26.63,z,1.35,.41)
  rotor('MastheadScanner',27.98,z,()=>{
    drum(dark,27.98,z,.49,.59)
    block(metal,x,d+28.46,z,6.8,.48,.83,.22)
    block(light,x,d+28.94,z,6.77,.14,.72,.16)
  })
  const tie=point(0,20.8,16)
  pole(metal,point(0,12.7,16),tie,.15)
  rod(dark,[-2,17.48,16],[2,17.48,16],.135)
  for(const side of [-1,1]){
    for(const v of [-25.3,-18.7]){
      rod(metal,[side*2,14.26,v],[side*4.28,14.26,v],.21)
      rod(light,[side*4.28,14.21,v],[side*4.28,15.09,v],.36)
      rod(0xede8d6,[side*4.28,15.09,v],[side*4.28,15.49,v],.43)
    }
    rod(dark,[side*2.45,14.22,-24],[side*2.45,17.92,-24],.063)
  }

  // Paired empty rails on the level starboard forecastle. A short
  // display movement stays clear of the port ramp.
  const u=8.13,v=-83
  const pivot=[u,d+1.04,v]
  pole(metal,[u,d,v],pivot,1.63)
  const first=vertexCount()
  block(grey,u,d+1.04,v,2.28,1.51,2.07,.43)
  pole(dark,[u-1.61,d+2.44,v],[u+1.61,d+2.44,v],.48)
  for(const side of [-1,1]){
    const p=(a,h,k)=>[u+side*1.28+a,d+2.53+h-.54*k,v+k-.54*h]
    pole(grey,p(-.26,0,0),p(.26,0,0),.69)
    for(const h of [-.2,.2])
      pole(h<0?dark:light,p(0,h,-3.15),p(0,h,1.69),.154)
    for(const k of [-2.83,-1.35,.94])pole(metal,p(0,-.22,k),p(0,.22,k),.17)
  }
  const launcher={name:'DeckRails',pivot,ranges:[[first,vertexCount()]]}
  return {aerials,tie,launcher}
}

// Rotate only the rigid spans in the one unindexed hull buffer. Rebuild
// from rest so a jump in patrol time gives exactly the same result.
export function spinAerials(geometry,aerials){
  const spans=aerials.map(({pivot,ranges})=>{
    const [first,end]=ranges[0]
    return ['position','normal'].map(field=>{
      const attr=geometry.attributes[field]
      return {attr,start:first*3,rest:attr.array.slice(first*3,end*3),
        x:field==='normal'?0:pivot[0],z:field==='normal'?0:pivot[2]}
    })
  })
  return time=>{
    spans.forEach((parts,i)=>{
      const angle=sweep(time%12,i),c=Math.cos(angle),s=Math.sin(angle)
      for(const {attr,start,rest,x,z} of parts){
        for(let j=0;j<rest.length;j+=3){
          const u=rest[j]-x,v=rest[j+2]-z
          attr.array[start+j]=x+c*u+s*v
          attr.array[start+j+2]=z+c*v-s*u
        }
        attr.addUpdateRange(start,rest.length)
      }
    })
    // The pennant pass above has already marked both attributes dirty.
  }
}
