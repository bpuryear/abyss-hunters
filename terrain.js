import {floorAt,ridges} from './seabed.js'

function relief(x,y,banks){
  let z=ridges(x,y)
  for(const b of banks){
    const d=((x-b.x)**2+(y-b.y)**2)/b.radius**2
    z+=.72/(1+d*.74)
  }
  return z
}
export function terrain(){
  const sheet=document.createElement('canvas')
  const c=sheet.getContext('2d')
  let anchor,prev,sheetScale
  return (ctx,banks,focus,w,h,scale,ratio,physical=false,bed=null)=>{
    const margin=128
    const width=w+margin*2,height=h+margin*2
    const interval=bed&&scale<.01?100:physical
      ? (scale<.022?50:scale<.05?25:scale>.2?5:10)
      : (scale<.022?.175:scale<.05?.1:scale>.2?.035:.0625)
    const key=[w,h,physical,interval,ratio,bed?.id,JSON.stringify(banks)].join()
    // Moving pairs change the fit a little each tick. Transform the cached
    // relief in world coordinates while its margin still covers the viewport.
    let factor=scale/sheetScale
    let dx=anchor?(anchor.x-focus.x)*scale:0
    let dy=anchor?(focus.y-anchor.y)*scale:0
    if(key!==prev||Math.abs(factor-1)>.04||
        2*Math.abs(dx)+w+2>width*factor||2*Math.abs(dy)+h+2>height*factor){
      prev=key;anchor={...focus};sheetScale=scale
      factor=1;dx=dy=0
      sheet.width=Math.ceil(width*ratio);sheet.height=Math.ceil(height*ratio)
      c.scale(ratio,ratio)
      const step=bed?3:5,cols=Math.ceil(width/step)+1,rows=Math.ceil(height/step)+1
      const tint=document.createElement('canvas')
      tint.width=cols;tint.height=rows
      const bmp=tint.getContext('2d'),img=bmp.createImageData(cols,rows)
      const field=new Float32Array(cols*rows)
      const paths=[new Path2D(),new Path2D(),new Path2D()]
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const k=i+j*cols
        const x=anchor.x+(i*step-width/2)/scale,y=anchor.y-(j*step-height/2)/scale
        // Preserve the sign on shore. Missing coverage must break both
        // contours and coastline instead of drawing a fictitious cliff.
        const elevation=bed?.elevation(x,y)
        if(bed&&!Number.isFinite(elevation)){
          field[k]=NaN
          const stripe=(i+j)%4===0?8:0
          img.data.set([28+stripe,35+stripe,41+stripe,255],k*4)
          continue
        }
        const z=bed&&elevation>=0?-elevation:physical?floorAt(x,y,banks,bed):relief(x,y,banks)
        field[k]=z
        const t=physical?Math.max(-8,Math.round((264-z)/11)):
          Math.max(-7,Math.round(z*31)+Math.floor(z/interval)*.65)
        if(bed&&elevation>=0){
          const shade=Math.min(26,elevation*.04)
          img.data.set([96+shade,89+shade,63+shade*.7,255],k*4)
        }else img.data.set([18+t*.83,35+t*1.35,38+t*1.22,255],k*4)
        if(!i||!j)continue
        const a=field[k-cols-1],b=field[k-cols],d=field[k-1]
        // Interpolate the level crossings of this cell. Pair consecutive edges
        // for the rare saddle where four crossings share one cell.
        const end=Math.max(a,b,z,d)/interval
        const first=Math.ceil(Math.min(a,b,z,d)/interval)
        for(let m=bed?Math.max(0,first):first;m<=end;m++){
          const v=m*interval,p=paths[bed&&m===0?2:+(physical?v%100===0:m%4===0)]
          let pen=false
          function point(x,y){
            const X=(i-1+x)*step,Y=(j-1+y)*step
            if(pen)p.lineTo(X,Y);else p.moveTo(X,Y)
            pen=!pen
          }
          const below=value=>bed&&m===0?value<=0:value<v
          if(below(a)!==below(b))point((v-a)/(b-a),0)
          if(below(b)!==below(z))point(1,(v-b)/(z-b))
          if(below(z)!==below(d))point((v-d)/(z-d),1)
          if(below(d)!==below(a))point(0,(v-a)/(d-a))
        }
      }
      bmp.putImageData(img,0,0);c.drawImage(tint,-step/2,-step/2,cols*step,rows*step)
      c.lineCap='round'
      c.strokeStyle='#81b5a62a';c.lineWidth=.8;c.stroke(paths[0])
      c.strokeStyle='#92b9b044';c.lineWidth=1.1;c.stroke(paths[1])
      if(bed){c.strokeStyle='#d4c591';c.lineWidth=1.2;c.stroke(paths[2])}
    }
    const x=w/2+dx-width*factor/2,y=h/2+dy-height*factor/2
    ctx.drawImage(sheet,x,y,sheet.width*factor/ratio,sheet.height*factor/ratio)
    return physical?interval:null
  }
}
