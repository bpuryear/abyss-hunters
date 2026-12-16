// BUILD=/tmp/pre-bounds.html OUT=/tmp/sea-before node tools/overlay-sea.mjs --baseline
// BUILD=/tmp/post-bounds.html OUT=/tmp/sea-after node tools/overlay-sea.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const html=await readFile(process.env.BUILD||'dist/Abyss.html')
const out=process.env.OUT||'results/overlay-sea'
const journal='[99,7,0,[[0,"ocean204-2",0,"manual"]],847703655]'
const url='http://localhost/play'
await mkdir(out,{recursive:true})

// Observe the actual submitted Trafalgar mesh (docs/MAST_ART.md). In this
// quiet fixture the only non-indexed TRIANGLES draw in #sea is the player.
// Sample matrices at draw time, since the renderer can reuse a paused frame.
function observeHull(){
  const proto=WebGL2RenderingContext.prototype,draw=proto.drawArrays
  let hull
  proto.drawArrays=function(mode,first,count){
    const gl=this
    if(gl.canvas.id==='sea'&&mode===gl.TRIANGLES&&count===8412*3){
      const program=gl.getParameter(gl.CURRENT_PROGRAM)
      const matrix=name=>gl.getUniform(program,gl.getUniformLocation(program,name))
      const attribute=gl.getAttribLocation(program,'position')
      const attr=key=>gl.getVertexAttrib(attribute,key)
      if(attr(gl.VERTEX_ATTRIB_ARRAY_TYPE)!==gl.FLOAT||attr(gl.VERTEX_ATTRIB_ARRAY_SIZE)!==3||
        ![0,12].includes(attr(gl.VERTEX_ATTRIB_ARRAY_STRIDE)))throw Error('Unexpected hull buffer format')
      const buffer=attr(gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)
      const start=gl.getVertexAttribOffset(attribute,gl.VERTEX_ATTRIB_ARRAY_POINTER)+first*12
      const view=matrix('modelViewMatrix'),projection=matrix('projectionMatrix')
      const viewport=gl.getParameter(gl.VIEWPORT)
      hull=()=>{
        const positions=new Float32Array(count*3)
        const prior=gl.getParameter(gl.ARRAY_BUFFER_BINDING)
        try{
          gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
          gl.getBufferSubData(gl.ARRAY_BUFFER,start,positions)
        }finally{gl.bindBuffer(gl.ARRAY_BUFFER,prior)}
        return {positions,view,projection,viewport}
      }
    }
    return draw.call(gl,mode,first,count)
  }
  window.sampleHull=()=>hull?.()
}

function measure(){
  const {positions,view,projection,viewport}=window.sampleHull()
  const q=selector=>document.querySelector(selector)
  const sea=q('#sea'),r=sea.getBoundingClientRect()
  const [vx,vy,vw,vh]=viewport
  const transform=new DOMMatrix(projection).multiply(new DOMMatrix(view))
  const points=[]
  let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity
  for(let i=0;i<positions.length;i+=3){
    const p=transform.transformPoint({x:positions[i],y:positions[i+1],z:positions[i+2]})
    if(!(p.w>0))throw Error('Hull crosses camera plane')
    const x=r.left+(vx+(1+p.x/p.w)*vw/2)*r.width/sea.width
    const y=r.bottom-(vy+(1+p.y/p.w)*vh/2)*r.height/sea.height
    points.push({x,y})
    xmin=Math.min(xmin,x);xmax=Math.max(xmax,x)
    ymin=Math.min(ymin,y);ymax=Math.max(ymax,y)
  }

  // Fill each projected triangle at pixel centers. The union counts a pixel
  // once, including when the same hull surface is behind another fitting.
  const left=Math.floor(xmin),top=Math.floor(ymin)
  const width=Math.ceil(xmax)-left,height=Math.ceil(ymax)-top
  const mask=new Uint8Array(width*height)
  for(let i=0;i<points.length;i+=3){
    const a=points[i],b=points[i+1],c=points[i+2]
    const bottom=Math.max(a.y,b.y,c.y)
    for(let row=Math.ceil(Math.min(a.y,b.y,c.y)-.5);row+.5<bottom;row++){
      const y=row+.5
      let lo=Infinity,hi=-Infinity
      for(let j=0;j<3;j++){
        const v=points[i+j],w=points[i+(j+1)%3]
        if((v.y>y)===(w.y>y))continue
        const x=v.x+(y-v.y)*(w.x-v.x)/(w.y-v.y)
        lo=Math.min(lo,x);hi=Math.max(hi,x)
      }
      const offset=(row-top)*width-left
      if(hi>lo)mask.fill(1,offset+Math.ceil(lo-.5),offset+Math.ceil(hi-.5))
    }
  }
  const rect=selector=>q(selector).checkVisibility()?q(selector).getBoundingClientRect().toJSON():null
  const desk=rect('#patrolDesk'),inset=rect('#map')
  const contains=(box,x,y)=>box&&x>=box.left&&x<box.right&&y>=box.top&&y<box.bottom
  let total=0,underDesk=0,underInset=0,clipped=0,covered=0,sumX=0,sumY=0
  for(let i=0;i<mask.length;i++)if(mask[i]){
    const x=left+i%width+.5,y=top+Math.floor(i/width)+.5
    total++;sumX+=x;sumY+=y
    if(!contains(r,x,y)||x<0||x>=innerWidth||y<0||y>=innerHeight){clipped++;continue}
    const d=contains(desk,x,y),m=contains(inset,x,y)
    if(d)underDesk++
    if(m)underInset++
    if(d||m)covered++
  }
  const angle=q('#lookDirection')
  return {clock:q('#clock').innerText,paused:!!q('[data-act=pause].active'),
    orders:['heading','speed','depth'].map(key=>q('#'+key).value),
    held:q('[data-act=holdView]').getAttribute('aria-pressed')==='true',
    angle:angle.checkVisibility()?angle.innerText:'',
    desk,inset,viewport:[...viewport],canvas:r.toJSON(),bounds:{left,top,width,height},
    centroid:[sumX/total,sumY/total],total,underDesk,underInset,clipped,covered,
    lostPercent:+(100*(covered+clipped)/total).toFixed(2)}
}

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader']})
const report={sha256:createHash('sha256').update(html).digest('hex'),browser:browser.version(),journal,
  method:'CSS pixel centers in the projected hull intersecting the desk or inset rectangles, plus offscreen pixels. Excludes other controls, wake and water effects.',
  runs:[],errors:[]}
try{
  for(const width of [1280,960]){
    const viewport={width,height:720}
    const p=await browser.newPage({viewport,deviceScaleFactor:1,storageState:{cookies:[],origins:[
      {origin:new URL(url).origin,localStorage:[{name:'abyss.single.1',value:journal}]}
    ]}})
    p.on('pageerror',error=>report.errors.push(error.message))
    await p.addInitScript(observeHull)
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({body:html,contentType:'text/html'}):r.abort())
    await p.goto(url)
    await p.click('[data-act=continueBattle]')
    await p.waitForSelector('#map:visible')
    await p.keyboard.press('v')
    await p.waitForSelector('#sea:visible')
    await p.keyboard.press('Shift+g')
    let reference
    async function shot(name,desk,inset){
      await p.mouse.move(1,1)
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      await p.waitForTimeout(400)
      const m=await p.evaluate(measure)
      report.runs.push({name,screen:viewport,...m})
      await p.screenshot({path:out+'/'+width+'-'+name+'.jpg',quality:90})
      console.log(width,name,m.angle,m.bounds,m.total,m.underDesk,m.underInset,m.clipped,m.lostPercent+'%')
      assert.equal(!!m.desk,desk)
      assert.equal(!!m.inset,inset)
      assert.ok(m.paused&&m.held&&m.total>0)
      assert.equal(m.clock,'00:00')
      assert.deepEqual(m.orders,['36','9','38'])
      assert.match(m.angle,/\d+°/)
      reference??=m
      assert.equal(m.angle,reference.angle)
      if(!desk&&!inset)assert.deepEqual(m.bounds,reference.bounds)
    }
    const stations=()=>p.click('#stationsToggle')
    const close=()=>p.click('#deskClose')
    async function toggleInset(){
      await p.getByRole('button',{name:'Camera',exact:true}).click()
      await p.click('[data-act=inset]:visible')
      await close()
    }
    await shot('clear',false,false)
    await stations()
    await shot('stations',true,false)
    await close()
    await shot('closed',false,false)
    await stations()
    await toggleInset()
    await shot('inset',false,true)
    await stations()
    await shot('both',true,true)
    await toggleInset()
    await shot('restored',false,false)
    assert.equal(await p.evaluate(()=>localStorage.getItem('abyss.single.1')),journal)
    await p.close()
  }
  assert.deepEqual(report.errors,[])
  const losses=report.runs.filter(r=>r.clipped||r.underDesk||r.underInset)
  if(process.argv.includes('--baseline'))assert.ok(losses.length)
  else assert.deepEqual(losses,[])
  report.passed=true
}finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await browser.close()
}
