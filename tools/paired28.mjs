// Run at the project root with Node 22+, Git, tar, installed npm ci dependencies,
// and Chromium. CHROME=/usr/bin/chromium node tools/paired28.mjs
// BASE defaults to 2646926 (0.27). The candidate is the current working tree,
// including new root JS files. Both snapshots use the installed dependencies.
// Compares synchronized render cost, not interactive FPS or hardware GPU speed.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,mkdirSync,readFileSync,copyFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {createRequire} from 'node:module'
const require=createRequire(resolve('package.json'))
const {buildSync}=require('esbuild')
const {chromium}=require('playwright-core')
const base=execFileSync('git',['rev-parse',process.env.BASE||'2646926'],{encoding:'utf8'}).trim()
const root=mkdtempSync(join(tmpdir(),'abyss-paired-'))
let browser
try{
  const dirs=['base','current'].map(name=>join(root,name))
  for(const dir of dirs)mkdirSync(dir)
  const archive=execFileSync('git',['archive',base,'*.js','package.json'],{maxBuffer:32*1024*1024})
  execFileSync('tar',['-xf','-','-C',dirs[0]],{input:archive})
  for(const name of readdirSync('.')){
    if(name.endsWith('.js')||name==='package.json')copyFileSync(name,join(dirs[1],name))
  }
  console.log('baseline',base)
  const control=!!process.env.CONTROL,reverse=!!process.env.REVERSE
  console.log({control,reverse})
  const bundles=(control?[dirs[0],dirs[0]]:dirs).map((dir,n)=>{
    const code=buildSync({absWorkingDir:dir,entryPoints:[join(dir,'ocean.js')],bundle:true,write:false,
      nodePaths:[resolve('node_modules')],globalName:'view'+n,format:'iife'}).outputFiles[0].text
    console.log(n?'current':'base',JSON.parse(readFileSync(join(dir,'package.json'))).version,
      'bundle sha256',createHash('sha256').update(code).digest('hex'))
    return code
  })
  browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  const page=await browser.newPage({viewport:{width:960,height:540}})
  page.on('console',msg=>{if(msg.type()==='error')throw Error(msg.text())})
  page.on('pageerror',err=>{throw err})
  await page.setContent('<style>body{margin:0}canvas{position:absolute;inset:0;width:960px;height:540px}</style><canvas></canvas><canvas></canvas>')
  for(const content of bundles)await page.addScriptTag({content})
  const depth=Number(process.env.DEPTH||38)
  const high=process.env.HIGH==='1',eco=process.env.ECONOMY==='1'
  if(high&&eco)throw Error('Select one quality')
  const batch=Number(process.env.BATCH||1)
  if(!Number.isInteger(batch)||batch<1||batch>60)throw Error('Invalid batch')
  console.log('frames per readback',batch)
  const {gpu,warmup,rows}=await page.evaluate(({depth,reverse,batch,high,eco})=>{
    const cases=[view0,view1].map((api,i)=>{
      const canvas=document.querySelectorAll('canvas')[reverse?1-i:i]
      const draw=api.createOcean(canvas)
      draw.nativeWater=high
      const gl=canvas.getContext('webgl2'),pixel=new Uint8Array(4)
      const state={x:0,y:0,depth,speed:18,heading:0,storm:.35,time:10,contacts:[],single:true,
        battle:{bluewater:high||eco,own:{drive:0,helm:0,trim:0,water:0},foe:{},departure:-100,lastOwn:-100,lastFoe:-100,c:{region:2},index:0,assigned:true}}
      function sample(t){
        const start=performance.now()
        for(let f=0;f<batch;f++)draw(state,t+f*.1,eco)
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        const elapsed=performance.now()-start
        if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR||pixel[3]!==255)throw Error('Invalid readback')
        return +(elapsed/batch).toFixed(2)
      }
      return {sample,gl}
    })
    const gl=cases[0].gl
    const gpu=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    function pair(i,t){
      const order=(i+Number(reverse))%2?[1,0]:[0,1]
      const ms=[]
      for(const j of order)ms[j]=cases[j].sample(t)
      return {t,first:order[0]?'current':'base',base:ms[0],current:ms[1]}
    }
    const warmup=Array.from({length:6},(_,i)=>pair(i,1.9+i*batch/10))
    const rows=Array.from({length:16},(_,i)=>pair(i,1.9+(6+i)*batch/10))
    return {gpu,warmup,rows}
  },{depth,reverse,batch,high,eco})
  console.log('Chromium',browser.version(),gpu)
  console.log('960x540 CSS, '+(eco?'480x270':'960x540')+' buffer, '+depth+' m, region 2, own ship only, default view. Times in ms including synchronous pixel readback.')
  console.log('excluded warmups',JSON.stringify(warmup))
  console.log('seconds first base_ms current_ms')
  for(const r of rows)console.log(r.t,r.first,r.base,r.current)
  const median=key=>{
    const a=rows.map(row=>row[key]).sort((a,b)=>a-b)
    return (a[7]+a[8])/2
  }
  const a=median('base'),b=median('current')
  if(process.env.REPORT)writeFileSync(process.env.REPORT,JSON.stringify({base,control,reverse,high,eco,depth,batch,gpu,chromium:browser.version(),warmup,rows,median:{base:a,current:b}},null,2)+'\n')
  console.log('medians',a.toFixed(2),b.toFixed(2),'change',((b/a-1)*100).toFixed(1)+'%')
}finally{
  await browser?.close()
  rmSync(root,{recursive:true,force:true})
}
