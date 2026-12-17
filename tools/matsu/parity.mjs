// node tools/matsu/parity.mjs path/to/exports
import {join} from 'node:path'
import {parity} from '../period/parity.mjs'
import {matsu} from '../../models/matsu.js'

const root=matsu()
await parity(join(process.argv[2],'Matsu.glb'),root,root.userData.matsuRig,9)
