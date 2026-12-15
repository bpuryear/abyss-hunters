import * as T from 'three'

// Deep water is a distant background with no geometry crossing the surface.
// Sample it separately. A single far-plane triangle leaves the foreground,
// spray, particles and hull silhouettes on the original multisampled buffer.
export function waterBackdrop(scene,dome){
  const water=new T.Scene()
  const source=new T.Mesh(dome.geometry,dome.material)
  source.frustumCulled=false
  water.add(source)
  const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  const screen=new T.BufferGeometry()
  screen.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0],3))
  const material=new T.ShaderMaterial({
    uniforms:{backdrop:{value:target.texture}},
    depthWrite:false,
    vertexShader:`
      varying vec2 uvScreen;
      void main(){
        uvScreen=.5*position.xy+.5;
        gl_Position=vec4(position.xy,1.,1.);
      }`,
    fragmentShader:`
      varying vec2 uvScreen;
      uniform sampler2D backdrop;
      void main(){gl_FragColor=texture2D(backdrop,uvScreen);}`
  })
  const plane=new T.Mesh(screen,material)
  plane.frustumCulled=false
  plane.renderOrder=dome.renderOrder
  scene.add(plane)
  return function prepare(renderer,camera,width,height,enabled){
    plane.visible=enabled&&dome.visible
    if(!plane.visible)return
    source.position.copy(dome.position)
    // Keep horizontal samples across the light shafts. Reduce only the
    // vertical count, preserving the old half-height on small adaptive buffers.
    const rows=Math.min(Math.ceil(height/2),Math.max(216,Math.ceil(height*.4)))
    target.setSize(Math.ceil(width/2),rows)
    renderer.setRenderTarget(target)
    renderer.render(water,camera)
    renderer.setRenderTarget(null)
    dome.visible=false
  }
}
