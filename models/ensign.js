import * as T from 'three'

// DataTexture row zero meets the upper hoist at UV (0,0). Keep the star
// raster independent of DOM/Canvas so Blender can use the identical pixels.
let texture
export function ensign(){
  if(texture)return texture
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
  for(let row=1;row<=9;row++){
    for(let col=row%2?1:2;col<12;col+=2){
      const cx=canton*col/12,cy=7*stripe*row/10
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
  return texture=clothTexture(pixels,width,height)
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
