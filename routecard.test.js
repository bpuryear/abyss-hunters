import test from 'node:test'
import assert from 'node:assert/strict'
import {routeCard} from './routecard.js'

const route = [{x:0,y:0,name:'Sable'},{x:4000,y:3000,name:'Survey'},{x:9000,y:-1000,name:'Depot'}]
const path = svg => svg.match(/polyline points="([^"]+)"/)[1].split(' ').map(p=>p.split(',').map(Number))
test('north up with equal scales and correct reflected routes',()=>{
  const points=path(routeCard(route))
  const reflected=path(routeCard(route.map(s=>({...s,x:-s.x}))))
  assert.deepEqual(points.map(([x,y])=>[380-x,y]),reflected)
  const [[a,b],[x,y]]=points
  assert.ok(Math.abs((x-a)/(b-y)-4/3)<.03)
})
test('five visits including duplicate positions retain nonoverlapping chart flags',()=>{
  for(let k=0;k<=50;k++){
    const svg=routeCard(Array.from({length:5},(_,i)=>({...route[0],x:i===4?k:0,y:k?i:0})))
    const flags=[...svg.matchAll(/translate\((\d+),(\d+)\)"><circle r="9"/g)].map(m=>m.slice(1).map(Number))
    assert.equal(flags.length,5)
    for(const [i,[x,y]] of flags.entries()){
      assert.ok(x>=76 && x<=304 && y>=15 && y<=140)
      assert.ok(flags.slice(0,i).every(([a,b])=>Math.hypot(x-a,y-b)>=23))
    }
  }
})
test('route text stays inert and invalid coordinates produce no plot',()=>{
  const svg=routeCard([...route,{x:0,y:0,name:'</title><img>&'}])
  assert.ok(svg.includes('&lt;/title&gt;&lt;img&gt;&amp;'))
  assert.ok(!svg.includes('<img>'))
  assert.equal(routeCard([...route,{x:NaN,y:1}]),'')
})
