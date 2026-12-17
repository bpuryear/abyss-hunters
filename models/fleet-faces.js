import {BufferAttribute,BufferGeometry,DynamicDrawUsage,Color} from 'three'

// The deck rigs own unindexed triangles and only read flat normals at bind
// time. Normalize each face once. Match Three's Float32 cross product store
// before normalization so smooth barrel seams keep the same boundary tests.
function deckGeometry(positions,colors){
  const geometry=new BufferGeometry()
  const position=new BufferAttribute(positions,3).setUsage(DynamicDrawUsage)
  const p=position.array,n=new Float32Array(p.length)
  for(let i=0;i<p.length;i+=9){
    const ax=p[i]-p[i+3],ay=p[i+1]-p[i+4],az=p[i+2]-p[i+5]
    const cx=p[i+6]-p[i+3],cy=p[i+7]-p[i+4],cz=p[i+8]-p[i+5]
    const x=Math.fround(cy*az-cz*ay)
    const y=Math.fround(cz*ax-cx*az)
    const z=Math.fround(cx*ay-cy*ax)
    const scale=1/(Math.sqrt(x*x+y*y+z*z)||1)
    for(let j=i;j<i+9;j+=3){
      n[j]=x*scale
      n[j+1]=y*scale
      n[j+2]=z*scale
    }
  }
  geometry.setAttribute('position',position)
  geometry.setAttribute('normal',new BufferAttribute(n,3).setUsage(DynamicDrawUsage))
  geometry.setAttribute('color',new BufferAttribute(colors,3))
  return geometry
}

// Size the first chunk for a fully fitted ship. A future refit can grow it.
export function deckBuffers(triangleEstimate){
  if(!Number.isSafeInteger(triangleEstimate)||triangleEstimate<1)throw Error('Invalid triangle estimate')
  const tint=new Color()
  let p=new Float32Array(triangleEstimate*9),c=new Float32Array(p.length)
  let index=0,paint
  function vertex(a,col){
    if(index===p.length){
      const grow=array=>{
        const next=new Float32Array(array.length*2)
        next.set(array)
        return next
      }
      p=grow(p)
      c=grow(c)
    }
    if(col!==paint){
      tint.setHex(col)
      paint=col
    }
    p[index]=a[0];p[index+1]=a[1];p[index+2]=a[2]
    c[index]=tint.r;c[index+1]=tint.g;c[index+2]=tint.b
    index+=3
  }
  return {
    vertex,
    vertexCount:()=>index/3,
    tri(col,a,b,d){
      vertex(a,col)
      vertex(b,col)
      vertex(d,col)
    },
    finish(){
      if(index!==p.length){
        p=p.slice(0,index)
        c=c.slice(0,index)
      }
      return deckGeometry(p,c)
    }
  }
}
