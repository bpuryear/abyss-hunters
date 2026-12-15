// North-up cell centres, local metres. Elevations are positive up, so sea
// level (0) is distinct from absent coverage (null). Keep values read-only.
export function reliefGrid({width,height,west,north,spacing,values}){
  if(!Number.isSafeInteger(width)||width<1||!Number.isSafeInteger(height)||height<1||
     !Number.isFinite(west)||!Number.isFinite(north)||!Number.isFinite(spacing)||spacing<=0||
     !(values instanceof Float32Array)||values.length!==width*height){
    throw new RangeError('Invalid relief grid dimensions, spacing, origin or elevations')
  }
  const x0=west+spacing/2,y0=north-spacing/2
  return (x,y)=>{
    if(!Number.isFinite(x)||!Number.isFinite(y))return null
    const u=(x-x0)/spacing,v=(y0-y)/spacing
    if(u<0||v<0||u>width-1||v>height-1)return null
    const i=Math.floor(u),j=Math.floor(v),k=i+j*width
    const dx=u-i,dy=v-j
    // Skip zero-weight neighbours entirely. Multiplying NaN by zero
    // would otherwise erase valid samples on grid lines and at edges.
    const a=dx===0?values[k]:values[k]*(1-dx)+values[k+1]*dx
    if(!Number.isFinite(a))return null
    if(dy===0)return a
    const m=k+width
    const b=dx===0?values[m]:values[m]*(1-dx)+values[m+1]*dx
    return Number.isFinite(b)?a*(1-dy)+b*dy:null
  }
}

// A JSON null means missing coverage. Float32Array.from alone would
// quietly reinterpret it as a sea-level elevation.
export function unpackGrid(tile){
  if(!Array.isArray(tile.values)||tile.values.length!==tile.width*tile.height||
    tile.values.length>2340000||tile.metadata?.POSITIVE!=='up'||tile.metadata?.GRID_UNIT!=='m')
    throw new RangeError('Invalid packed elevation tile')
  const values=Float32Array.from(tile.values,v=>{
    if(v===null)return NaN
    if(!Number.isFinite(v)||!Number.isFinite(Math.fround(v)))throw new RangeError('Invalid elevation')
    return v
  })
  const grid={...tile,values}
  reliefGrid(grid)
  return grid
}
