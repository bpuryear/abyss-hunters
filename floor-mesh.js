import * as T from 'three'
import {floorAt} from './seabed.js'

// A snapped, north-aligned patch follows the eye. The central 320 m always
// lie inside the grid. Keep both geometry and sediment in world coordinates.
export function floorMesh(scene,uniforms,common){
  const geometry=new T.PlaneGeometry(768,768,96,96).rotateX(-Math.PI/2)
  const vertices=geometry.attributes.position
  const anchor=new T.Vector2()
  const material=new T.ShaderMaterial({
    uniforms:{...uniforms,anchor:{value:anchor}},
    vertexShader:`
      varying vec3 p,rock;
      varying vec2 bed;
      uniform vec2 anchor;
      void main(){
        bed=position.xz+anchor;
        p=(modelMatrix*vec4(position,1.)).xyz;
        rock=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:common+`
      varying vec2 bed;
      varying vec3 rock;
      void main(){
        vec3 ray=p-cameraPosition;
        float range=length(ray);
        if(range>320.)discard;
        vec2 q=mat2(.8,.6,-.6,.8)*bed;
        // Break up the long stripes using the same chart-locked drift field
        // as the sand ripples. Keep the fine grains sharp in the foreground.
        float drift=n(q*.084+46.);
        float ridge=fb(q*vec2(.053,.018)+vec2(.32,-.19)*(drift-.5));
        float grit=fb(q*.59);
        float grain=texture2D(noiseField,q*.023).r;
        // Fine sediment loses contrast sooner than the underlying slopes.
        float detail=1.-.38*smoothstep(115.,265.,range);
        float stone=smoothstep(.51,.69,ridge+detail*(.41*(grit-.5)+.12*(grain-.5)));
        // Low parallel sand ripples break up at rocky outcrops. Suppress
        // unresolved crests when looking along the bed.
        float phase=q.x*8.+23.*ridge+17.*drift+2.*grit;
        float stripe=sin(phase)*(1.-smoothstep(.5,3.,fwidth(phase)));
        float height=.8*ridge+(.12+.57*stone)*grit+.033*grain+.033*stripe*smoothstep(.18,.72,drift);
        vec3 dx=dFdx(p),dy=dFdy(p);
        vec3 N=normalize(rock);
        float aspect=dot(N.xz,lightAxis);
        vec3 U=cross(dy,N),V=cross(N,dx);
        vec3 bump=U*dFdx(height)+V*dFdy(height);
        N=normalize(max(.000001,dot(dx,U))*N-bump*(.18+.82*detail));
        vec3 light=normalize(vec3(lightAxis.x,.84,lightAxis.y));
        float diffuse=max(0.,dot(light,N));
        float fleck=.905+detail*(.55*(grit-.5)+.24*(grain-.5));
        vec3 sand=mix(vec3(.165,.348,.347),vec3(.042,.124,.147),stone);
        vec3 colour=sand*fleck*(.40+.99*diffuse)*waterTint.rgb*(2.6-1.55*sink+.55*smoothstep(.03,.22,length(rock.xz)));
        // Use the mesh normal alone for broad directional relief.
        colour*=1.+.24*clamp(4.*aspect,-1.,1.);
        // A broad contact shadow under the boat disappears away from the floor.
        vec2 offset=vec2(p.x,max(0.,abs(p.z)-35.));
        float shade=exp(-dot(offset,offset)/210.+min(p.y,0.)*.032);
        // Close occlusion follows the local bottom rather than the camera.
        float gap=max(0.,-p.y-2.7);
        float core=exp(-dot(offset,offset)/31.-gap*.48);
        colour*=(1.-.72*shade)*(1.-.82*core);
        float visibility=exp(-range*(.0061+.0019*smoothstep(175.,280.,range)))*(1.-smoothstep(200.,320.,range));
        gl_FragColor=vec4(mix(deep(ray/range),colour,visibility),1.);
      }`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.frustumCulled=false
  mesh.visible=false
  scene.add(mesh)
  const previous=new Float32Array(vertices.count)
  const stride=geometry.parameters.widthSegments+1
  let banks,ready=false
  return (s,eye,heading,water,bed=null)=>{
    mesh.visible=!!(s.battle?.current||bed)&&eye.y<water
    if(!mesh.visible&&!bed)return
    const c=Math.cos(heading),d=Math.sin(heading)
    const x=s.x+c*eye.x-d*eye.z,y=s.y-d*eye.x-c*eye.z
    // Signed land continues above sea level. Keep surface orbits out
    // of the hillside even when the underwater patch is inactive.
    function heightAt(x,y){
      const land=bed?.elevation(x,y)
      return Number.isFinite(land)&&land>=0?land:-floorAt(x,y,s.hazards,bed)
    }
    const base=bed?water:s.depth
    eye.y=Math.max(eye.y,base+heightAt(x,y)+3)
    if(!mesh.visible||bed&&eye.y>=water){mesh.visible=false;return}
    // Regional grid breaks lie at 250 + 500k metres. Place vertices on
    // every break so triangles never bridge a change in terrain slope.
    const span=bed?750:768,pitch=span/(stride-1),snap=8*pitch
    if(geometry.parameters.width!==span){
      geometry.parameters.width=geometry.parameters.height=span
      for(let i=0;i<vertices.count;i++){
        vertices.setX(i,(i%stride)*pitch-span/2)
        vertices.setZ(i,Math.floor(i/stride)*pitch-span/2)
      }
      ready=false
    }
    const east=snap*Math.round(x/snap),north=snap*Math.round(y/snap)
    const next=JSON.stringify([bed?.id,s.hazards])
    if(!ready||next!==banks||east!==anchor.x||-north!==anchor.y){
      // Only the newly exposed strips need depth samples after a grid shift.
      const dx=(east-anchor.x)/pitch,dz=(-north-anchor.y)/pitch
      const reuse=ready&&banks===next&&Math.abs(dx)<stride&&Math.abs(dz)<stride
      if(reuse)for(let i=0;i<vertices.count;i++)previous[i]=vertices.getY(i)
      anchor.set(east,-north)
      for(let i=0;i<vertices.count;i++){
        const x=i%stride+dx,j=i+dx+dz*stride
        vertices.setY(i,reuse&&x>=0&&x<stride&&j>=0&&j<vertices.count
          ?previous[j]:heightAt(east+vertices.getX(i),north-vertices.getZ(i)))
      }
      vertices.needsUpdate=true
      geometry.boundingSphere=geometry.boundingBox=null
      geometry.computeVertexNormals()
      banks=next
      ready=true
    }
    mesh.rotation.y=heading
    mesh.position.set(east-s.x,base,s.y-north).applyQuaternion(mesh.quaternion)
  }
}
