// From the repository root run node tools/kelp-spacing.mjs
// Six 1056 m square, flat (-16 m) shelves centered at the northern origins.
// Tiling into 132 m squares uses six periods per axis, never double counts a
// root, and leaves 41+ m of search margin at the corners for nearest roots.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {performance} from 'node:perf_hooks'
import assert from 'node:assert/strict'

const baseline='f8e2a186fdde827b2b82ae38de3c8c6714c3b761'
const orig=execFileSync('git',['show',baseline+':kelp.js'],{encoding:'utf8'})
const current=readFileSync('kelp.js','utf8')
async function compile(src){
  const script=src.replaceAll("'./","'"+pathToFileURL(process.cwd()+'/').href)
  return (await import('data:text/javascript;base64,'+Buffer.from(script).toString('base64'))).kelpSites
}
const versions=await Promise.all([orig,current].map(compile))
const ids=[0,2].flatMap(r=>[0,1,2].map(c=>'gebco26-'+r+'-'+c))
const tiles=[]
for(const id of ids){
  const bed={id,elevation:()=>-16}
  for(let x=-462;x<528;x+=132)for(let y=-462;y<528;y+=132)tiles.push([bed,x,y])
}
const round=x=>+x.toFixed(4)
function stats(xs){
  const sorted=xs.slice().sort((a,b)=>a-b)
  const q=f=>round(sorted[Math.floor((sorted.length-1)*f)])
  return {min:q(0),p05:q(.05),median:q(.5),p95:q(.95),max:q(1),mean:round(xs.reduce((a,b)=>a+b,0)/xs.length)}
}
// Complex Fourier coefficient modulus, normalized by root count. 1 means all
// roots align at one phase. Results near 0 can still hide other periodicities.
function axial(points){
  const value=key=>{
    let re=0,im=0
    for(const p of points){
      const a=p[key]*Math.PI/11
      re+=Math.cos(a)
      im+=Math.sin(a)
    }
    return round(Math.hypot(re,im)/points.length)
  }
  return [value('x'),value('z')]
}
function measure(fn,src){
  const all=new Map(ids.map(id=>[id,[]])),nearest=[],within25=[],within84=[],counts=[],localPeak=[]
  for(const [bed,x,y] of tiles){
    const sites=fn(bed,x,y)
    counts.push(sites.length)
    const distance=s=>(s.x-x)**2+(s.z+y)**2
    within25.push(sites.filter(p=>distance(p)<=25**2).length)
    within84.push(sites.filter(p=>distance(p)<=84**2).length)
    const roots=sites.filter(p=>p.x>=x-66&&p.x<x+66&&-p.z>=y-66&&-p.z<y+66)
    if(roots.length)localPeak.push(Math.max(...axial(roots)))
    for(const p of roots){
      let best=Infinity
      for(const q of sites){
        if(p===q)continue
        const d2=(p.x-q.x)**2+(p.z-q.z)**2
        if(d2<best)best=d2
      }
      assert.ok(best<41**2,'nearest root not guaranteed in sampling buffer')
      nearest.push(Math.sqrt(best))
    }
    all.get(bed.id).push(...roots)
  }
  const perChart=[...all].map(([id,points])=>({id,roots:points.length,axial22m:axial(points)}))
  return {kelpJS:createHash('sha256').update(src).digest('hex'),perChart,
    meanAxial22m:stats(perChart.flatMap(c=>c.axial22m)).mean,localMaxAxis22m:stats(localPeak),
    totalRoots:nearest.length,rootsPerHectare:round(nearest.length*1e4/(ids.length*1056**2)),
    nearestMetres:stats(nearest),rootsWithNeighbourBelow50cm:nearest.filter(x=>x<.5).length,
    sitesPerCall:stats(counts),within25m:stats(within25),within84m:stats(within84)}
}
const rows=[measure(versions[0],orig),measure(versions[1],current)]
// Placement only. No rendering, real elevation lookup, occlusion or culling.
for(const row of rows)row.batchMs=[]
for(let pass=-3;pass<10;pass++){
  for(const i of pass%2?[1,0]:[0,1]){
    const fn=versions[i]
    let count=0
    const start=performance.now()
    for(const [bed,x,y] of tiles)count+=fn(bed,x,y).length
    const elapsed=performance.now()-start
    assert.ok(count>0)
    if(pass>=0)rows[i].batchMs.push(round(elapsed))
  }
}
for(const row of rows){
  const sorted=row.batchMs.slice().sort((a,b)=>a-b)
  row.medianUsPerPlacement=round(500*(sorted[4]+sorted[5])/tiles.length)
}
console.log(JSON.stringify({baseline,node:process.version,tiles:tiles.length,before:rows[0],after:rows[1]},null,2))
