import {AdditiveBlending,BufferAttribute,CircleGeometry,Group,Mesh,ShaderMaterial} from 'three'

// One reusable optical insert per projector. Keep the actual steel shutters
// in front of the glowing reflector. The foremost slat starts at .3475 m.
function projector(){
  const head=new Group()
  // Draw the reflector and a faint wash over the shutter lips in one call.
  const face=new CircleGeometry(.366,48)
  const points=face.attributes.position
  const both=new Float32Array(points.array.length*2)
  both.set(points.array)
  for(let i=0,j=points.array.length;i<points.count;i++,j+=3){
    both[j]=points.getX(i)*1.32
    both[j+1]=points.getY(i)*1.32
    both[j+2]=.118
  }
  const index=Array.from(face.index.array)
  face.setIndex(index.concat(index.map(i=>i+points.count)))
  face.setAttribute('position',new BufferAttribute(both,3))
  face.deleteAttribute('uv')
  face.deleteAttribute('normal')
  const lens=new Mesh(face,new ShaderMaterial({
    transparent:true,depthWrite:false,blending:AdditiveBlending,
    vertexShader:`
      varying vec2 disc;
      varying float facing,spill;
      void main(){
        spill=step(.05,position.z);
        disc=position.xy/.366;
        vec4 eye=modelViewMatrix*vec4(position,1.);
        facing=dot(normalize(normalMatrix[2]),normalize(-eye.xyz));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 disc;
      varying float facing,spill;
      void main(){
        float r=length(disc);
        float edge=1.-smoothstep(.84,1.,r);
        float arc=exp(-6.*r*r);
        float view=smoothstep(.03,.94,facing);
        vec3 light=mix(vec3(1.,.84,.62),vec3(1.,.99,.96),arc);
        float haze=(.045+.16*arc+.08*smoothstep(.84,1.1,r))*(1.-smoothstep(1.1,1.32,r));
        gl_FragColor=vec4(light,view*mix(edge*(.57+.67*arc),haze,spill));
      }`
  }))
  lens.name='Signal lens'
  lens.position.z=.343
  head.add(lens)
  return head
}

// The rig already interpolates yaw, pitch and holds from the patrol clock.
// Mount the optical head in the same space instead of running another clip.
export function signalLights(){
  const rack=new Group()
  rack.name='Shuttered projectors'
  function display(ship){
    if(!ship){
      rack.removeFromParent()
      return
    }
    if(ship!==rack.parent)ship.add(rack)
    const lamps=ship.userData.lamps
    while(rack.children.length<lamps.length){
      const joint=new Group()
      joint.add(projector())
      rack.add(joint)
    }
    for(let i=0;i<rack.children.length;i++){
      const arm=rack.children[i],part=lamps[i]
      arm.visible=!!part
      if(!part)continue
      const {base,joint,yaw,pitch,side}=part
      arm.position.set(base[0]+joint[0],base[1]+joint[1],base[2]+joint[2])
      arm.rotation.set(side?0:pitch,yaw,side?pitch:0,'YXZ')
      arm.children[0].rotation.y=(side??0)*Math.PI/2
    }
  }
  return display
}
