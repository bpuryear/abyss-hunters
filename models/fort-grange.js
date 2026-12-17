import {BufferAttribute,Group,Mesh,MeshStandardMaterial} from 'three'
import {fortHull} from './fort-hull.js'
import {fortBow} from './fort-bow.js'
import {fortRigs} from './fort-rigs.js'
import {fortBridge} from './fort-bridge.js'
import {fortAviation} from './fort-aviation.js'

// One material and one draw at either distance. The low detail index
// is the prefix of the full index. The animated vertices stay contiguous.
export function fortGrange(tools){
  const {vertexCount,finish}=tools
  const ranges=[],rig=[]
  function closeOnly(draw){
    const start=vertexCount()
    draw()
    ranges.push([start,vertexCount()])
  }
  function moving(name,pivot,axis,angle,draw){
    const start=vertexCount()
    draw()
    rig.push({name,pivot,axis,angle,start,end:vertexCount()})
  }
  function rotor(name,pivot,turns,draw){
    moving(name,pivot,'y',t=>turns*t*Math.PI/4,draw)
  }
  const kit={...tools,closeOnly,rotor,moving}
  const {smooth,width,deck}=fortHull(kit)
  fortBow({...kit,width,deck})
  fortBridge(kit)
  fortRigs(kit)
  fortAviation(kit)
  const geometry=finish()
  smooth(geometry.attributes)
  const full=vertexCount()
  const indices=full>65535?new Uint32Array(full):new Uint16Array(full)
  let far=0,last=0
  for(const [start,end] of ranges){
    if(start<last)throw Error('Overlapping Fort Grange detail runs')
    for(let j=last;j<start;j++)indices[far++]=j
    last=end
  }
  for(let j=last;j<full;j++)indices[far++]=j
  let next=far
  for(const [start,end] of ranges)for(let j=start;j<end;j++)indices[next++]=j
  geometry.setIndex(new BufferAttribute(indices,1))
  geometry.setDrawRange(0,full)
  const root=new Group()
  const material=new MeshStandardMaterial({vertexColors:true,roughness:.74})
  material.defines={ABYSS_FORT:1}
  root.add(new Mesh(geometry,material))
  root.userData.fortRig=rig
  const pose=bind(geometry,rig)
  let previous,stopped
  root.userData.animateDeck=(time,speed,storm,near,loss)=>{
    geometry.setDrawRange(0,near?full:far)
    const frame=near&&!loss?time%8:0
    if(previous===frame&&stopped===(speed===0))return
    stopped=speed===0
    previous=frame
    pose(frame,stopped)
  }
  return root
}

function bind(geometry,rig){
  const {position,normal}=geometry.attributes
  const parts=rig.map(({start,end,axis,pivot,angle})=>{
    const a=axis==='x'?1:axis==='y'?2:0,b=(a+1)%3
    const offset=start*3,count=(end-start)*3
    function channel(attr,x,y){
      const data=attr.array,rest=data.slice(offset,offset+count)
      return (c,s)=>{
        for(let i=0;i<count;i+=3){
          const u=rest[i+a]-x,v=rest[i+b]-y
          data[offset+i+a]=x+c*u-s*v
          data[offset+i+b]=y+s*u+c*v
        }
        attr.addUpdateRange(offset,count)
      }
    }
    const point=channel(position,pivot[a],pivot[b]),direction=channel(normal,0,0)
    return (t,stopped)=>{
      const r=angle(stopped&&axis==='z'?0:t),c=Math.cos(r),s=Math.sin(r)
      point(c,s)
      direction(c,s)
    }
  })
  return (t,stopped)=>{
    position.clearUpdateRanges()
    normal.clearUpdateRanges()
    for(const update of parts)update(t,stopped)
    position.needsUpdate=normal.needsUpdate=true
  }
}
