// #73 · Inspect the camera submitted by the renderer without adding a debug API to the game.
const load=require('module').createRequire(process.cwd()+'/package.json')
const {build}=load('esbuild'),{chromium}=load('playwright-core')
const fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
const ocean=fs.readFileSync('ocean.js','utf8').replace('renderer.render(scene,camera)',`renderer.render(scene,camera)
const glass=boat.getObjectByName('MastLens')
window.pose={projection:camera.projectionMatrix.elements.slice(),matrix:camera.matrixWorld.elements.slice(),lens:glass.getWorldPosition(new T.Vector3()).toArray(),local:glass.position.y,eye:camera.position.toArray(),wash:render.scopeWash,surface,zoom:camera.zoom,axis:camera.getWorldDirection(new T.Vector3()).applyQuaternion(glass.getWorldQuaternion(new T.Quaternion()).invert()).toArray(),error:canvas.getContext('webgl2').getError()}`)
const probe=`
import {createOcean} from './ocean.js'
import {startCareerPatrol} from './captain-patrol.js'

const s=startCareerPatrol("raider")
const canvas=document.querySelector('canvas'), render=createOcean(canvas)
window.shoot=(scope,travel,depth,pin=false)=>{
if(!render.hasScope(s)||render.hasScope({}))throw Error('wrong capability')
render.scope=scope
s.depth=depth;s.storm=1;s.battle.mast={travel};render.followBoat=true
if(pin)render.togglePin()
render(s,window.tick??3,true,null,scope?0:220,3,false,true)
return window.pose
}
window.pickFixture=()=>{
  const patrol=startCareerPatrol('raider')
  Object.assign(patrol.battle.convoy.members[0],{x:0,y:500,heading:90})
  patrol.heading=350
  patrol.battle.mast={travel:4,raising:true}
  function check(yaw,depth,points){
    render.scope={yaw,zoom:2,stabilize:true}
    patrol.depth=depth
    render(patrol,40,false,null,0,40,true,true)
    return points.map(([x,y])=>render.scopePick(x/720-1,1-y/450)?render.scopeBearing:null)
  }
  return [
    check(10,14,[[690,436],[720,436],[765,436],[720,480],[720,320]]),
    check(190,14,[[720,436]]),
    check(10,24,[[720,436]])
  ]
}`
const bundle=await build({stdin:{contents:probe,resolveDir:process.cwd()},write:false,bundle:true,plugins:[{name:'probe',setup(b){b.onLoad({filter:/\/ocean\.js$/},()=>({contents:ocean}))}}]})
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await page.setContent('<style>*{margin:0} canvas{width:100vw;height:100vh}</style><canvas></canvas>')
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 const shoot=async(...args)=>{const f=await page.evaluate(a=>window.shoot(...a),args);console.log(args,f.local,f.zoom,f.axis,f.eye,f.wash,f.surface);assert.equal(f.error,0);return f}
 const rest=await shoot(null,0,4)
 const half=await shoot(null,2,4)
 const pre=await shoot(null,4,4,true)
 assert.ok(rest.local<half.local&&half.local<pre.local)
 for(const yaw of [0,90,180,270]){
 const scope=await shoot({yaw,zoom:6},4,4)
 assert.deepEqual(scope.eye,scope.lens)
 assert.equal(scope.wash,false)
 assert.ok(Math.abs(scope.axis[0]-Math.sin(yaw*Math.PI/180))<1e-6&&Math.abs(scope.axis[2]+Math.cos(yaw*Math.PI/180))<1e-6)
 assert.equal(scope.zoom,6)
 }
 const wet=await shoot({yaw:45,zoom:1},4,20)
 assert.equal(wet.wash,true)
 await page.mouse.move(200,200);await page.mouse.down();await page.mouse.move(250,250);await page.mouse.up();await page.mouse.wheel(0,100)
 const post=await shoot(null,4,4)
 assert.deepEqual(post.matrix,pre.matrix);assert.deepEqual(post.projection,pre.projection)
 assert.equal(post.wash,false)
 for (const [time,wash] of [[116,false],[117,true],[118,false]]){
   await page.evaluate(t=>window.tick=t,time)
   const view=await shoot({yaw:90,zoom:1},4,14)
   assert.equal(view.wash,wash)
 }
 assert.deepEqual(await page.evaluate(()=>window.pickFixture()),[[359,0,1,null,null],[null],[null]])
 console.log('ok')
}finally{await browser.close()}
})()
