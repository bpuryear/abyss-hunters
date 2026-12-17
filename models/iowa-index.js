import {BufferAttribute} from 'three'

// Most deck faces arrive as pairs of triangles. Look back one triangle
// only, so indexing stays linear without a string key or a mesh-wide map.
// A paint seam, hard edge or new moving span always starts fresh.
export function indexDeck(g,mounts,cloth){
  const {position,normal,color}=g.attributes
  const p=position.array,n=normal.array,c=color.array
  const ranges=mounts.flatMap(t=>[t,...t.rifles].flatMap(r=>r.ranges))
  const boundaries=new Uint8Array(position.count+1)
  for(const [a,b] of ranges)boundaries[a]=boundaries[b]=1
  const starts=new Uint32Array(position.count+1)
  const indices=new Uint32Array(position.count)
  const same=(v,i,j)=>v[i]===v[j]&&v[i+1]===v[j+1]&&v[i+2]===v[j+2]
  // Cross products from adjacent triangles on long planar panels
  // vary slightly after Float32 storage. Never round position or paint.
  const smooth=(i,j)=>Math.abs(n[i]-n[j])<1e-5&&Math.abs(n[i+1]-n[j+1])<1e-5&&
    Math.abs(n[i+2]-n[j+2])<1e-5
  let count=0
  for(let first=0;first<position.count;first+=3){
    starts[first]=count
    // The pennant writer needs all its original corners in strip order.
    const share=first>0&&first<cloth&&!boundaries[first]
    for(let k=first;k<first+3;k++){
      const i=k*3
      let index=count
      if(share)for(let a=first-3;a<first;a++){
        const j=indices[a]*3
        if(same(p,i,j)&&same(c,i,j)&&smooth(i,j)){
          index=indices[a]
          break
        }
      }
      indices[k]=index
      if(index===count){
        const j=3*count++
        for(let t=0;t<3;t++){
          p[j+t]=p[i+t]
          n[j+t]=n[i+t]
          c[j+t]=c[i+t]
        }
      }
    }
  }
  starts[position.count]=count
  for(const r of ranges){
    r[0]=starts[r[0]]
    r[1]=starts[r[1]]
  }
  for(const key of ['position','normal','color']){
    const a=g.attributes[key]
    g.setAttribute(key,new BufferAttribute(a.array.slice(0,count*3),3).setUsage(a.usage))
  }
  g.setIndex(new BufferAttribute(count<65536?new Uint16Array(indices):indices,1))
}
