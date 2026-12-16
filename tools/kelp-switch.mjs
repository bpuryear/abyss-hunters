// OUT=results/kelp-switch/before node tools/kelp-switch.mjs --before
// OUT=results/kelp-switch/after node tools/kelp-switch.mjs
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {relative} from 'node:path'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

const before=process.argv.includes('--before'),base=process.env.BASE||'c990b5e80c0613b20e860161edc55d7166c1707d'
const out=process.env.OUT||'results/kelp-switch/'+(before?'before':'after')
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const pinned=path=>execFileSync('git',['show',base+':'+path],{encoding:'utf8',maxBuffer:32*1024*1024})
const ocean=before?pinned('ocean.js'):await readFile('ocean.js','utf8')
function section(a,b){
  const i=ocean.indexOf(a),j=ocean.indexOf(b,i)
  assert.ok(i>=0&&j>i)
  return ocean.slice(i,j)
}
const contents=`
import * as T from 'three'
import {skyShader} from './atmosphere.js'
import {kelpSites} from './kelp.js'
import {kelpBed} from './models/kelp-bed.js'
${section('const common =','const surface =')}
${section('const uniforms=Object.fromEntries','function environment(')}
window.api={T,kelpSites,kelpBed,common,uniforms}`
const {outputFiles:[bundle]}=await build({
  stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',
  plugins:before?[{name:'baseline',setup(b){
    b.onLoad({filter:/\.js(on)?$/},({path})=>{
      if(!path.includes('/node_modules/'))return {loader:path.endsWith('.json')?'json':'js',contents:pinned(relative(process.cwd(),path))}
    })
  }}]:[]
})
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
  const viewport={width:1440,height:900},crop={width:256,height:192}
  const p=await browser.newPage({viewport,offline:true}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.addScriptTag({content:bundle.text})
  const report=await p.evaluate(({viewport,crop})=>{
    const {T,kelpSites,kelpBed,common,uniforms}=window.api
    const {width,height}=crop
    const renderer=new T.WebGLRenderer({antialias:true})
    renderer.setSize(width,height)
    const gl=renderer.getContext(),scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.25,6000)
    camera.setViewOffset(viewport.width,viewport.height,(viewport.width-width)/2,(viewport.height-height)/2,width,height)
    // An opaque uniform floor hides buried triangles. A constant background
    // excludes the pixel motion of the animated sea and sand from the metric.
    const backdrop=0x193d43
    renderer.setClearColor(backdrop)
    const floor=new T.Mesh(new T.PlaneGeometry(400,400).rotateX(-Math.PI/2),
      new T.MeshBasicMaterial({color:backdrop}))
    floor.position.y=-16
    const ground=new T.Group()
    ground.material={uniforms:{anchor:{value:new T.Vector2()},hasKelp:{value:false},rootShade:{value:null}}}
    scene.add(floor,ground)
    const bed={id:'gebco26-2-0',elevation:()=>-16}
    const sites=kelpSites(bed,0,0),update=kelpBed(uniforms,common)
    const sink=.23+.77*Math.exp(-13*.006)
    uniforms.sink.value=sink
    uniforms.waterTint.value.set(1,1,1,1.26).multiplyScalar(sink)
    uniforms.lightAxis.value.set(-.8,.6)
    const matrix=new T.Matrix4(),rows=[],frames=[],subjects=[]
    function draw(site,range,azimuth,time,save){
      const d=Math.sqrt(range*range-9)
      camera.position.set(site.x+d*Math.sin(azimuth),site.y+3,site.z+d*Math.cos(azimuth))
      camera.lookAt(site.x,site.y+.8,site.z)
      uniforms.t.value=time
      update(ground,bed,camera,time,false)
      // Keep the selected instance in its natural tier. Preserve attributes
      // such as canopy occlusion from the complete neighbourhood.
      let found=0
      for(const [tier,mesh] of ground.children.entries()){
        const count=mesh.count
        mesh.visible=false
        for(let i=0;i<count;i++){
          mesh.getMatrixAt(i,matrix)
          if(Math.hypot(matrix.elements[12]-site.x,matrix.elements[14]-site.z)>.0001)continue
          if(tier!==Number(range>25))throw Error('Wrong detail tier at '+range)
          mesh.setMatrixAt(0,matrix)
          for(const attr of Object.values(mesh.geometry.attributes)){
            if(attr.isInstancedBufferAttribute)attr.copyAt(0,attr,i)
          }
          mesh.count=1
          mesh.visible=true
          found++
          break
        }
      }
      if(found!==1)throw Error('Missing or duplicate plant')
      renderer.render(scene,camera)
      const rgb=new Uint8Array(width*height*4)
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,rgb)
      if(gl.getError()||gl.isContextLost())throw Error('WebGL draw failed')
      if(save)frames.push({file:save,range,azimuth,time,png:renderer.domElement.toDataURL().split(',')[1]})
      return rgb
    }
    function delta(a,b){
      let changed=0,sum=0,max=0
      for(let i=0;i<a.length;i+=4){
        const v=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])
        if(v>0)changed++
        sum+=v
        max=Math.max(max,v)
      }
      return {changed,sum,max}
    }
    for(const [form,name] of ['fan','spire','original'].entries()){
      const site=sites.find(s=>Math.floor(s.form*3)===form&&Math.hypot(s.x,s.z)<70&&s.scale>1.15)
      if(!site)throw Error('No plant for '+name)
      subjects.push({name,...site})
      for(const azimuth of [0,1.3,2.6])for(const time of [0,1.25,3.75]){
        const save=azimuth===0&&time===1.25
        const near=draw(site,24.999,azimuth,time,save&&name+'-near.png')
        const far=draw(site,25.001,azimuth,time,save&&name+'-far.png')
        const change=delta(near,far)
        const steps=[]
        let prev
        // 42 evenly spaced samples, with a 24.875 to 25.125 m handoff.
        for(let i=0;i<=41;i++){
          const range=19.875+i*.25
          const next=draw(site,range,azimuth,time,save&&name+'-'+String(i).padStart(2,'0')+'.png')
          if(prev)steps.push(delta(prev,next).sum)
          prev=next
        }
        rows.push({name,azimuth,time,change,steps,peak:Math.max(...steps)})
      }
    }
    return {subjects,rows,frames}
  },{viewport,crop})
  assert.deepEqual(errors,[])
  assert.equal(report.rows.length,27)
  for(const frame of report.frames){
    const bytes=Buffer.from(frame.png,'base64')
    delete frame.png
    frame.sha256=sha(bytes)
    await writeFile(out+'/'+frame.file,bytes)
  }
  const total=fn=>report.rows.reduce((sum,r)=>sum+fn(r),0)
  const summary={changed:total(r=>r.change.changed),sum:total(r=>r.change.sum),peak:Math.max(...report.rows.map(r=>r.peak))}
  const log={source:before?base:'working tree',bundle:sha(bundle.contents),browser:browser.version(),viewport,crop,
    method:'One plant from each growth form at three headings in radians and three frozen surge phases in seconds. Camera 3 m above a flat 16 m bed. Central crop, opaque occluding floor. Change compares 24.999 against 25.001 m. Sum is absolute RGB channel difference over the crop. Steps list RGB sums between successive ranges from 19.875 to 30.125 m inclusive, every 0.25 m. All frames hold simulation phase constant within a traversal.',
    summary,...report}
  await writeFile(out+'/report.json',JSON.stringify(log,null,2)+'\n')
  console.log(summary)
}finally{
  await browser.close()
}
