// Exercise the real pointer-to-world conversion without rasterizing the chart.
// Restore each global after the test, including any original descriptor.
export function chartCanvas(t){
  const noop=()=>{}
  const ctx=new Proxy({
    measureText:text=>({width:text.length*8}),
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
  },{get:(obj,key)=>obj[key]??noop})
  const canvas={clientWidth:978,clientHeight:510,getContext:()=>ctx,
    classList:{toggle:noop},setPointerCapture:noop}
  const stubs={document:{createElement:()=>({getContext:()=>ctx})},
    devicePixelRatio:1,Path2D:class{moveTo(){}lineTo(){}}}
  for(const [key,value] of Object.entries(stubs)){
    const prior=Object.getOwnPropertyDescriptor(globalThis,key)
    t.after(()=>prior?Object.defineProperty(globalThis,key,prior):delete globalThis[key])
    globalThis[key]=value
  }
  return canvas
}
