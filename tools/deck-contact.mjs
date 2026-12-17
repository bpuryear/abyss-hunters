// node tools/deck-contact.mjs > contact.csv. Local metres. Static near hull only,
// excludes separate animated meshes, atmospheric effects and camera visibility.
import assert from 'node:assert/strict'
import {navalRegister} from '../naval-register.js'
import {navalModel} from '../models/naval.js'
import anchors from '../models/anchors.json' with {type:'json'}

import outfit from '../models/outfit.json' with {type:'json'}
import {decode,unpack} from '../models/packed.js'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'

function footprint(key,h){
  const asset=outfit[key]
  const p=unpack(asset,gunzipSync(decode(asset.data)).buffer).attributes.position
  let radius=0
  for(let i=0;i<p.count;i++)if(p.getY(i)<=h)radius=Math.max(radius,Math.hypot(p.getX(i),p.getZ(i)))
  return radius
}

function survey(g,site,kind){
  const [x,y,z]=site[kind]
  const {position:p,normal:n}=g.attributes
  const faces=[]
  const vertex=i=>{
    const k=g.index.getX(i)
    return [p.getX(k)-x,p.getZ(k)-z,p.getY(k)-y,n.getY(k)]
  }
  for(let i=0;i<g.drawRange.count;i+=3){
    const a=vertex(i),b=vertex(i+1),c=vertex(i+2)
    if(Math.max(a[2],b[2],c[2])<=-.09)continue
    if([0,1].some(d=>Math.min(a[d],b[d],c[d])>2.5||Math.max(a[d],b[d],c[d])< -2.5))continue
    const u=b.map((t,j)=>t-a[j]),v=c.map((t,j)=>t-a[j])
    const det=u[0]*v[1]-u[1]*v[0]
    if(det)faces.push({a,u,v,det})
  }
  // Interpolate the same local position and raw normal.y as deckSurface.
  // Return 2 if exposed from above, 1 if covered, 0 if unsupported.
  let centre
  function hit(X,Z){
    let high=-Infinity,best=-Infinity
    for(const {a,u,v,det} of faces){
      const dx=X-a[0],dz=Z-a[1]
      const s=(dx*v[1]-dz*v[0])/det,t=(dz*u[0]-dx*u[1])/det
      if(s< -1e-9||t< -1e-9||s+t>1+1e-9)continue
      const dy=a[2]+s*u[2]+t*v[2],ny=a[3]+s*u[3]+t*v[3]
      high=Math.max(high,dy)
      if(Math.abs(dy)<.09&&ny>.95&&dy>best){
        best=dy
        if(!X&&!Z)centre={dy,ny}
      }
    }
    return best===-Infinity?0:best>=high-1e-7?2:1
  }
  assert.equal(hit(0,0),2,kind+' centre off deck')
  const directions=Array.from({length:360},(_,i)=>[Math.cos(i*Math.PI/180),Math.sin(i*Math.PI/180)])
  const exposed=r=>directions.every(([c,s])=>hit(c*r,s*r)===2)
  let cm=0
  while(cm<250&&exposed((cm+1)/100))cm++
  const part=kind==='lamp'?site.lightMesh??'lamp':site.baseMesh??'plinth'
  const foot=footprint(part,.001)
  assert.ok(cm/100>=foot,part+' overhang')
  if(kind==='mount')assert.ok(cm>=155,'incomplete painted perimeter')
  return [part,centre.dy.toFixed(7),foot.toFixed(4),cm/100,
    ...[1.49,1.55,1.68,1.83].map(r=>kind==='mount'?Number(exposed(r)):'')]
}

console.log('model,site,part,centre_dy_m,foot_m,clear_m,ring149,ring155,ring168,ring183')
for(const unit of navalRegister.filter(u=>u.kind==='ship')){
  const root=navalModel(unit),site=anchors[unit.model]
  root.userData.detail(true)
  const g=root.children[0].geometry
  for(const kind of ['lamp','mount'])if(site[kind]){
    console.log([unit.model,kind,...survey(g,site,kind)].join(','))
  }
  root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
}
