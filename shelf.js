// Synthetic validation tile. Elevation in metres above sea level, sampled
// at cell centres. Missing coverage in the north is deliberately unknown.
export function shelf(){
  const width=36,height=18,west=-900,north=450,spacing=50
  const values=new Float32Array(width*height)
  for(let row=0;row<height;row++){
    const y=north-(row+.5)*spacing
    const offset=55*Math.sin(y/155)
    for(let col=0;col<width;col++){
      const x=west+(col+.5)*spacing
      const ridge=(x+200-offset)/160
      const bank=(184-36*(1-Math.cos(y/135)))*Math.exp(-ridge*ridge)
      const shore=126*(1+Math.tanh((x-390+offset)/115))
      const gap=(x-100)**2+(y-250)**2<80**2
      values[row*width+col]=gap?NaN:-214+bank+shore
    }
  }
  return {width,height,west,north,spacing,values}
}
