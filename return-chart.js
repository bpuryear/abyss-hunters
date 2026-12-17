import {terrain} from './terrain.js'
import {regionalBed} from './regional-bed.js'

// Static chart paper. Use the completed patrol's geography and exit only.
// No live scene, contact positions or reconstruction of a track.
export function drawReturnChart(canvas,{chart,exit}){
  const {width:w,height:h}=canvas,ctx=canvas.getContext('2d')
  const {region,index,x,y}=chart
  const scale=.036,cx=w*.72,cy=h*.44
  const bed=regionalBed({battle:{relief164:region,index}})
  terrain()(ctx,[],{x:x-(cx-w/2)/scale,y:y+(cy-h/2)/scale},w,h,scale,1,true,bed)
  ctx.strokeStyle='#a4caca27'
  ctx.beginPath()
  for(let i=0;i<w;i+=72){ctx.moveTo(i,0);ctx.lineTo(i,h)}
  for(let j=0;j<h;j+=72){ctx.moveTo(0,j);ctx.lineTo(w,j)}
  ctx.stroke()
  if(!exit)return
  ctx.translate(cx,cy)
  ctx.strokeStyle=ctx.fillStyle='#eac581'
  ctx.lineWidth=2
  ctx.beginPath()
  ctx.arc(0,0,11,0,2*Math.PI)
  for(let i=0;i<4;i++){
    ctx.rotate(Math.PI/2)
    ctx.moveTo(6,0)
    ctx.lineTo(19,0)
  }
  ctx.stroke()
  ctx.textAlign='center'
  ctx.font='600 18px monospace'
  ctx.fillText('RETURN · '+exit.toUpperCase(),0,-30)
}
