function savedPoint(point){
  if(!point||Object.getPrototypeOf(point)!==Object.prototype||Reflect.ownKeys(point).length!==2)return
  const x=Object.getOwnPropertyDescriptor(point,'x')?.value
  const y=Object.getOwnPropertyDescriptor(point,'y')?.value
  if(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<=1e8&&Math.abs(y)<=1e8)
    return Object.freeze({x,y})
}

// Keep the last completed segment until the replacement has two endpoints.
export function measureTool(){
  const empty=Object.freeze([])
  let segment=empty,draft=null
  return {
    start(){draft=empty},
    cancel(){draft=null},
    clear(){segment=empty;draft=null},
    restore(points){
      segment=empty
      draft=null
      if(!Array.isArray(points)||points.length!==2)return
      const a=savedPoint(points[0]),b=savedPoint(points[1])
      if(a&&b&&(a.x!==b.x||a.y!==b.y))segment=Object.freeze([a,b])
    },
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
    get completed(){return segment},
    get metres(){
      if(draft||!segment.length)return 0
      const [a,b]=segment
      return Math.hypot(b.x-a.x,b.y-a.y)
    },
    get label(){
      if(draft)return draft.length?'Choose end':'Choose start'
      if(!segment.length)return ''
      return distanceLabel(this.metres)
    }
  }
}

export function distanceLabel(metres){
  return Math.round(metres)<1000?Math.round(metres)+' m':(metres/1000).toFixed(2)+' km'
}

// This is a scale reference for any segment, independent of its orientation.
// Use the same metres per second per knot as the simulation, before rounding.
export function travelTime(metres,knots){
  if(!(metres>0))return ''
  if(!(knots>0))return 'Stopped'
  if(knots<.05)return '<0.1 kn\nover ground'
  const seconds=Math.ceil(metres/(knots*.514444))
  const mins=Math.floor(seconds/60)
  const duration=mins>=60?Math.floor(mins/60)+'h '+mins%60+'m':mins+'m '+seconds%60+'s'
  return '≈ '+duration+'\n'+knots.toFixed(1)+' kn over ground'
}
