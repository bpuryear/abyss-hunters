// node tools/dithmarschen/parity.mjs path/to/exports
import {join} from 'node:path'
import {parity} from '../period/parity.mjs'
import {dithmarschen} from '../../models/dithmarschen.js'

const root=dithmarschen()
await parity(join(process.argv[2],'Dithmarschen.glb'),root,root.userData.dithmarschenRig,12)
