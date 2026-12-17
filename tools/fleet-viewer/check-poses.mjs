// Run after assemble.py. Check the saved Blender data against the game,
// including inherited movement of each tilting part, in hull-local space.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {Matrix4,Mesh} from 'three'
import {installLamps} from '../../models/lamps.js'
import {navalRegister} from '../../naval-register.js'
import anchors from '../../models/anchors.json' with {type:'json'}

const file=process.argv[2]??fileURLToPath(new URL('Fleet.blend',import.meta.url))
const script=`
import bpy,json
for frame in [0,7,48,79,112,160,212,260,288]:
    bpy.context.scene.frame_set(frame)
    parts={}
    for ob in bpy.context.scene.objects:
        kind=ob.get('fitting')
        if kind not in ('lamp','plinth','pod','crest'): continue
        hull=ob.parent.parent if kind=='crest' else ob.parent
        # Use the keyed transforms before adding the kilometre-scale chart offsets.
        assert ob.matrix_parent_inverse.is_identity
        matrix=ob.parent.matrix_basis @ ob.matrix_basis if kind=='crest' else ob.matrix_basis
        parts.setdefault(hull.name,{})[kind]=[n for column in matrix.col for n in column]
    print('POSE '+json.dumps([frame,parts]))
`
const lines=execFileSync('blender',['-b',file,'-t','2','--python-exit-code','1','--python-expr',script],
  {encoding:'utf8',maxBuffer:8*1024*1024}).split('\n')
const poses=lines.filter(s=>s.startsWith('POSE ')).map(s=>JSON.parse(s.slice(5)))
assert.equal(poses.length,9)
const toZ=new Matrix4().makeRotationX(Math.PI/2),toY=toZ.clone().invert()
const summary={frames:poses.map(([t])=>t),parts:{},comparisons:0,maxElementError:0}
for(const {model,name} of navalRegister){
  const site=anchors[model]
  if(!site)continue
  const root=new Mesh()
  const rig=installLamps(root,model)
  const kinds=site.mount?['lamp','plinth','pod']:['lamp']
  if(site.figure)kinds.push('crest')
  for(const k of kinds)summary.parts[k]=(summary.parts[k]??0)+1
  for(const [frame,ships] of poses){
    const saved=ships[name]
    assert.deepEqual(Object.keys(saved).sort(),[...kinds].sort(),model)
    rig.sample(frame/24)
    root.updateMatrixWorld(true)
    for(const key of kinds){
      const part=rig.group.getObjectByName(key)
      const current=toZ.clone().multiply(part.matrixWorld).multiply(toY)
      const error=Math.max(...current.elements.map((value,i)=>Math.abs(value-saved[key][i])))
      assert.ok(error<.0001,[model,frame,key,error].join(' '))
      summary.maxElementError=Math.max(summary.maxElementError,error)
      summary.comparisons++
    }
  }
}
console.log(JSON.stringify(summary,null,2))
