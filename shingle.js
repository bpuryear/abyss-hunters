import * as T from 'three'

// A periodic fracture field. Red measures proximity to a joint via the gap
// between the nearest two seeds. Green varies the shade of each stone.
export function shingle(){
  const size=128,count=8,texels=new Uint8Array(size*size*2)
  let seed=842
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const sites=Array.from({length:count*count},()=>[.1+.8*random(),.1+.8*random(),random()])
  for(let j=0,p=0;j<size;j++)for(let i=0;i<size;i++){
    const x=(i+.5)*count/size,y=(j+.5)*count/size
    const col=Math.floor(x),row=Math.floor(y)
    let first=Infinity,second=Infinity,tint=0
    for(let v=row-2;v<=row+2;v++)for(let u=col-2;u<=col+2;u++){
      const site=sites[((v+count)%count)*count+(u+count)%count]
      const d=(x-u-site[0])**2+(y-v-site[1])**2
      if(d<first){
        second=first
        first=d
        tint=site[2]
      }else if(d<second)second=d
    }
    texels[p++]=Math.min(255,Math.round(490*(Math.sqrt(second)-Math.sqrt(first))))
    texels[p++]=Math.round(255*tint)
  }
  const tile=new T.DataTexture(texels,size,size,T.RGFormat)
  tile.generateMipmaps=true
  tile.magFilter=T.LinearFilter
  tile.minFilter=T.LinearMipmapLinearFilter
  tile.wrapS=tile.wrapT=T.RepeatWrapping
  tile.needsUpdate=true
  return tile
}
