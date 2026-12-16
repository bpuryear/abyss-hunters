// Original fleet study, deliberately absent from the simulation roster.
// Only the export tool and the isolated art stage import the tender.
import {kestrel} from './kestrel.js'
import {haldor} from './haldor.js'

export const tender={
  name:'Haldor',kind:'ship',shape:'cargo',length:142,beam:21,
  studio:{outfit:haldor,paint:0x214955,wall:0xbccac4}
}

export const launch={
  name:'Kestrel',kind:'ship',shape:'launch',length:12.46,beam:3.44,
  studio:{launch:kestrel}
}
