import {Group,Mesh,MeshStandardMaterial} from 'three'
import {keldaHull} from './kelda-hull.js'
import {keldaBow} from './kelda-bow.js'
import {keldaTransfer} from './kelda-transfer.js'
import {keldaHouse} from './kelda-house.js'

// A single paint and damage pass. Both ranges reference the same vertices.
// Only the suspended hoses and scanner need dynamic uploads.
export function kelda(tools){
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
  function hose(name,pivot,draw){
    // Small fore-and-aft pendulum displacement about the two hangers.
    // Two harmonics share the export's eight-second period.
    const phase=pivot[2]*.24
    moving(name,pivot,'x',t=>.032*Math.sin(t*Math.PI/2+phase)+
      .012*Math.sin(t*Math.PI/4-phase),draw)
  }
  // Three display revolutions in eight seconds while under way.
  const screw=(pivot,draw)=>moving('Screw',pivot,'z',t=>3*t*Math.PI/4,draw)
  const kit={...tools,closeOnly,rotor,hose,screw}
  const round=keldaHull(kit)
  keldaBow(kit)
  keldaTransfer(kit)
  keldaHouse(kit)
  const geometry=finish()
  round(geometry.attributes)
  const full=vertexCount()
  let last=0
  const index=[]
  for(let j=0;j<full;j++)index.push(j)
  for(const [start,end] of ranges){
    if(start<last)throw Error('Overlapping Kelda detail runs')
    for(let j=last;j<start;j++)index.push(j)
    last=end
  }
  for(let j=last;j<full;j++)index.push(j)
  const far=index.length-full
  geometry.setIndex(index)
  geometry.setDrawRange(0,full)
  const root=new Group()
  const material=new MeshStandardMaterial({vertexColors:true,roughness:.74})
  material.defines={ABYSS_KELDA:1}
  root.add(new Mesh(geometry,material))
  root.userData.keldaRig=rig
  const pose=bind(geometry,rig)
  let previous,stopped
  root.userData.animateDeck=(time,speed,storm,near,loss)=>{
    geometry.setDrawRange(near?0:full,near?full:far)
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
