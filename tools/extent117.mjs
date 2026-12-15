// Project actual recorded civilian centres at mean sea level. Excludes
// wave bob, text, and other HUD controls, covered separately in Chromium.
import {PerspectiveCamera,Vector3} from 'three'
import {startEncounter} from '../planner.js'
import {step} from '../sim.js'
import {fixedFormation,formationFrame,formationPitch,seaRuler} from '../formation.js'

const overlap=(a,b)=>Math.abs(a.x-b.x)*2<a.w+b.w&&Math.abs(a.y-b.y)*2<a.h+b.h
const summary={sample:'Open ocean 1–96, 60 s intervals through 600 s or game end, no input. Fresh tracking and fixed framing at each sample. Mean sea hull centres.',views:[]}
for(const [w,h,left,right] of [[1024,390,300,290],[1280,510,344,290],[1920,860,400,290]]){
  const runs=[formationFrame,fixedFormation].map(fn=>({width:w,height:h,left,right,mode:fn.name,samples:0,oldOverlap:0,newOverlap:0,rulerOverlap:0,distances:{}}))
  summary.views.push(...runs)
  const camera=new PerspectiveCamera(46,w/h,.25,40000)
  camera.setViewOffset(w,h,Math.round((right-left)/2),0,w,h)
  for(let seed=1;seed<=96;seed++){
    const s=startEncounter(seed,false,0,true,'ocean112')
    const ships=s.battle.convoy.members
    for(let time=0;time<=600&&!s.result;time+=60){
      while(s.time<time&&!s.result)step(s)
      if(s.result)break
      for(const [i,fn] of [formationFrame,fixedFormation].entries()){
        const row=runs[i],group=fn(ships,w-left-right,h)
        camera.position.setFromSphericalCoords(group.radius,Math.PI/2-formationPitch,Math.PI/2)
        camera.lookAt(0,0,0)
        camera.updateMatrixWorld()
        const bar=seaRuler(camera,0,w,h,left,right)
        row.distances[bar.metres]=(row.distances[bar.metres]??0)+1
        const box={x:bar.x,y:bar.y-8,w:Math.max(84,bar.pixels+16),h:30}
        row.samples++
        for(const old of [true,false]){
          const tags=ships.map(v=>{
            const p=new Vector3(v.x-group.x,0,group.y-v.y).project(camera)
            const x=Math.max(left+44,Math.min(w-right-44,Math.round((1+p.x)*w/2)))
            const y=(1-p.y)*h/2,high=old?40:55
            return {x,y:Math.round(y)+(y+(old?70:86)>h?-1:1)*(24+high/2),w:old?76:80,h:high}
          })
          if(tags.some((t,j)=>tags.slice(j+1).some(b=>overlap(t,b))))row[old?'oldOverlap':'newOverlap']++
          if(!old&&tags.some(t=>overlap(box,t)))row.rulerOverlap++
        }
      }
    }
  }
}
console.log(JSON.stringify(summary,null,2))
