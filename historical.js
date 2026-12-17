import * as T from 'three'
import {victorScrew} from './models/victor-screw.js'
import {atlanticRange} from './models/atlantic-range.js'
import {atlanticStations,atlanticCasing,atlanticTail,victorFairing} from './models/atlantic-hulls.js'
import {fleetOiler} from './models/fleet-oiler.js'
import {fortStores} from './models/fort-stores.js'
import {pennant,pennantMotion} from './models/deck-pennant.js'

import {drawMast,installMast} from './models/mast.js'
import {norwegianSurface} from './models/norwegian-surface.js'
import {capitalDeck} from './models/capital-deck.js'
import {scheduledSite} from './models/scheduled-deck.js'
import {fitDeckLights} from './models/lamps.js'

// Original period impressions. Metres, -Z forward, +Y up. Bake a single
// coloured mesh per hull so the number of fittings doesn't cost draw calls.
export function historical(unit,year,playerHull=false,flexible=false){
  const {length:L,beam:B,shape}=unit,old=year<1950,steam=year<1920
  const stores=year===1987&&unit.name==='Fort Grange'
  const oiler=year===1987&&unit.name==='Boris Chilikin'
  const auxiliary=stores?fortStores:oiler?fleetOiler:null
  const rigging=[]
  const seed=[...unit.name].reduce((v,c)=>(v*31+c.charCodeAt(0))>>>0,0)
  const p=[],c=[],tint=new T.Color()
  function tri(col,a,b,d){
    p.push(...a,...b,...d)
    tint.setHex(col)
    for(let i=0;i<3;i++)c.push(tint.r,tint.g,tint.b)
  }
  const capital=year===1987&&shape==='capital'&&unit.name==='Iowa'
  let mastRig,surfaceRig
  function playerMast(z,foot,top){
    mastRig=drawMast({p,c,quad,cap},year,z,foot,top)
  }
  function quad(col,a,b,d,e){tri(col,a,b,d);tri(col,a,d,e)}
  function skin(col,a,b){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      quad(col,a[i],b[i],b[j],a[j])
    }
  }
  function cap(col,a){
    for(let i=1;i<a.length-1;i++)tri(col,a[0],a[i+1],a[i])
  }
  function block(col,x,y,z,w,h,l,cut=0,rake=0){
    function ring(i){
      const a=w/2,b=l/2,k=Math.min(a*.99,b*.99,cut)
      return (k?[[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k],[-a+k,-b]]:
        [[a,-b],[a,b],[-a,b],[-a,-b]]).map(([u,v])=>[x+u,y+h*i,z+v+rake*i])
    }
    const lo=ring(0),hi=ring(1)
    skin(col,lo,hi)
    cap(col,hi);cap(col,lo.reverse())
  }
  const up=new T.Vector3(0,1,0)
  function pole(col,a,b,r=.055){
    if(auxiliary&&r<.105){rigging.push([col,a,b,r]);return}
    rod(col,a,b,r)
  }
  function rod(col,a,b,r){
    const q=new T.Quaternion().setFromUnitVectors(up,new T.Vector3(...b).sub(new T.Vector3(...a)).normalize())
    const sides=capital&&r<.1?3:6
    const ring=v=>Array.from({length:sides},(_,i)=>{
      const t=i*Math.PI/(sides/2)
      return new T.Vector3(r*Math.cos(t),0,r*Math.sin(t)).applyQuaternion(q).add(new T.Vector3(...v)).toArray()
    })
    const A=ring(a),D=ring(b)
    skin(col,A,D);cap(col,D);cap(col,A.reverse())
  }
  const ink=0x192932,iron=0x37484b,cream=0xe6dcc1,ochre=0xc17a31,oxide=0x873427
  const grey=[0x667778,0x65727b,0x748687,0x7d8281][seed%4]
  const light=old?0xa9b2a9:0xb4c2c4
  const liner=shape==='liner',carrier=shape==='carrier',cargo=shape==='cargo',tanker=shape==='tanker'
  const trade=liner||cargo||tanker
  const paint=stores?0x64777f:oiler?0x455b61:trade?(liner?ink:seed%2?0x3b4845:0x394653):grey
  const wall=auxiliary?0x98a8aa:trade?cream:light,deck=old?0x746959:oiler?0x815343:0x47565b
  function mast(x,y,z,h){
    const point=[x,y+h,z+.6]
    pole(grey,[x,y,z],point,.2)
    pole(iron,[x-2,y+h-.9,z+.55],[x+2,y+h-.9,z+.55],.095)
    for(const s of [-1,1])pole(iron,[x+2*s,y,z],point,.035)
    block(cream,x,y+h,z+.6,.25,.42,.25)
  }
  // Vary the deck contact shade across a face without an extra material.
  function gradient(a,b,d){
    for(const [point,paint] of [a,b,d]){
      p.push(...point)
      tint.setHex(paint)
      c.push(tint.r,tint.g,tint.b)
    }
  }
  // The skin is unindexed for panel colours. Store smooth normals only for
  // its lathed surface so fittings and plate edges keep their sharp creases.
  let sailBase,range
  const smooth=[]
  if(capital){
    // The lower corners catch more sky than the ones under the brow.
    function glazing(low,high,a,b,d,e){
      p.push(...a,...b,...d,...a,...d,...e)
      for(const paint of [low,high,high,low,high,low]){
        tint.setHex(paint)
        c.push(tint.r,tint.g,tint.b)
      }
    }
    surfaceRig=capitalDeck({block,pole,quad,tri,glazing},()=>p.length/3)
  }else if(year===1987&&unit.kind==='ship'){
    surfaceRig=norwegianSurface(unit,{block,pole,quad,tri,gradient},()=>p.length/3)
  }
  if(shape==='sub'){
    const skinColor=old?0x465456:0x242e33
    const detailed=playerHull&&year===1987&&unit.name==='Trafalgar'
    const atlantic=year===1987&&atlanticStations(unit)
    const stations=atlantic||(detailed?sableProfile():old?[[-.5,.01],[-.486,.43],[-.45,.69],[-.36,.91],[-.21,1],[.23,1],[.39,.67],[.47,.35],[.5,.08]]:
      [[-.5,.01],[-.493,.51],[-.475,.8],[-.45,.94],[-.4,1],[.24,1],[.34,.91],[.41,.69],[.47,.36],[.5,.11]])
    // Normalized axial station, radius and derivative. The paint strips
    // below use these same stations, including their original endpoints.
    function sableProfile(){
      const bow=[-.5,-.499,-.496,-.491,-.484,-.475,-.464,-.45,-.433,-.416,-.4].map(z=>{
        const u=(-.4-z)/.1,r=Math.sqrt(1-u**3)
        return z===-.5?[z,0,0]:[z,r,15*u*u/r]
      })
      const stern=[.24,.29,.34,.375,.41,.44,.47,.5].map(z=>{
        const t=(z-.24)/.26
        return [z,1-.89*t**2.4,-.89*2.4*t**1.4/.26]
      })
      return bow.concat(stern)
    }
    const sectors=detailed?48:32
    // Keep the original silhouette and endpoint normals. The broad spans
    // need intermediate vertices for a local indentation on the player hull.
    const rings=[]
    for(const [k,[z,r,dr]] of stations.entries()){
      const [za,ra]=stations[Math.max(0,k-1)], [zb,rb]=stations[Math.min(k+1,stations.length-1)]
      const slope=detailed?-dr*B*.5/L:(ra-rb)*B*.5/((zb-za)*L)
      if(flexible&&z>-.37&&za<.37){
        const count=Math.ceil((z-za)*60),prior=rings.at(-1)
        for(let i=1;i<count;i++){
          const t=i/count
          rings.push([za+t*(z-za),ra+t*(r-ra),prior[2]+t*(slope-prior[2])])
        }
      }
      rings.push([z,r,slope])
    }
    let prev,lastNormals,first
    for(const [k,[z,r,slope]] of rings.entries()){
      const normals=[]
      const ring=Array.from({length:sectors},(_,i)=>{
        const t=i*Math.PI/(sectors/2)
        normals.push(r===0?new T.Vector3(0,0,-1):new T.Vector3(Math.cos(t),Math.sin(t),slope).normalize())
        return [B*r*.5*Math.cos(t),B*r*.5*Math.sin(t),L*z]
      })
      if(prev)for(let i=0;i<sectors;i++){
        const j=(i+1)%sectors
        const color=i>=sectors/2?0x20292c:i===1&&old?grey:skinColor
        // At the pole only one triangle per sector has area.
        if(rings[k-1][1]!==0){
          smooth.push(lastNormals[i],lastNormals[j],normals[j])
          tri(color,prev[i],prev[j],ring[j])
        }
        smooth.push(lastNormals[i],normals[j],normals[i])
        tri(color,prev[i],ring[j],ring[i])
      }
      if(k===0)first=ring
      prev=ring
      lastNormals=normals
    }
    // Add the smooth tail housing before the first flat-shaded cap.
    if(atlantic&&unit.name==='Victor III')victorFairing({tri,smooth},unit)
    if(atlantic)cap(skinColor,first)
    if(detailed||atlantic)cap(skinColor,prev.reverse())
    const tower=steam?.02:old?-.02:-.14+(seed%5)*.012
    const y=B*.5,h=B*(steam?.35:old?.51:.57)
    if(old){
      block(grey,0,.23*B,0,.54*B,.29*B,.8*L,B*.26)
      for(let i=-16;i<=16;i++)for(const s of [-1,1])
        block(ink,s*.27*B,.435*B,L*i*.022,.04,.18,L*.012)
    }
    if(playerHull&&year===1943&&unit.name==='T class'){
      // Original Atlantic bridge. Sweep the rounded brow forward and
      // leave the rear walk low so the two ends read differently in fog.
      const z=L*tower,deckY=.52*B,walk=deckY+2.86
      const slate=0x506365,foam=0x9caaa5,shadow=0x303e43
      // Break up the broad top plane with a narrow weathered walkway.
      block(iron,0,deckY-.008,0,.513*B,.037,.794*L,.245*B)
      for(const [start,end] of [[-31,-21],[-20.88,-8.45],[4.5,16],[16.12,26],[26.12,31]])
        block(0x5e635e,0,deckY+.025,(start+end)/2,2.66,.027,end-start,.15)
      function oval(height,front,aft,r){
        const points=[]
        for(const sign of [-1,1])for(let i=0;i<=6;i++){
          const angle=i*Math.PI/6
          points.push([sign*r*Math.cos(angle),height,z+(sign<0?front+r:aft-r)+sign*r*Math.sin(angle)])
        }
        return points
      }
      // Cap both ends of a closed, rounded block.
      function band(col,lo,hi){
        skin(col,lo,hi)
        cap(col,hi)
        cap(col,lo.slice().reverse())
      }
      const foot=oval(deckY-.01,-5.95,5.25,1.44)
      const chine=oval(deckY+.27,-5.88,5.18,1.32)
      const waist=oval(walk-.35,-5.44,4.35,1.28)
      const ledge=oval(walk-.13,-5.8,5.48,1.68)
      const rim=oval(walk,-5.8,5.48,1.68)
      skin(shadow,foot,chine)
      skin(slate,chine,waist)
      // Cool bounce on the underside keeps the overhang legible from below.
      skin(0x78969d,waist,ledge)
      skin(foam,ledge,rim)
      cap(iron,rim)
      // Open, flared coaming with a dark inner wall and a narrow rolled edge.
      const crown=walk+2.14
      const sill=oval(walk,-5.52,.79,1.42)
      const brow=oval(crown-.22,-5.94,.94,1.52)
      const lip=oval(crown,-6.08,1.02,1.62)
      const inside=oval(crown,-5.92,.86,1.46)
      const well=oval(walk+.6,-5.3,.68,1.24)
      skin(grey,sill,brow)
      skin(foam,brow,lip)
      skin(light,lip,inside)
      skin(shadow,inside,well)
      cap(iron,well)
      // Recessed side panels, ribs and a short return rail over the overhang.
      for(const side of [-1,1]){
        for(let i=0;i<4;i++){
          const d=z-3.94+.85*i
          block(ink,side*1.5,crown-.88,d,.07,.38,.57)
          block(foam,side*1.52,crown-.51,d,.1,.065,.64)
        }
        for(let i=0;i<5;i++)
          block(shadow,side*1.29,walk-1.18,z-3.48+i*.62,.06,.31,.37)
        for(const d of [-4.01,-.41,1.4,3.2])
          pole(iron,[side*1.28,walk-1.08,z+d],[side*1.61,walk-.13,z+d+.17],.069)
        pole(slate,[side*.86,walk-1.38,z+3.48],[side*1.04,walk-.09,z+4.85],.09)
      }
      const rail=[[1.53,-.68],[1.53,.82],[1.53,2.33],[1.53,3.82],[1.08,4.9],
        [0,5.35],[-1.08,4.9],[-1.53,3.82],[-1.53,2.33],[-1.53,.82],[-1.53,-.68]]
      for(const [i,[x,d]] of rail.entries()){
        pole(grey,[x,walk,z+d],[x,walk+1.04,z+d],.05)
        if(i)for(const dy of [.53,1.04]){
          const [px,pd]=rail[i-1]
          pole(foam,[px,walk+dy,z+pd],[x,walk+dy,z+d],.047)
        }
      }
      band(shadow,oval(walk,.88,3.45,.62),oval(walk+.66,1.04,3.32,.55))
      for(const [d,height,r] of [[-1.72,1.36,.16],[-.74,1.82,.125]]){
        if(d===-1.72)playerMast(z+d,crown+.48,crown+height)
        else pole(iron,[0,walk+.58,z+d],[0,crown+height,z+d],r)
        pole(slate,[0,walk+.59,z+d],[0,crown+.39,z+d],r+.11)
        pole(foam,[0,crown+.39,z+d],[0,crown+.49,z+d],r+.14)
      }
    }else if(playerHull&&year===1944&&unit.name==='Gato class'){
      // A cut-down fairwater with stepped, open lookout platforms.
      // Keep the deck and bridge in the same vertex batch as the hull.
      const z=L*tower,walk=y+h*.63,top=y+h+.18
      block(iron,0,.52*B,0,.52*B,.07,.797*L,.25*B)
      block(skinColor,0,.52*B,z,2.62,walk-.52*B,12.8,1.24,.28)
      block(grey,0,walk,z+.25,3.55,.16,14.7,1.68)
      block(iron,0,walk+.16,z+.25,3.39,.045,14.54,1.6)
      block(grey,0,walk+.205,z-.55,2.44,top-walk-.205,6.4,1.13,.34)
      block(light,0,top,z-.21,2.63,.105,6.61,1.22)
      block(ink,0,top+.105,z-.21,2.35,.04,6.33,1.08)
      for(const sign of [-1,1]){
        // Two levels of railing with return corners around each end.
        const rail=[[-1.68,-5.4],[-1,-6.56],[0,-6.94],[1,-6.56],[1.68,-5.4]]
          .map(([x,d])=>[x,z+.25+sign*d])
        for(const side of [-1,1]){
          const x=side*1.68
          for(const d of [3.4,1.4])rail[side<0?'unshift':'push']([x,z+.25-sign*d])
          for(let i=0;i<5;i++)block(ink,side*1.31,walk-.65,z+sign*3.9+(i-2)*.51,.05,.33,.28)
          pole(iron,[side*1.26,walk-.8,z+sign*4],[x,walk,z+sign*4.65],.07)
        }
        for(const [i,[x,d]] of rail.entries()){
          pole(grey,[x,walk+.2,d],[x,walk+1.12,d],.04)
          if(i)for(const dy of [.65,1.12]){
            const [px,pd]=rail[i-1]
            pole(light,[px,walk+dy,pd],[x,walk+dy,d],.034)
          }
        }
        for(let i=0;i<3;i++)block(ink,sign*1.22,top-.59,z-1.86+i*.66,.06,.31,.45)
      }
      for(const [d,height] of [[-.31,2.74],[.63,3.28],[2.17,2.03]]){
        if(d===-.31)playerMast(z+d,top+height*.58-.01,top+height)
        else pole(iron,[0,top+.14,z+d],[0,top+height,z+d],.105)
        pole(grey,[0,top+.14,z+d],[0,top+height*.58,z+d],.21)
      }
    }else if(atlantic){
      if(!flexible)range=atlanticRange(p,stations,sectors)
      atlanticCasing({block,quad,tri,closeOnly:range?.closeOnly},unit)
    }else{
      block(skinColor,0,y*.87,L*tower,.28*B,h+.13*y,.135*L,.135*B,old?0:.5)
      block(old?grey:iron,0,y+h,L*tower+(old?0:.5),.29*B,.19,.135*L,.135*B)
      if(old&&!steam)block(iron,0,y+h+.18,L*tower,.37*B,.72,.095*L,.18*B)
      const animated=detailed||(playerHull&&year===1917&&unit.name==='E class')
      if(animated)playerMast(L*tower,y+h+.18,y+h+2.1)
      for(let i=animated?1:0;i<(steam?1:3);i++)
        pole(i===1?iron:grey,[0,y+h,L*tower+i*.54],[0,y+h+2.1+i*.45,L*tower+i*.54],.095)
    }
    if(detailed){
      // Contact shading uses the same dimensions as the stepped footing below.
      sailBase=new T.Vector4(.1845*B,y,L*tower,.0755*L)
      // Sable's four swept fins share a rounded leading edge and a short
      // contrasting tip. Rotate the same cross section about the long axis.
      for(let k=0;k<4;k++){
        const angle=k*Math.PI/2,cs=Math.cos(angle),sn=Math.sin(angle)
        const extent=B*(k%2?.675:k===0?.58:.57)
        const at=(u,v,z)=>[u*cs-v*sn,u*sn+v*cs,z]
        const rib=(v,w,front,back)=>[
          [-.34,front],[.34,front],[1,front+.72],[.6,back-.23],
          [.24,back],[-.24,back],[-.6,back-.23],[-1,front+.72]
        ].map(([q,z])=>at(w*q,v,z))
        const root=rib(1.65,.51,L*.357,L*.45)
        const edge=rib(extent-.25,.235,L*.409,L*.455)
        const tip=rib(extent,.15,L*.414,L*.452)
        skin(k%2?iron:0x182329,root,edge)
        skin(0x566265,edge,tip)
        cap(iron,tip)
      }
      // Rolled rim, matte interior and radial struts on the tail fairing.
      const shadow=0x0e181f
      const ring=(r,z)=>Array.from({length:32},(_,i)=>{
        const a=i*Math.PI/16
        return [r*Math.cos(a),r*Math.sin(a),z]
      })
      const rings=[[1.68,39.65],[1.85,39.86],[1.83,41.57],[1.76,41.7],
        [1.57,41.7],[1.54,41.53],[1.53,39.89],[1.68,39.65]]
      for(let j=1;j<rings.length;j++){
        const a=ring(...rings[j-1]),b=ring(...rings[j])
        skin([null,iron,skinColor,0x43535a,0x39444a,shadow,shadow,iron][j],b,a)
      }
      for(let i=0;i<7;i++){
        const angle=i*2*Math.PI/7
        const point=(r,z)=>[Math.cos(angle)*r,Math.sin(angle)*r,z]
        pole(0x4a5150,point(.75,41.68),point(1.63,41.37),.095)
      }
      skin(0x655a46,ring(.67,42.27),ring(.71,42.01))
      skin(iron,ring(.55,42.5),ring(.67,42.27))
    }else if(atlantic){
      atlanticTail({quad,tri},unit)
    }else{
      block(skinColor,0,-.57*B,.408*L,.09*B,1.15*B,.068*L,.04*B,1)
      block(skinColor,0,0,.415*L,1.35*B,.18,.045*L,.8)
    }
    if(!old){
      // Fictional yard finish. Trace the actual faceted plating so the
      // fine raised strips sit flush on the hull at every viewing angle.
      const soot=0x10191d,pewter=0x485256,stone=0xbdbba5
      const side=(sign,t,z,r)=>{
        t*=sectors/32
        const i=Math.floor(t),a=i*Math.PI/(sectors/2),b=a+Math.PI/(sectors/2),f=t-i
        return [sign*r*((1-f)*Math.cos(a)+f*Math.cos(b)),r*((1-f)*Math.sin(a)+f*Math.sin(b)),z*L]
      }
      function strip(col,sign,a,b,lo,hi,lift=.021){
        let last
        for(const [z,r] of stations){
          if(z<lo||z>hi)continue
          const row=[]
          row.push(side(sign,a,z,r*y+lift))
          for(let i=Math.floor(a*sectors/32)+1;i*32/sectors<b;i++)row.push(side(sign,i*32/sectors,z,r*y+lift))
          row.push(side(sign,b,z,r*y+lift))
          if(last)for(let i=1;i<row.length;i++){
            if(sign>0)quad(col,last[i-1],last[i],row[i],row[i-1])
            else quad(col,last[i],last[i-1],row[i-1],row[i])
          }
          last=row
        }
      }
      function patch(col,sign,a,b,lo,hi,lift=.036){
        const at=(t,z)=>side(sign,t,z,y+lift)
        if(sign>0)quad(col,at(a,lo),at(b,lo),at(b,hi),at(a,hi))
        else quad(col,at(b,lo),at(a,lo),at(a,hi),at(b,hi))
      }
      if(atlantic){
        // Shoulder paint starts where the curved bow reaches full beam.
        const [[fore],[aft]]=stations.filter(([,radius])=>radius===1)
        for(const sign of [-1,1]){
          strip(soot,sign,-1,-.87,-.45,.41)
          strip(pewter,sign,-.87,-.8,-.45,.41)
          strip(soot,sign,4.84,5,-.45,.38)
          strip(iron,sign,5,5.12,-.45,.38)
          for(const z of [fore+.017,aft-.025])for(let i=0;i<9;i++){
            const t=.15+i*.265
            patch(stone,sign,t,t+.097,z,z+(i%2?.0034:.0063))
          }
          const panels=()=>{
            for(let i=0;i<20;i++){
              const z=fore+.035+i*(aft-fore-.07)/20
              patch(iron,sign,5.57,5.87,z,z+.017)
              patch(soot,sign,5.61,5.78,z+.002,z+.015,.051)
            }
          }
          if(range)range.closeOnly(panels)
          else panels()
        }
      }else{
        // Stepped coaming, footplates and recessed covers.
        block(iron,0,y-.21,-.074*L,B*.34,.29,L*.589,.64)
        block(soot,0,y+.08,-.074*L,B*.245,.046,L*.575,.47)
        for(const z of [-.315,-.244,.038,.169]){
          block(pewter,0,y+.126,z*L,1.78,.067,1.94,.55)
          block(skinColor,0,y+.193,z*L,1.53,.053,1.69,.49)
          block(iron,0,y+.246,z*L,.18,.089,1.02)
        }
        const center=L*tower
        block(iron,0,y+.13,center,.369*B,.36,.151*L,.16*B,.144)
        block(soot,0,y+h-.84,center+.45,.285*B,.69,.1354*L,.134*B,.046)
        for(const sign of [-1,1]){
          strip(soot,sign,-1,-.89,-.45,.41)
          strip(pewter,sign,-.89,-.834,-.45,.41)
          strip(soot,sign,4.9,5,-.4,.34)
          strip(iron,sign,5,5.13,-.4,.34)
          strip(soot,sign,6.42,6.92,-.4,.24)
          for(let i=0;i<30;i++){
            const z=-.355+i*.019
            patch(iron,sign,6.46,6.89,z,z+.017,.048)
            patch(soot,sign,6.51,6.73,z+.002,z+.015,.067)
            patch(soot,sign,5.54,5.73,z,z+.012)
          }
          for(const z of [-.387,.224])for(let i=0;i<9;i++){
            const t=.16+i*.268
            patch(stone,sign,t,t+.097,z,z+(i%2?.0034:.0063))
          }
          // Fictional yard insignia and a contrasting trim stripe around the sail.
          const wall=(c,v,u,z0,z1,width)=>{
            const at=(k,z)=>[sign*(.14*B+.031),y+h*k,center+z]
            if(sign>0)quad(c,at(v,z0),at(u,z1),at(u,z1+width),at(v,z0+width))
            else quad(c,at(v,z0+width),at(u,z1+width),at(u,z1),at(v,z0))
          }
          wall(pewter,.77,.794,-.039*L,-.039*L,.083*L)
          if(seed%3===2)wall(ochre,.47,.58,-.019*L,-.019*L,.038*L)
          else for(const dz of (seed%3?[-.005*L]:[-.012*L,.002*L]))wall(stone,.39,.68,dz,dz+.013*L,.006*L)
          for(let i=0;i<8;i++)wall(iron,.113+i*.071,.143+i*.071,.034*L,.034*L,.008*L)
          for(let i=0;i<6;i++){
            const z=center+L*(-.027+i*.011)
            block(iron,sign*.142*B,y+h-.755,z,.064,.498,.0086*L)
          }
          for(let j=0;j<8;j++)block(skinColor,sign*.142*B,y+.091,L*(-.32+j*.071),.126,.066,.054*L)
        }
      }
    }
  }else if(!surfaceRig){
    const y=Math.max(3.2,B*(carrier?.36:trade?.33:.28)),beam=carrier?B*.73:B
    const stations=[[-.5,.005,1],[-.46,.48,.65],[-.4,.77,.28],[-.31,.94,.04],[-.22,1,0],[.21,1,0],[.37,.93,0],[.465,.76,.06],[.5,.48,.1]]
    const outline=[...stations,...stations.slice().reverse().map(([z,r,h])=>[z,-r,h])]
    const layer=(height,w,l,rise)=>outline.map(([z,r,h])=>[r*beam*.5*w,height+h*rise,z*L*l])
    let prev=layer(-y*.95,.58,.81,0)
    cap(oxide,prev.slice().reverse())
    for(const [h,w,l,s,col] of [[-.45,.92,.95,0,oxide],[.48,.955,.966,0,ink],[y-.22,.999,.998,1.65,paint],[y,1,1,1.65,wall]]){
      const next=layer(h,w,l,s)
      if(oiler&&h===y-.22){
        const stripe=layer(.85,.9576,.9679,.1)
        skin(0x8e9b91,prev,stripe)
        prev=stripe
      }
      skin(col,prev,next)
      prev=next
    }
    if(auxiliary){
      // Join opposite stations so a raised bow does not lift the work deck.
      for(let i=1;i<stations.length;i++)quad(deck,prev[i-1],prev.at(-i),prev.at(-i-1),prev[i])
    }else cap(deck,prev)
    for(let i=0;i<prev.length;i++){
      const a=prev[i],b=prev[(i+1)%prev.length]
      const lift=v=>[v[0],v[1]+.82,v[2]]
      const steps=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/4)
      for(let j=0;j<steps;j++){
        const v=a.map((n,k)=>n+(b[k]-n)*j/steps)
        pole(light,v,lift(v),.041)
      }
      pole(light,lift(a),lift(b),.04)
    }
    function house(x,base,z,w,l,n){
      const h=Math.min(2.85,beam*.195)
      for(let i=0;i<n;i++){
        const a=i===n-1?w*1.09:w,b=l*(1-.09*i),v=base+h*i
        block(wall,x,v,z,a,h-.17,b,.8)
        block(grey,x,v+h-.17,z,a+.48,.17,b+.48,.98)
        for(const s of [-1,1]){
          for(let j=0;j<6;j++)block(ink,x+s*a/2,v+h*.48,z+b*(j-2.5)*.13,.07,h*.29,b*.084)
        }
        if(i===n-1)for(let j=0;j<7;j++)block(ink,x+a*(j-3)*.11,v+h*.48,z-b/2,a*.082,h*.32,.08)
      }
      return base+n*h
    }
    function funnel(x,base,z,w){
      const h=Math.min(w*2.2,11)
      for(const [a,b,col] of [[0,.63,trade?ochre:grey],[.63,.79,trade?oxide:iron],[.79,1,ink]]){
        block(col,x,base+h*a,z+a,w,h*(b-a),1.34*w,.32*w,b-a)
      }
    }
    if(auxiliary){
      const tie=auxiliary({block,pole,quad},L,B,y)
      const solidCount=p.length/3
      for(const args of rigging)rod(...args)
      pennant(quad,tie,stores)
      surfaceRig=geo=>{
        const fly=pennantMotion(geo,tie,solidCount)
        fly(0,0,0)
        return fly
      }
    }else if(carrier){
      const base=y+4.6,x=B*.35
      block(grey,0,y,0,beam*.89,3.7,L*.79,4)
      block(deck,0,base-.9,0,B,.9,L*.98,5)
      for(const s of [-1,1])block(cream,s*.25*B,base,0,.29,.05,L*.92)
      for(let i=-9;i<=9;i++)block(cream,0,base,i*L*.05,.31,.05,L*.026)
      // Hangar recesses and overhanging gallery walks.
      for(const sign of [-1,1]){
        const side=sign*beam*.445
        for(let i=-9;i<=9;i++){
          const z=L*.039*i
          block(i%5===0?ink:iron,side,y+.24,z,.12,2.86,L*.032)
          for(let j=1;j<6;j++)block(grey,side+sign*.074,y+.24+.45*j,z,.07,.053,L*.032)
          pole(grey,[side,y+.25,z],[sign*B*.473,base-.95,z],.14)
        }
        const edge=sign*(B*.5+.8)
        for(const i of [-1,1]){
          const z=i*.239*L
          block(iron,edge,base-1.12,z,1.8,.25,L*.414)
          for(const h of [.04,.55])pole(light,[edge+sign*.8,base-h,z-.207*L],[edge+sign*.8,base-h,z+.207*L],.046)
          for(let j=-16;j<=16;j++){
            const u=z+j*L*.0129
            pole(grey,[edge+sign*.8,base-1,u],[edge+sign*.8,base,u],.055)
          }
        }
      }
      for(const t of [-.31,.05,.32]){
        const z=t*L
        block(iron,0,base+.018,z,B*.49,.044,L*.068)
        block(grey,0,base+.063,z,B*.465,.026,L*.065)
      }
      for(let j=0;j<12;j++)block(cream,B*(j-5.5)*.058,base,-.447*L,B*.026,.04,L*.034)
      const top=house(x,base,-.03*L,beam*.235,L*.13,3)
      mast(x,top,0,11)
      funnel(x,base,.06*L,5)
    }else{
      const z=L*(tanker&&old?-.09:tanker?.315:liner?-.04:cargo?(old?0:.29):-.138)
      const top=house(0,y,z,beam*(liner?.8:.61),L*(liner?.59:steam?.108:.153),liner?4:steam?2:3)
      mast(0,top,z,old?8:11)
      if(liner){
        for(const i of [-1,1])funnel(0,top,z+i*.095*L,beam*.27)
      }else{
        const f=tanker&&old?L*.35:z+L*(steam?.085:.108)
        block(wall,0,y,f,.54*beam,3,.06*L,.5)
        funnel(0,y+3,f,beam*.24)
        if(steam&&shape==='escort')funnel(0,y,L*.003,beam*.22)
      }
      if(steam){
        for(const t of [-.33,.32]){
          const h=Math.max(13,L*.125)
          mast(0,y,t*L,h)
          for(const sign of [-1,1])pole(iron,[0,y+h,t*L+.6],[sign*beam*.265,y+.25,t*L*.59],.06)
        }
        pole(iron,[0,y+Math.max(13,L*.125),-.33*L+.6],[0,y+Math.max(13,L*.125),.32*L+.6],.055)
      }
      if(tanker){
        for(let i=-3;i<3;i++)for(const sign of [-1,1]){
          const x=sign*beam*.275,t=(i+.45)*L*.09
          pole(iron,[x,y,t],[x,y+.65,t],beam*.069)
          pole(oxide,[x,y+.65,t],[x,y+.84,t],beam*.06)
        }
        for(let i=-2;i<=2;i++)pole(i?grey:oxide,[i*.78,y+.5,-L*.32],[i*.78,y+.5,L*.19],.24)
        for(let i=-3;i<3;i++)block(iron,0,y,i*L*.09,beam*.64,.28,1)
      }else if(cargo){
        for(const t of old?[-.31,-.17,.21,.34]:[-.31,-.17,-.03,.11]){
          block(iron,0,y+.04,t*L,beam*.67,.83,.11*L,.47)
          block(deck,0,y+.87,t*L,beam*.62,.19,.105*L)
        }
        for(const t of old?[-.24,.275]:[-.24,.04]){
          mast(0,y,t*L,13)
          for(const s of [-1,1]){
            const tip=[0,y+6,L*(t+s*.085)]
            pole(ochre,[0,y+1,t*L],tip,.17)
            pole(iron,tip,[0,y+12,t*L],.055)
          }
        }
      }else if(!liner){
        for(const dir of [-1,1])for(const side of [-1,1]){
          const x=side*beam*.18,t=dir*L*.333
          block(grey,x,y+.05,t,beam*.23,.58,L*.058,.22)
          block(light,x,y+.63,t,beam*.25,.15,L*.061,.22)
          for(let i=0;i<2;i++)pole(iron,[x,y,t+dir*(.047+i*.012)*L],[x,y+1.1,t+dir*(.047+i*.012)*L],.21)
        }
        const top2=house(0,y,L*.18,beam*.5,L*.175,shape==='capital'?3:1)
        mast(0,top2,L*.18,8)
        if(old||shape==='capital')funnel(0,y,L*(steam?.073:.056),beam*.27)
      }
      for(const s of [-1,1])for(let j=0;j<(liner?6:1);j++){
        const t=z+L*(liner?(j-2.5)*.075:0)
        block(iron,s*beam*.36,y+2,t,.18,1.8,.053*L)
        block(ochre,s*beam*.415,y+2,t,beam*.103,.8,.06*L,.82)
        block(cream,s*beam*.415,y+2.8,t,beam*.08,.24,.052*L,.5)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geo.computeVertexNormals()
  const root=new T.Group()
  for(const [i,v] of smooth.entries())geo.attributes.normal.setXYZ(i,v.x,v.y,v.z)
  if(sailBase)root.userData.sailBase=sailBase
  range?.install(root,geo)
  root.userData.subFinish=shape==='sub'
  root.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.74})))
  if(range&&unit.name==='Victor III')installScrew(root)
  if(mastRig)installMast(root,mastRig)
  if(surfaceRig){
    root.userData.flyPennant=surfaceRig(geo)
    const site=scheduledSite(unit)
    if(site?.lamp){
      const lights=fitDeckLights(root,null,site)
      root.userData.detail=lights.detail
      root.userData.animate=lights.sample
    }
    root.userData.deckFinish=true
    root.userData.deckHeight=auxiliary?B*.33:capital?8.4:carrier?14.6:4.6
  }
  return root
}

// One independently turning part under the hull. Capture rotation in model
// space so the whole ship can still roll, dive and turn in the exterior.
function installScrew(root){
  const hull=root.children[0]
  const material=new T.MeshStandardMaterial({vertexColors:true,metalness:.38,roughness:.47})
  const screw=new T.Mesh(victorScrew(),material)
  screw.name='Screw'
  screw.position.z=51.72
  screw.userData.fitting=true
  hull.add(screw)
  let previous
  root.userData.resetScrew=()=>{
    previous=undefined
    screw.rotation.z=0
    screw.visible=true
  }
  root.userData.spinScrew=(time,speed,loss,ppm)=>{
    // Use the presentation clock, including its held frames. Integrate
    // changes in speed without jumping to a new absolute shaft angle.
    const elapsed=previous===undefined||time<previous?0:time-previous
    previous=time
    const power=loss===2?0:loss===1?.45:1
    const rate=Math.max(-1,Math.min(1,speed/18))
    screw.rotation.z=(screw.rotation.z+elapsed*rate*power*2*Math.PI)%(2*Math.PI)
    // Hysteresis around a four-pixel rotor. Keep phase while culled.
    if(ppm<.55)screw.visible=false
    else if(ppm>.7)screw.visible=true
  }
  hull.geometry.addEventListener('dispose',()=>{
    screw.geometry.dispose()
    material.dispose()
  })
}
