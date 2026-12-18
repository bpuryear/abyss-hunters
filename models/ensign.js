import * as T from 'three'

// DataTexture row zero meets the upper hoist at UV (0,0). Keep the star
// raster independent of DOM/Canvas so Blender can use the identical pixels.
let texture,wartime
export function ensign(){
  return texture??=usEnsign(false)
}
export function ensign48(){
  return wartime??=usEnsign(true)
}
function usEnsign(aligned){
  const width=494,height=260,stripe=height/13,canton=Math.round(width*.4)
  const pixels=new Uint8Array(width*height*4)
  const red=[179,25,66,255],white=[255,255,255,255],blue=[10,49,97,255]
  for(let y=0;y<height;y++){
    const band=Math.floor(y/stripe)
    for(let x=0;x<width;x++)
      pixels.set(band<7&&x<canton?blue:band%2?white:red,4*(width*y+x))
  }

  // Fold each pixel into one half of a star point. Its outside edge joins
  // the tip to the inner corner of a regular pentagram, 36 degrees away.
  const r=.4*stripe,angle=Math.PI/5,inner=r*Math.sin(angle/2)/Math.sin(1.5*angle)
  const slope=(r-inner*Math.cos(angle))/(inner*Math.sin(angle))
  // 1912 pattern centres each star in one of 8 by 6 equal cells.
  const rows=aligned?6:9
  for(let row=1;row<=rows;row++){
    for(let col=aligned||row%2?1:2;col<(aligned?16:12);col+=2){
      const cx=canton*col/(aligned?16:12)
      const cy=7*stripe*(aligned?(row-.5)/6:row/10)
      for(let y=Math.floor(cy-r);y<cy+r;y++){
        for(let x=Math.floor(cx-r);x<cx+r;x++){
          const dx=x+.5-cx,dy=cy-y-.5
          const a=Math.atan2(dx,dy)
          const d=a-Math.round(a/(2*angle))*2*angle
          if(Math.hypot(dx,dy)*(Math.cos(d)+slope*Math.abs(Math.sin(d)))<=r)
            pixels.set(white,4*(width*y+x))
        }
      }
    }
  }
  return clothTexture(pixels,width,height)
}

// St George's cross is 2/15 of the hoist, leaving a 336 by 156 canton.
// Measure each saltire stripe perpendicular to the corner-to-centre line.
let white
export function whiteEnsign(){
  if(white)return white
  const width=720,height=360
  const pixels=new Uint8Array(width*height*4)
  const red=[200,16,46,255],field=[255,255,255,255],blue=[1,33,105,255]
  const diagonal=Math.hypot(336,156)
  function canton(x,y){
    const dx=Math.abs(x-168),dy=Math.abs(y-78)
    const cross=Math.min(dx,dy)
    if(cross<15.6)return red
    if(cross<26)return field
    // Broad white above red at the upper hoist, reversed at the fly.
    const d=(156*dx-336*dy)/diagonal*(x<168?1:-1)
    if(d>0&&d<10.4)return red
    return Math.abs(d)<15.6?field:blue
  }
  for(let y=0;y<height;y++){
    for(let x=0;x<width;x++){
      const cross=Math.abs(x+.5-360)<24||Math.abs(y+.5-180)<24
      const color=cross?red:x<336&&y<156?canton(x+.5,y+.5):field
      pixels.set(color,4*(width*y+x))
    }
  }
  return white=clothTexture(pixels,width,height)
}

function clothTexture(pixels,width,height){
  const texture=new T.DataTexture(pixels,width,height)
  texture.colorSpace=T.SRGBColorSpace
  texture.generateMipmaps=true
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.magFilter=T.LinearFilter
  texture.needsUpdate=true
  return texture
}

// Fill between pairs of crossings at each texel centre.
function polygon(pixels,width,outline,color){
  const rows=Array.from({length:pixels.length/(4*width)},()=>[])
  let [a,b]=outline.at(-1)
  for(const [x,y] of outline){
    for(let j=Math.round(Math.min(b,y));j<Math.round(Math.max(b,y));j++)
      rows[j].push(a+(j+.5-b)*(x-a)/(y-b))
    a=x
    b=y
  }
  rows.forEach((xs,y)=>{
    xs.sort((a,b)=>a-b)
    for(let j=0;j<xs.length;j+=2){
      for(let x=Math.round(xs[j]);x<Math.round(xs[j+1]);x++)
        pixels.set(color,4*(width*y+x))
    }
  })
}

// USSR Council of Ministers No. 334, 21 April 1964, naval ensign.
// 3:2 cloth, blue lower sixth. Star tips span y=80..320, the handles
// meet that baseline and the sickle starts a fifth below the top.
// Original contours and colour choices, in top-down texture coordinates.
let soviet
export function sovietEnsign(){
  if(soviet)return soviet
  const width=720,height=480
  const pixels=new Uint8Array(width*height*4)
  pixels.fill(255)
  const blue=[0,137,211,255],red=[221,18,25,255]
  for(let i=width*400;i<width*height;i++)pixels.set(blue,4*i)

  const paint=outline=>polygon(pixels,width,outline,red)
  const angle=Math.PI/5,r=240/(1+Math.cos(angle))
  const inner=r*Math.sin(angle/2)/Math.sin(1.5*angle)
  paint(Array.from({length:10},(_,i)=>{
    const radius=i%2?inner:r
    return [180+radius*Math.sin(i*angle),80+r-radius*Math.cos(i*angle)]
  }))

  // Hammer head and shaft, then the sickle's grip and swept blade.
  paint([[438,184],[493,129],[545,129],[524,150],[499,175],[465,211]])
  paint([[474,172],[492,154],[641,303],[624,320]])
  paint([[414,304],[465,253],[470,254],[481,243],[496,258],[484,270],
    [485,275],[440,320],[423,320]])
  function arc(a,b,c,d){
    return Array.from({length:41},(_,i)=>{
      const t=i/40,s=1-t
      return a.map((x,j)=>s*s*s*x+3*s*s*t*b[j]+3*s*t*t*c[j]+t*t*t*d[j])
    })
  }
  paint([...arc([534,96],[727,171],[596,378],[460,244]),
    ...arc([471,231],[569,321],[662,190],[534,96])])
  return soviet=clothTexture(pixels,width,height)
}

// Simplified 5:3 recognition cloth for the 1943 German destroyer.
// Keep the offset, bordered naval cross. Omit political emblems.
let cross
export function navalCross(){
  if(cross)return cross
  const width=600,height=360,pixels=new Uint8Array(width*height*4)
  const dark=[28,31,36,255],white=[234,232,220,255],red=[164,36,40,255]
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const d=Math.min(Math.abs(x+.5-208),Math.abs(y+.5-180))
    pixels.set(d<22||d>=31&&d<37?dark:d<45?white:red,4*(width*y+x))
  }
  return cross=clothTexture(pixels,width,height)
}

// Imperial Japanese Navy, 1889–1945. Disc diameter is half the hoist,
// centred 7/18 along the fly. The three fans use slightly different
// origins so the corner rays meet the edges of the cloth.
let japanese
export function japaneseEnsign(){
  if(japanese)return japanese
  const width=900,height=600,pixels=new Uint8Array(width*height*4)
  const red=[176,49,63,255],white=[255,255,255,255]
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const dx=x+.5-350,dy=Math.abs(y+.5-300)
    const disc=dx*dx+dy*dy<=150*150
    const angle=dx<0?Math.atan2(dy,-dx+15.55):Math.atan2(dy,dx+11.26)
    const vertical=Math.atan2(Math.abs(dx-4.98),dy-8.68)
    const unit=Math.PI/32
    const ray=angle<unit||angle>3*unit&&angle<5*unit||
      vertical<unit||vertical>3*unit&&vertical<5*unit||
      vertical>7*unit&&vertical<9*unit
    pixels.set(disc||ray?red:white,4*(width*y+x))
  }
  return japanese=clothTexture(pixels,width,height)
}

// Bundesmarine, 1956 pattern. The notch is in the cloth geometry.
// Simplify the Bundesschild to a rounded base and a left-facing eagle.
let bundesmarine
export function bundesmarineEnsign(){
  if(bundesmarine)return bundesmarine
  const width=500,height=300,pixels=new Uint8Array(width*height*4)
  const black=[12,12,14,255],red=[208,0,0,255],gold=[255,206,0,255]
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)
    pixels.set(y<100?black:y<200?red:gold,4*(width*y+x))

  const cx=207
  for(let y=78;y<222;y++)for(let x=cx-56;x<cx+56;x++){
    const d=Math.hypot(x+.5-cx,Math.max(0,y+.5-166))
    if(d<56)pixels.set(y<80||d>=54?black:gold,4*(width*y+x))
  }
  function paint(points,color=black,side=1){
    polygon(pixels,width,points.map(([x,y])=>[cx+side*x,y]),color)
  }
  for(const side of [-1,1]){
    paint([[8,133],[29,117],[32,108],[43,118],[49,151],[39,142],
      [45,164],[33,149],[36,168],[26,155],[24,139],[12,147]],black,side)
    paint([[11,158],[25,178],[39,172],[35,180],[42,185],[30,184],
      [27,192],[22,182],[5,167]],red,side)
  }
  paint([[-12,97],[14,99],[10,112],[15,136],[16,155],[6,174],
    [17,201],[5,196],[0,206],[-5,196],[-17,201],[-6,174],
    [-16,155],[-14,131],[-2,113],[-13,107]])
  paint([[-11,101],[-21,103],[-23,112],[-17,109],[-6,112]],red)
  return bundesmarine=clothTexture(pixels,width,height)
}
