import * as T from 'three'

// Hand-picked vertices in the patrol herring bake. Keep the Blender
// pigments, sun normals and longitudinal coordinates for the tail stroke.
export function distantHerring(geometry){
  const g=new T.BufferGeometry()
  // Snout, four clockwise sections viewed from the tail, fork and dorsal fin.
  const ids=[61, 73,75,77,79, 105,107,110,111,113,115, 147,148,150,151,152,154,
    173,174,179,176, 45,180,50,182,39, 0,7,3]
  for(const name of ['position','normal','color']){
    const src=geometry.attributes[name]
    const attr=new T.BufferAttribute(new src.array.constructor(ids.length*3),3,src.normalized)
    ids.forEach((id,i)=>attr.copyAt(i,src,id))
    g.setAttribute(name,attr)
  }
  // Chords cut into the curved flanks. Expand just the four rings so
  // their projected area stays close to that of the high-detail body.
  const p=g.attributes.position
  for(let i=1;i<=20;i++)p.setXY(i,1.20*p.getX(i),1.07*p.getY(i))
  const index=[
    0,1,2, 0,2,3, 0,3,4, 0,4,1,
    1,5,6, 1,6,2, 2,6,7, 2,7,3, 3,7,8,
    3,8,9, 3,9,4, 4,9,10, 4,10,1, 1,10,5,
    5,11,12, 5,12,6, 6,12,13, 6,13,7, 7,13,14, 7,14,8,
    8,14,15, 8,15,9, 9,15,16, 9,16,10, 10,16,11, 10,11,5,
    11,17,12, 12,17,18, 12,18,13, 13,18,19, 13,19,14,
    14,19,15, 15,19,20, 15,20,16, 16,20,17, 16,17,11,
    17,21,18, 18,21,19, 19,21,20, 20,21,17
  ]
  // Thin fins visible from either side with the same single-sided shader.
  for(const [a,b,c] of [[22,23,21],[22,21,24],[24,21,25],[26,27,28]])
    index.push(a,b,c,a,c,b)
  g.setIndex(index)
  return g
}
