// Keep the last completed segment until the replacement has two endpoints.
export function measureTool(){
  const empty=Object.freeze([])
  let segment=empty,draft=null
  return {
    start(){draft=empty},
    cancel(){draft=null},
    clear(){segment=empty;draft=null},
    place(point){
      if(!draft||!Number.isFinite(point?.x)||!Number.isFinite(point.y))return false
      const {x,y}=point
      if(draft.length&&draft[0].x===x&&draft[0].y===y)return false
      draft=Object.freeze([...draft,Object.freeze({x,y})])
      if(draft.length===2){
        segment=draft
        draft=null
      }
      return true
    },
    get active(){return draft!==null},
    get points(){return draft??segment},
    get label(){
      if(draft)return draft.length?'Choose end':'Choose start'
      if(!segment.length)return ''
      const [a,b]=segment
      const metres=Math.hypot(b.x-a.x,b.y-a.y)
      return metres<1000?Math.round(metres)+' m':(metres/1000).toFixed(2)+' km'
    }
  }
}
