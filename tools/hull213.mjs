// node tools/hull213.mjs. In-memory module routes, no dev server or production build.
// WEAR=1 OUT=/tmp/plates node tools/hull213.mjs. Add BASE=6e6fa74 to swap only the finish module.
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const wear=process.env.WEAR==='1',base=process.env.BASE
const levels=wear?[0,.09,.28,.55,1]:[0,.09,.99]
const out=process.env.OUT||(wear?'/tmp/keel-plates-'+(base?'base':'new'):'docs/evidence/core213/models')
await mkdir(out,{recursive:true})
const origin='http://localhost'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
const report={browser:browser.version(),errors:[],sources:{},views:[],
  scope:'Isolated player meshes and live material hooks. Matched 46° perspective with a centred crop, fixed underwater lights and fog at 38 m depth. Solid fog colour background. No seabed, motion, UI or particle effects.',
  rows:wear?['Clean','0.09','0.28','0.55','1']:['Clean','Scrape 0.09','Severe 0.99'],time:3,bay:wear?'See each view':0,
  lighting:wear?'Clear oceanLight at fixed eye and subject depth, bluewater fog':'Historical 213',
  groundingBase:base??'workspace',
  metric:'Changed pixels compare lossless RGBA before encoding, maximum absolute RGB channel difference from clean >= 3. luma10 counts absolute Rec. 709 weighted RGB deltas >= 10 on the 0–255 display scale.'}
try{
  const p=await browser.newPage()
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  // Reuse the real local light / noise hooks without creating an unrelated ocean scene.
  const ocean=await readFile('ocean.js','utf8')
  const section=(a,b)=>{
    const i=ocean.indexOf(a),j=ocean.indexOf(b,i)
    assert.ok(i>=0&&j>i,a)
    return ocean.slice(i,j)
  }
  const light="import * as T from 'three'\n"+section('const uniforms=Object.fromEntries','function environment(')+
    'export '+section('function filteredLight(', 'let boat=baseBoat')+'\nuniforms.t.value=3'
  const modules=new Map([['/light.js',light]])
  if(base){
    assert.match(base,/^[a-f0-9]{7,40}$/i)
    modules.set('/grounding-hull.js',execFileSync('git',['show',base+':grounding-hull.js'],{encoding:'utf8'}))
  }
  await p.route('**/*',async r=>{
    const {pathname,origin:host}=new URL(r.request().url())
    if(host!==origin)return r.abort()
    if(pathname==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script>'})
    if(!/^\/(node_modules\/three\/build\/|models\/)?[a-z0-9.-]+\.js$/.test(pathname))return r.abort()
    const body=modules.get(pathname)??await readFile('.'+pathname,'utf8')
    report.sources[pathname]=createHash('sha256').update(body).digest('hex')
    return r.fulfill({contentType:'text/javascript',body})
  })
  await p.goto(origin)
  await p.evaluate(async({wear,levels})=>{
    const T=await import('three')
    const {historical}=await import('/historical.js')
    const {vesselFor,regions}=await import('/regions.js')
    const {filteredLight}=await import('/light.js')
    const {weatherHull}=await import('/weathering.js')
    const {installGrounding}=await import('/grounding-hull.js')
    const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    const depth=38,sink=.23+.77*Math.exp(-depth*.006)
    const twilight=1-T.MathUtils.smoothstep(sink,.40,.98)
    // Keep 213's archived exposure. For wear plates fix both optical depths
    // at 38 m so orbit and framing cannot change the incident light or haze.
    const light=wear?(await import('/ocean-light.js')).oceanLight(depth,depth,0):{
      direct:sink,diffuse:sink,filtered:twilight,haze:.0024,
      red:sink,green:sink*(1-.32*twilight),blue:sink*(1+.23*twilight)
    }
    const scene=new T.Scene()
    const sun=new T.DirectionalLight(0x8ce8ff,4*light.direct),rim=new T.DirectionalLight(0x9ee8ff,1.25*light.diffuse)
    sun.position.set(-6.4,12,4.8)
    rim.position.set(5,3,7)
    const ambient=new T.HemisphereLight(0xbcfaff,0x123248,2.5*light.diffuse)
    if(wear){
      sun.color.r*=1-.7*light.filtered
      ambient.color.r*=1-.65*light.filtered
    }
    ambient.groundColor.b+=light.filtered*.08
    ambient.color.g*=1-.22*light.filtered
    scene.add(sun,rim,ambient)
    scene.fog=new T.FogExp2(0x0b5869,light.haze)
    scene.fog.color.r*=light.red
    scene.fog.color.g*=light.green
    scene.fog.color.b*=light.blue
    scene.background=scene.fog.color
    window.capture=(region,view,target)=>{
      const unit=vesselFor({region},'Sable'),year=regions[region].year
      const bay=wear&&year===1943?2:0
      const fixed=historical(unit,year,true,false)
      const previousTriangles=fixed.children[0].geometry.attributes.position.count/3
      fixed.children[0].geometry.dispose()
      fixed.children[0].material.dispose()
      const model=historical(unit,year,true,true)
      if(model.userData.sailBase)for(const {material} of model.children)
        material.defines={...material.defines,ABYSS_SABLE_FINISH:1}
      filteredLight(model,{value:depth})
      weatherHull(model)
      const update=installGrounding(model,unit)
      scene.add(model)
      const camera=new T.PerspectiveCamera(46,16/9,.25,6000)
      const angle=view==='beam'?new T.Vector3(-1,-.32,0):new T.Vector3(-1,-.51,-.86)
      const points=model.children[0].geometry.getAttribute('position')
      const v=new T.Vector3()
      function project(distance){
        camera.position.copy(angle).setLength(distance)
        camera.lookAt(0,0,0)
        camera.updateMatrixWorld()
        const box=new T.Box2()
        for(let i=0;i<points.count;i++){
          v.fromBufferAttribute(points,i).project(camera)
          box.expandByPoint(new T.Vector2((1+v.x)*640,(1-v.y)*360))
        }
        return box
      }
      let near=unit.length*.6,far=unit.length*5
      for(let k=0;k<14;k++){
        const mid=(near+far)/2,b=project(mid)
        if(b.max.x-b.min.x>target)near=mid
        else far=mid
      }
      const box=project(far),center=box.getCenter(new T.Vector2()),size=box.getSize(new T.Vector2())
      const width=target+60,height=Math.ceil(size.y)+36
      camera.setViewOffset(1280,720,center.x-width/2,center.y-height/2,width,height)
      renderer.setSize(width,height)
      const plate=document.createElement('canvas')
      plate.width=width
      plate.height=height*levels.length
      const ctx=plate.getContext('2d',{willReadFrequently:true})
      const rows=[]
      let clean
      for(const severity of levels){
        update(severity?[{bay,time:1,severity}]:[],3)
        renderer.render(scene,camera)
        const y=height*rows.length
        ctx.drawImage(renderer.domElement,0,y)
        const pixels=ctx.getImageData(0,y,width,height).data
        clean??=pixels
        let changed=0,peak=0,total=0,luma10=0
        for(let i=0;i<pixels.length;i+=4){
          const d=Math.max(Math.abs(clean[i]-pixels[i]),Math.abs(clean[i+1]-pixels[i+1]),Math.abs(clean[i+2]-pixels[i+2]))
          const dy=.2126*(pixels[i]-clean[i])+.7152*(pixels[i+1]-clean[i+1])+.0722*(pixels[i+2]-clean[i+2])
          if(Math.abs(dy)>=10)luma10++
          if(d>=3)changed++
          peak=Math.max(peak,d)
          total+=d
        }
        rows.push({severity,changed,luma10,peak,total,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})
      }
      scene.remove(model)
      model.traverse(obj=>{if(obj.isMesh){obj.geometry.dispose();obj.material.dispose()}})
      return {name:unit.name,year,region,bay,view,target,previousTriangles,projectedWidth:size.x,width,height,
        camera:camera.position.toArray(),rows,encoded:plate.toDataURL(wear?'image/png':'image/jpeg',.94).split(',')[1]}
    }
  },{wear,levels})
  for(const region of [2,0,1,3])for(const target of wear||region===2?[700,330]:[700])for(const view of ['beam','quarter']){
    const {encoded,...data}=await p.evaluate(args=>window.capture(...args),[region,view,target])
    data.file=data.year+'-'+view+'-'+target+(wear?'.png':'.jpg')
    const image=Buffer.from(encoded,'base64')
    data.bytes=image.length
    await writeFile(out+'/'+data.file,image)
    report.views.push(data)
    console.log(data.file,data.rows.map(r=>r.changed),data.bytes)
  }
  assert.deepEqual(report.errors,[])
  for(const v of report.views){
    assert.ok(Math.abs(v.projectedWidth-v.target)<1)
    assert.deepEqual(v.rows.map(r=>r.severity),levels)
    for(let i=1;i<v.rows.length;i++){
      assert.ok(v.rows[i].changed>v.rows[i-1].changed,v.file)
      if(wear)assert.ok(v.rows[i].luma10>v.rows[i-1].luma10,v.file)
    }
  }
  assert.ok(report.views.reduce((sum,v)=>sum+v.bytes,0)<(wear?6e6:2e6))
  report.passed=true
}finally{
  await browser.close()
  report.sources=Object.fromEntries(Object.entries(report.sources).sort())
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
}
