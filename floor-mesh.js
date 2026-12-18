import * as T from 'three'
import {shingle} from './shingle.js'
import {floorAt} from './seabed.js'

export const floorRange=320

// A snapped, north-aligned patch follows the eye. The central 320 m always
// lie inside the grid. Keep both geometry and sediment in world coordinates.
export function floorMesh(scene,uniforms,common){
  const geometry=new T.PlaneGeometry(768,768,96,96).rotateX(-Math.PI/2)
  const vertices=geometry.attributes.position
  const anchor=new T.Vector2()
  const material=new T.ShaderMaterial({
    uniforms:{...uniforms,gravelShade:{value:null},hasGravel:{value:false},
      rootShade:{value:null},hasKelp:{value:false},joints:{value:shingle()},anchor:{value:anchor}},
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
      uniform sampler2D joints,rootShade,gravelShade;
      uniform vec2 anchor;
      uniform bool hasKelp,hasGravel;
      uniform bool fastWater,adaptiveShelf;
      void main(){
        vec3 ray=p-cameraPosition;
        if(lensPlane.w>0.&&dot(lensPlane.xyz,ray)>=0.)discard;
        float range=length(ray);
        if(range>${floorRange}.)discard;
        vec2 q=mat2(.8,.6,-.6,.8)*bed;
        // Break up the long stripes using the same chart-locked drift field
        // as the sand ripples. Keep the fine grains sharp in the foreground.
        float drift=n(q*.084+46.);
        float ridge=fb(q*vec2(.053,.018)+vec2(.32,-.19)*(drift-.5));
        float grit=fb(q*.59);
        // Smooth the slope between grains. Bilinear height alone leaves
        // rectangular highlights where loose shingle meets the sand.
        bool economy=fastWater&&!adaptiveShelf;
        float grain=economy?texture2D(noiseField,q*.023).r:n(q*11.776+vec2(2.3,-1.2)*(grit-.5)-.5);
        // Fine sediment loses contrast sooner than the underlying slopes.
        float detail=1.-.38*smoothstep(115.,265.,range);
        float height;
        vec3 sand;
        if(economy){
          float phase=q.x*8.+23.*ridge+17.*drift+2.*grit;
          float stripe=sin(phase)*(1.-smoothstep(.5,3.,fwidth(phase)));
          float stone=smoothstep(.51,.69,ridge+detail*(.41*(grit-.5)+.12*(grain-.5)));
          height=.8*ridge+(.12+.57*stone)*grit+.033*grain+.033*stripe*smoothstep(.18,.72,drift);
          sand=mix(vec3(.165,.348,.347),vec3(.042,.124,.147),stone);
        }else{
          // Stretch the same joints into exposed slabs and small loose stones.
          // Domain warping and burial break up repeat patterns on the shelf.
          float footprint=length(fwidth(q));
          vec2 bend=vec2(drift-.5,ridge-.5);
          vec2 slab=texture2D(joints,(q+4.5*bend+.74*(grit-.5))/vec2(22.,9.)).rg;
          // Keep the same sediment boundary at low Adaptive resolutions.
          // Omit the loose chips before they become smaller than a pixel.
          vec2 chips=adaptiveShelf?vec2(.0,.5):texture2D(joints,(bed+.81*bend)/4.6).rg;
          float nearRock=1.-smoothstep(.10,.37,footprint);
          float gravel=1.-smoothstep(.04,.25,footprint);
          float slope=smoothstep(.006,.055,length(rock.xz));
          float exposure=ridge+.055*slope+detail*(.31*(grit-.5)+.045*(grain-.5));
          float stone=smoothstep(.53,.66,exposure+.09*nearRock*(slab.g-.5));
          float margin=adaptiveShelf?0.:gravel*smoothstep(.46,.59,exposure)*(1.-.45*stone);
          // Sediment fills most cracks. Leave occasional chipped edges where
          // larger slabs break through, with loose stones across their faces.
          float seam=nearRock*stone*smoothstep(.43,.73,grit+.24*(chips.g-.5));
          float bevel=seam*smoothstep(.0,.36,slab.r);
          float pebble=margin*smoothstep(.09,.78,chips.r)*smoothstep(.14,.78,chips.g);
          // Two local wave trains share the chart's drift field. The
          // shorter crests split off in patches and fade first at distance.
          float run=dot(q,vec2(6.6,.85))+39.*drift+16.*ridge+2.1*grit;
          float fork=dot(q,vec2(9.2,-1.6))+19.*drift+35.*ridge-1.6*grit;
          float cover=smoothstep(.18,.61,drift+.28*(grit-.5))*(1.-stone);
          float lobe=smoothstep(.26,.68,grit+.42*(ridge-.5));
          float ripple=mix(sin(run)*(1.-smoothstep(.10,.39,footprint)),
                           sin(fork)*(1.-smoothstep(.08,.28,footprint)),lobe);
          height=.8*ridge+(.12+.29*stone)*grit+.011*grain
            +.034*ripple*cover
            +.085*(bevel-seam)+.077*pebble;
          sand=mix(vec3(.176,.355,.341),vec3(.078,.186,.208),stone);
          sand*=1.+nearRock*stone*.39*(slab.g-.5)+.37*(bevel-seam);
          sand*=1.-.13*margin+.49*pebble;
        }
        vec3 dx=dFdx(p),dy=dFdy(p);
        vec3 N=normalize(rock);
        float aspect=dot(N.xz,lightAxis);
        vec3 U=cross(dy,N),V=cross(N,dx);
        vec3 bump=U*dFdx(height)+V*dFdy(height);
        N=normalize(max(.000001,dot(dx,U))*N-bump*(.18+.82*detail));
        vec3 light=normalize(vec3(lightAxis.x,.84,lightAxis.y));
        float diffuse=max(0.,dot(light,N));
        float fleck=.905+detail*(.55*(grit-.5)+.24*(grain-.5));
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
        if(hasGravel&&range<(adaptiveShelf?17.:32.)){
          float fade=adaptiveShelf?smoothstep(12.,17.,range):smoothstep(20.,32.,range);
          colour*=1.-texture2D(gravelShade,(bed-anchor)/160.+.5).r*(1.-fade);
        }
        if(hasKelp){
          float roots=texture2D(rootShade,(bed-anchor)/250.+.5).r;
          colour*=1.-roots*(1.-smoothstep(54.,80.,range));
        }
        float visibility=exp(-range*(.0061+.0019*smoothstep(175.,280.,range)))*(1.-smoothstep(200.,${floorRange}.,range));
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
  return (s,eye,heading,water,bed=null,surface=water)=>{
    mesh.visible=!!(s.battle?.current||bed)&&eye.y<surface
    if(!mesh.visible&&!bed)return
    const c=Math.cos(heading),d=Math.sin(heading)
    const x=s.x+c*eye.x-d*eye.z,y=s.y-d*eye.x-c*eye.z
    // Signed land continues above sea level. Keep surface orbits out
    // of the hillside even when the underwater patch is inactive.
    function heightAt(x,y){
      const land=bed?.elevation(x,y)
      return Number.isFinite(land)&&land>=0?land:-floorAt(x,y,s.hazards,bed)
    }
    const base=water
    eye.y=Math.max(eye.y,base+heightAt(x,y)+3)
    if(!mesh.visible||bed&&eye.y>=surface){mesh.visible=false;return}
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
    return mesh
  }
}
