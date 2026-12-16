// Observe the public chart drawing commands without reading the simulation.
export function observe(){
  const proto=CanvasRenderingContext2D.prototype
  const {setTransform,arc,fillText}=proto
  proto.setTransform=function(...args){
    if(this.canvas.id==='map')window.chartInk={rings:[]}
    return setTransform.apply(this,args)
  }
  proto.arc=function(x,y,r,start,end,...args){
    if(this.canvas.id==='map'&&r===15&&end-start>=Math.PI*2){
      const t=this.getTransform().transformPoint({x,y})
      window.chartInk.rings.push([t.x,t.y])
    }
    return arc.call(this,x,y,r,start,end,...args)
  }
  proto.fillText=function(text,...args){
    if(this.canvas.id==='map'&&/^(?:[\d.]+) (?:km|m) wide$/.test(text)){
      window.chartInk.width=text
      window.scaleBottom=this.getTransform().transformPoint({x:args[0],y:args[1]+3}).y
    }
    return fillText.call(this,text,...args)
  }
}
