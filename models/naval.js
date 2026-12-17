import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {decode,unpack} from './packed.js'
import hulls from './naval.json' with {type:'json'}
import {transitScrews} from './transit-screws.js'

// Build only the crossing selected for this patrol. Use the same paint
// and wear hooks as the other historical hulls in the ocean renderer.
export function navalModel(unit){
  const asset=hulls[unit.model]
  const hull=unpack(asset,gunzipSync(decode(asset.data)).buffer)
  const root=new T.Group()
  const sub=unit.kind==='sub'
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    roughness:sub?.64:.78,metalness:sub?.1:.04})
  root.add(new T.Mesh(hull,material))
  root.userData.subFinish=sub
  if(asset.screws){
    material.defines={ABYSS_NORTHERN:1}
    transitScrews(root,hull,asset.screws)
  }
  root.userData.detail=near=>hull.setDrawRange(0,(near?asset.triangles:asset.distant)*3)
  return root
}

// Install after the shared hull shader. At a low viewing angle a wet shoulder
// catches the bright sky, while downward faces stay in shadow.
export function skySheen(root){
  const mat=root.children[0].material
  const previous=mat.onBeforeCompile
  const key=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>key+'|transit-sky'
  mat.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 transitEye=normalize(vViewPosition);
      vec3 transitRay=inverseTransformDirection(reflect(-transitEye,normal),viewMatrix);
      float transitRim=pow(1.-clamp(dot(normal,transitEye),0.,1.),3.);
      float wetSky=smoothstep(.01,.65,transitRay.y)*smoothstep(-.2,1.,yardPos.y);
      float glint=wetSky*(.22+.78*transitRim)*(.64+.52*mottling)*(1.-charred);
      #ifdef ABYSS_ATLANTIC
        // A thin wet line along rounded shoulders. Suppress flat plane flashes.
        glint*=.18+1.18*smoothstep(.08,.56,abs(yardNormal.x));
      #endif
      #ifdef ABYSS_NORTHERN
        // Restrict the extra sky reflection to the curved shoulder.
        // Keep the deck matte and preserve the dark sail roots.
        float shoulder=smoothstep(.14,.58,abs(yardNormal.x))*
          smoothstep(.29,.69,yardNormal.y);
        glint*=.94+.39*shoulder;
      #endif
      #ifdef SUB_FINISH
        outgoingLight+=vec3(.075,.093,.106)*glint;
      #else
        outgoingLight+=vec3(.14,.105,.075)*glint;
      #endif
      #include <opaque_fragment>
    `)
  }
}
