import assert from 'node:assert/strict'
import {gzipSync,gunzipSync} from 'node:zlib'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {unpack} from '../models/packed.js'

// One orthographic elevation map in hull metres. Static geometry alone casts
// cover, so a trained barrel cannot leave its parked silhouette on deck.
// At four texels per metre this fits a 32 × 256 m footprint with 12.5 cm
// height steps. Only the three CGNs opt in. No per-frame upload or extra pass.
const width=128,height=1024
function elevations(geometry,batteries){
  const top=new Uint8Array(width*height)
  const {position}=geometry.attributes,p=position.array
  const index=geometry.index.array
  const moving=new Uint8Array(position.count)
  for(const {range:[first,,end]} of batteries)moving.fill(1,first,end)
  // LOD packing orders faces by visibility, not by the rig vertex ranges.
  for(let i=0;i<index.length;i+=3){
    const a=index[i],b=index[i+1],c=index[i+2]
    if(moving[a]||moving[b]||moving[c])continue
    const ha=p[a*3+1],hb=p[b*3+1],hc=p[c*3+1]
    if(Math.max(ha,hb,hc)<=0)continue
    const x0=p[a*3]*4+width/2-.5,y0=p[a*3+2]*4+height/2-.5
    const x1=p[b*3]*4+width/2-.5,y1=p[b*3+2]*4+height/2-.5
    const x2=p[c*3]*4+width/2-.5,y2=p[c*3+2]*4+height/2-.5
    const ux=x1-x0,uy=y1-y0,vx=x2-x0,vy=y2-y0
    const det=ux*vy-uy*vx
    if(Math.abs(det)<1e-6)continue
    const left=Math.max(0,Math.ceil(Math.min(x0,x1,x2)))
    const right=Math.min(width-1,Math.max(x0,x1,x2))
    const front=Math.max(0,Math.ceil(Math.min(y0,y1,y2)))
    const back=Math.min(height-1,Math.max(y0,y1,y2))
    for(let y=front;y<=back;y++)for(let x=left;x<=right;x++){
      const s=((x-x0)*vy-(y-y0)*vx)/det
      const t=((y-y0)*ux-(x-x0)*uy)/det
      if(s<0||t<0||s+t>1)continue
      const h=Math.round(8*(ha+s*(hb-ha)+t*(hc-ha)))
      const k=y*width+x
      if(h>top[k])top[k]=Math.min(255,h)
    }
  }
  return top
}

// Each direction contributes its steepest nearby horizon, independent of
// lighting and heading. Ignore painted lines, grates and small deck slopes.
// Sample in integer texel offsets to make a rebuild independent of libm.
const rays=[]
for(const [u,v] of [[1,0],[1,1],[2,1],[1,2],[3,1],[1,3]]){
  for(const [dx,dy] of [[u,v],[-v,u],[-u,-v],[v,-u]]){
    const ray=[]
    for(let i=1;i*i*(dx*dx+dy*dy)<=10*10;i++){
      const metres=i*Math.sqrt(dx*dx+dy*dy)/4
      ray.push([i*(dx+width*dy),8*metres,1-metres/2.75])
    }
    rays.push(ray)
  }
}

export function deckCover(geometry,batteries){
  const top=elevations(geometry,batteries)
  const data=new Uint8Array(2*top.length)
  for(let i=0;i<top.length;i++){
    const y=top[i]
    if(!y)continue
    data[2*i]=y
    let sum=0
    for(const ray of rays){
      let blocked=0
      for(const [offset,distance,falloff] of ray){
        const rise=top[i+offset]-y-1
        if(rise>0)blocked=Math.max(blocked,falloff*rise/(rise+.45*distance))
      }
      sum+=blocked
    }
    // Five bits of obstruction keep the compressed map small.
    data[2*i+1]=8*Math.round(31*Math.min(1,sum*3/rays.length))
  }
  return data
}

export const covered=['longbeach','california','virginia']
export function bakeCovers(entries){
  const maps={}
  for(const id of covered){
    const asset=entries[id]
    const g=unpack(asset,gunzipSync(Buffer.from(asset.data,'base64')).buffer)
    g.computeBoundingBox()
    // Allow a three-metre margin so ray offsets never wrap a row.
    const {min,max}=g.boundingBox
    assert(min.x>=-13&&max.x<=13&&min.z>=-125&&max.z<=125,id+' exceeds contact map')
    maps[id]=gzipSync(deckCover(g,asset.batteries),{level:9}).toString('base64')
  }
  writeFileSync('models/deck-cover.json',JSON.stringify(maps,null,1)+'\n')
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  bakeCovers(JSON.parse(readFileSync('models/naval.json')))
