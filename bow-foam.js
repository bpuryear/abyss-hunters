import * as T from 'three'
import {seaShader} from './float.js'

// Scheduled Iowa uses the historical hull without a model key. Its thin
// painted waterline alone read as slow during the #383 cruise comparison.
export function focusedBreaker(unit,year){
  return !!unit?.model||year===1987&&unit?.name==='Iowa'
}

// Both shoulders and the suspended spray share one transparent draw. Positions
// store surface parameters, so changing ships never rebuilds a vertex buffer.
function breaker(){
  const station=[],corner=[],index=[]
  const rows=64,cols=10
  let seed=1973
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  for(const side of [-1,1]){
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      const k=station.length/3
      station.push(i/rows,j/cols,side)
      corner.push(0,0)
      if(i<rows&&j<cols){
        const n=k+cols+1
        index.push(k,n,n+1,k,n+1,k+1)
      }
    }
  }
  for(const side of [-1,1])for(let i=0;i<460;i++){
    const u=random()**1.8,seed=random(),k=station.length/3
    for(let j=0;j<3;j++)station.push(u,seed,2*side)
    corner.push(-1.73,-1,1.73,-1,0,2)
    index.push(k,k+1,k+2)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(station,3))
  geo.setAttribute('corner',new T.Float32BufferAttribute(corner,2))
  geo.setIndex(index)
  return geo
}

const vertexShader=`
uniform float water,storm,t;
uniform vec3 vessel;
uniform bool adamsHull;
attribute vec2 corner;
varying vec4 film;
varying vec2 uvDrop;
`+seaShader+`
// Cubic fit to the half-breadths at the boot stripe in escorts.py.
// The raked stem meets this stripe 4.95 m behind the tip of the 133.2 m bow.
float adamsBreadth(float along){
  float x=clamp(along-.03716,0.,.393);
  return .00851+x*(6.76024+x*(-15.64422+x*12.34767));
}
void main(){
  float len=vessel.x,beam=vessel.y,drive=vessel.z;
  float side=sign(position.z);
  bool drop=abs(position.z)>1.5;
  float scale=beam/22.;
  float seed=position.y;
  float age=fract(seed+t*(.79+.54*fract(17.4*seed)));
  // Spray moves out and aft between takeoff and re-entry. A particle
  // reaches zero opacity at both ends of its individual cycle.
  float drift=drop?age*drive*scale*(1.8+2.4*fract(seed*9.2)):0.;
  float across=drop?.32:position.y;
  // Waterline fit from sections of the two loaded liners and the shorter tug.
  float compact=1.-smoothstep(42.,148.,len);
  float start=mix(.021,.034,compact);
  float first=start-.006*(1.-compact);
  if(adamsHull){
    start=.03716;
    first=.029;
  }
  float endStation=adamsHull?.40:.28;
  float u=position.x+drift/(len*(endStation-first));
  float along=mix(first,endStation,u);
  float width=.5*beam*(adamsHull?adamsBreadth(along):1.-exp(-mix(10.7,9.1,compact)*max(0.,along-start)));
  float run=(along-start)*len;
  // Vary strength and drift with speed, never multiply accumulated time by
  // current speed. That reverses the moving texture when a vessel slows.
  float flow=run-t*4.575+side*8.;
  float breakUp=.5+.27*sin(flow*1.34)+.15*sin(flow*2.67+2.7*side)+.08*sin(flow*5.23);
  float fade,lip,fan,lift;
  if(adamsHull){
    // Keep the inside edge buried as the crest rolls away from the stem.
    // Behind the shoulder spread the sheet into a low, broken wash.
    float trail=smoothstep(.09,.67,u);
    // Break up the regular short crests with a slower swell along the bow.
    breakUp*=.83+.28*sin(flow*.46+side);
    fade=1.-smoothstep(.37,1.,u);
    float crest=.24+.09*trail;
    lip=smoothstep(0.,crest,across)*(1.-smoothstep(crest,1.,across));
    fan=scale*((across-crest)*(3.6+5.8*trail)+.16+.57*breakUp
        +trail*(.48+1.25*breakUp)*drive);
    lift=scale*drive*fade*(1.15+1.48*breakUp)*(1.-.62*trail);
  }else{
    fade=1.-smoothstep(.13,1.,u);
    lip=smoothstep(0.,.35,across)*(1.-smoothstep(.35,1.,across));
    fan=(.35+u*4.7+(.68*breakUp)+(across-.35)*(4.1+u*6.))*scale;
    lift=scale*drive*fade*(1.09+1.4*breakUp);
  }
  float arc=4.*age*(1.-age);
  float height=lift*lip-(adamsHull?.06:.13);
  if(drop){
    fan+=scale*drive*age*(.55+2.7*fract(31.1*seed));
    height=lift*(.59+1.12*arc*fract(16.7*seed));
  }
  vec3 point=(modelMatrix*vec4(side*(width+fan),0.,len*(along-.5),1.)).xyz;
  vec4 surface=sea(point.xz);
  // The bow faces local -Z. Steep oncoming water throws a higher lip.
  // Sample the renderer's swell once, without adding hull heave a second time.
  float rise=-dot(surface.yz,modelMatrix[2].xz);
  float surge=smoothstep(-.21,.32,rise+.095*surface.x);
  point.y=water+surface.x+height*(.81+.49*surge);
  vec4 eye=viewMatrix*vec4(point,1.);
  float contact=smoothstep(0.,.038,u)*fade*drive;
  if(drop){
    float radius=scale*(.068+.153*pow(fract(seed*7.3),3.));
    eye.xy+=corner*radius*vec2(.87,1.16);
    film=vec4(0.,0.,-1.,contact*arc*(.56+.63*surge));
  }else{
    film=vec4(flow,across,lip,contact);
  }
  uvDrop=corner;
  gl_Position=projectionMatrix*eye;
}`

const fragmentShader=`
uniform sampler2D noiseField;
varying vec4 film;
varying vec2 uvDrop;
void main(){
  if(film.z<0.){
    float edge=1.-smoothstep(.03,1.,dot(uvDrop,uvDrop));
    gl_FragColor=vec4(.88,.96,.98,film.w*edge);
  }else{
    vec2 v=film.xy*vec2(1.1,6.);
    float gaps=texture2D(noiseField,v/512.).r;
    float fleck=texture2D(noiseField,(v*4.7+9.)/512.).r;
    float lace=.46*gaps+.54*fleck;
    float collar=smoothstep(.08,.9,film.z);
    float white=smoothstep(.43,.77,lace+.23*collar);
    vec3 hue=mix(vec3(.12,.38,.41),vec3(.86,.94,.94),white);
    float alpha=film.w*film.z*(.46+.54*white);
    gl_FragColor=vec4(hue,alpha);
  }
}`

export function bowFoam(scene,uniforms){
  let sheet
  const adamsHull={value:false}
  const vessel={value:new T.Vector3()}
  return {
    begin(){if(sheet)sheet.visible=false},
    show(model,length,beam,speed){
      if(!(speed>0))return
      if(!sheet){
        const material=new T.ShaderMaterial({
          vertexShader,fragmentShader,uniforms:{...uniforms,vessel,adamsHull},
          side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true
        })
        sheet=new T.Mesh(breaker(),material)
        sheet.frustumCulled=false
        scene.add(sheet)
      }
      sheet.position.copy(model.position)
      sheet.rotation.y=model.rotation.y
      adamsHull.value=!!model.userData.adamsHull
      vessel.value.set(length,beam,Math.min(1,speed/12))
      sheet.visible=true
    }
  }
}
