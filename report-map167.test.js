import {test} from 'node:test'
import assert from 'node:assert/strict'
import {drawReportMap} from './report-map166.js'

const reports166=[
  {time:240,id:'K',name:'Kelda',station:'Radar',x:38000,y:0},
  {time:80,id:'T',name:'Tern',station:'Sonar',x:-8000,y:5000},
  {time:20,id:'K',name:'Kelda',station:'Sonar',x:12000,y:1000}
]
const state={x:1000,y:0,time:250,battle:{reports166},
  get contacts(){throw Error('Live contacts unavailable')}}
function render(time,station=null){
  const labels=new Map()
  const c={
    save(){},restore(){},stroke(){},fill(){},beginPath(){},closePath(){},
    strokeRect(){},fillRect(){},moveTo(){},lineTo(){},arc(){},
    createRadialGradient(){return {addColorStop(){}}},
    measureText(text){return {width:7*text.length}},
    fillText(text,x,y){labels.set(text,{color:this.fillStyle,x,y})}
  }
  const canvas={width:560,height:354,getContext:()=>c}
  const points=drawReportMap(canvas,state,station,'K',time)
  return {labels,points}
}

test('Report cursor filters before grouping and preserves identical scale across stations and times',()=>{
  assert.deepEqual(render(19).points,[])
  const first=render(20)
  assert.ok(first.labels.has('SABLE NOW'))
  assert.deepEqual(first.points.map(p=>p.id),['K'])
  assert.deepEqual(render(239).points[0],first.points[0])
  assert.deepEqual(render(250,'Sonar').points[0],first.points[0])
  assert.deepEqual(render(239,'Radar').points,[])
  const latest=render()
  assert.ok(latest.labels.has('SABLE'))
  assert.notDeepEqual(latest.points[0],first.points[0])
  assert.deepEqual(latest.points[1],render(80).points[1])
  assert.equal(state.battle.reports166.length,3)
})

test('Selected reports expire at the cursor and keep a grey label',()=>{
  assert.equal(render(199).labels.get('KELDA').color,'#ffd28b')
  assert.equal(render(200).labels.get('KELDA · EXPIRED').color,'#aebfc0')
  assert.equal(render(240).labels.get('KELDA').color,'#ffd28b')
})
