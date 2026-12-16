import {Box3,Vector3} from 'three'

// Match seam duplicates within one rigid mesh. Never join two animated parts
// in their unrelated local coordinate systems.
export function componentSpan(geo){
  const idx=geo.index.array,p=geo.attributes.position
  const duplicate=new Map(),parent=[]
  const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(n=>Math.round(n*10000)).join(',')
  for(let i=0;i<p.count;i++){
    const k=key(i)
    if(!duplicate.has(k))duplicate.set(k,i)
    parent.push(duplicate.get(k))
  }
  function root(i){
    while(i!==parent[i])i=parent[i]=parent[parent[i]]
    return i
  }
  for(let i=0;i<idx.length;i+=3){
    const a=root(idx[i])
    parent[root(idx[i+1])]=a
    parent[root(idx[i+2])]=a
  }
  const pieces=new Map(),pt=new Vector3()
  for(let i=0;i<p.count;i++){
    const r=root(i)
    if(!pieces.has(r))pieces.set(r,new Box3())
    pieces.get(r).expandByPoint(pt.fromBufferAttribute(p,i))
  }
  return i=>{
    const size=pieces.get(root(i)).getSize(pt)
    return Math.max(size.x,size.y,size.z)
  }
}
