const ppm=2.4
const round=n=>+n.toFixed(7)
// Orthographic silhouettes, shared model origin. Pixel centres sampled without antialiasing.
function project(points,index,axis,mask){
 const count=index?.count??points.length
 const point=i=>points[index?index.getX(i):i]
 for(let i=0;i<count;i+=3){
  const a=point(i),b=point(i+1),c=point(i+2)
  const x=a.z*ppm,y=a[axis]*ppm,u=b.z*ppm,v=b[axis]*ppm,s=c.z*ppm,t=c[axis]*ppm
  const det=(u-x)*(t-y)-(v-y)*(s-x)
  if(Math.abs(det)<1e-10) continue
  for(let j=Math.floor(Math.min(y,v,t))+.5;j<=Math.max(y,v,t);j++)
   for(let k=Math.floor(Math.min(x,u,s))+.5;k<=Math.max(x,u,s);k++){
    const p=((k-x)*(t-y)-(j-y)*(s-x))/det,q=((j-y)*(u-x)-(k-x)*(v-y))/det
    if(p>=-1e-9&&q>=-1e-9&&p+q<=1+1e-9) mask.add(k+','+j)
   }
 }
}
function compare(a,b){
 let intersection=0
 for(const pixel of a) if(b.has(pixel)) intersection++
 return {basePixels:a.size,lodPixels:b.size,differingPixels:a.size+b.size-2*intersection,
         intersectionOverUnion:round(intersection/(a.size+b.size-intersection))}
}

export {ppm,round,project,compare}
