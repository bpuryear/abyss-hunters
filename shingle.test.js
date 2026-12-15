import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {shingle} from './shingle.js'

test('seabed joints repeat in both directions with linear, mipmapped data sampling',()=>{
  const tile=shingle()
  assert.ok(tile.isDataTexture)
  assert.equal(tile.format,T.RGFormat)
  assert.equal(tile.type,T.UnsignedByteType)
  assert.equal(tile.colorSpace,T.NoColorSpace)
  assert.equal(tile.wrapS,T.RepeatWrapping)
  assert.equal(tile.wrapT,T.RepeatWrapping)
  assert.equal(tile.magFilter,T.LinearFilter)
  assert.equal(tile.minFilter,T.LinearMipmapLinearFilter)
  assert.equal(tile.generateMipmaps,true)
  assert.ok(tile.version>0)
  tile.dispose()
})

test('joint gap and stone tint agree with the nearest two sites on a torus',()=>{
  const tile=shingle()
  const {data,width,height}=tile.image
  assert.deepEqual([width,height],[128,128])
  assert.ok(data instanceof Uint8Array)
  assert.equal(data.length,width*height*2)

  // Place the 64 seeded sites once in a unit square. Unlike the texture
  // generator, inspect every site without looking up neighbouring cells.
  let seed=842n
  const draw=()=>Number(seed=seed*16807n%2147483647n)/2147483647
  const sites=Array.from({length:64},(_,i)=>({
    x:(i%8+.1+.8*draw())/8,
    y:(Math.floor(i/8)+.1+.8*draw())/8,
    tint:Math.round(draw()*255)
  }))
  const wrap=d=>d-Math.round(d)
  const distances=new Float64Array(sites.length)
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const x=(i+.5)/width,y=(j+.5)/height
    for(let k=0;k<sites.length;k++){
      const dx=wrap(x-sites[k].x),dy=wrap(y-sites[k].y)
      distances[k]=dx*dx+dy*dy
    }
    const nearest=sites[distances.indexOf(Math.min(...distances))]
    distances.sort()
    const gap=8*(Math.sqrt(distances[1])-Math.sqrt(distances[0]))
    const red=Math.min(255,Math.round(490*gap))
    const offset=2*(j*width+i)
    assert.equal(data[offset],red,'joint gap at '+i+','+j)
    assert.equal(data[offset+1],nearest.tint,'stone tint at '+i+','+j)
  }
  tile.dispose()
})
