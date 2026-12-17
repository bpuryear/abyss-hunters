import {DynamicDrawUsage, Group, Mesh, MeshStandardMaterial} from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from './packed.js'
import asset from './matsu.json' with {type:'json'}

// Bake the GLB once in tools/matsu/pack.mjs. Upload only rotating spans
// in patrol, keeping all nine pivots in a single draw with the fixed hull.
export function matsu(){
  const root=new Group()
  const g=unpack(asset,gunzipSync(decode(asset.data)).buffer)
  const {position,normal}=g.attributes
  position.setUsage(DynamicDrawUsage)
  normal.setUsage(DynamicDrawUsage)
  const material=new MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.08})
  material.defines={ABYSS_MATSU:1}
  root.add(new Mesh(g,material))
  root.userData.matsuRig=asset.rig
  const parts=asset.rig.map(({start,end,pivot,axis,amplitude,cycles})=>{
    const screw=axis==='z'
    // Rotate Z/X about Y or X/Y about Z, from the original pose each time.
    const a=screw?0:2,b=(a+1)%3
    const offset=3*start,count=3*(end-start)
    const p=position.array.slice(offset,offset+count)
    const n=normal.array.slice(offset,offset+count)
    return (phase,stopped)=>{
      const angle=amplitude*(screw?(stopped?0:phase):Math.sin(cycles*phase))
      const c=Math.cos(angle),s=Math.sin(angle)
      // Rounding to signed shorts at export can leave a normal just
      // longer than one. Clamp before the typed array would wrap.
      const snorm=x=>Math.max(-32767,Math.min(32767,Math.round(x)))
      for(let i=0;i<count;i+=3){
        const x=p[i+a]-pivot[a],y=p[i+b]-pivot[b]
        position.array[offset+i+a]=pivot[a]+c*x-s*y
        position.array[offset+i+b]=pivot[b]+s*x+c*y
        // The packed normal is a signed normalized short.
        normal.array[offset+i+a]=snorm(c*n[i+a]-s*n[i+b])
        normal.array[offset+i+b]=snorm(s*n[i+a]+c*n[i+b])
      }
      position.addUpdateRange(offset,count)
      normal.addUpdateRange(offset,count)
    }
  })
  g.setDrawRange(0,g.index.count)
  // A culled mesh may go many ticks without the renderer consuming
  // pending updates. Bound the queue to one current pose in that case.
  let previous=0,wasStopped=false
  root.userData.animateDeck=(time,speed,storm,near,loss)=>{
    g.setDrawRange(0,near?g.index.count:asset.distant*3)
    const phase=near&&!loss?(time%8)*Math.PI/4:0
    const stopped=!speed
    if(phase===previous&&(!phase||wasStopped===stopped))return
    previous=phase
    wasStopped=stopped
    position.clearUpdateRanges()
    normal.clearUpdateRanges()
    for(const update of parts)update(phase,stopped)
    position.needsUpdate=true
    normal.needsUpdate=true
  }
  return root
}
