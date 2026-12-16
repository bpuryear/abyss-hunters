import {yardHeader} from '../../weathering.js'

// Wear follows the hull. The wet band follows world height. A very small
// cubemap substitute for glass uses the sky gradient and the sun direction.
export function finish(material){
  const glass=/Glass|Glazing/.test(material.name)
  const hull=/Hull|Pontoon|Jacket|Enamel|Rubber/.test(material.name)
  if(!glass&&!hull)return
  material.customProgramCacheKey=()=>glass?'offshore-pane':'offshore-shell'
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 yardPos; varying vec3 yardNormal; varying float level;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        yardPos=position;yardNormal=normal;level=(modelMatrix*vec4(position,1.)).y*10.;`)
    shader.fragmentShader=yardHeader+'\nvarying float level;\n'+shader.fragmentShader
    if(glass){
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 reflectDir=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
        float az=dot(reflectDir,normalize(vec3(-.55,.16,-.9)));
        vec3 pane=mix(vec3(.009,.027,.047),vec3(.17,.245,.29),smoothstep(-.26,.28,reflectDir.y));
        pane+=vec3(1.,.56,.22)*.36*pow(max(az,0.),35.);
        outgoingLight=mix(outgoingLight,pane,.31+.21*yardNoise(yardPos.xz*.81));
        #include <opaque_fragment>`)
    }else{
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 uvShell=vec2(abs(yardNormal.x)>.5?yardPos.z:yardPos.x,yardPos.y);
        float wash=yardNoise(uvShell*vec2(1.5,.14));
        float wear=yardNoise(uvShell*.22);
        float wet=(1.-smoothstep(.24,1.85,level+.54*(wash-.5)))*(1.-abs(yardNormal.y));
        float age=smoothstep(.7,.96,wash)*smoothstep(.18,.65,wear);
        diffuseColor.rgb*=.98+.12*wear+.08*(wash-.5);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.061,.024),age*.15);
        diffuseColor.rgb*=1.-.28*wet;`)
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.22,wet);')
    }
  }
}
