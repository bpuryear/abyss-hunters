import {writeFileSync} from 'node:fs'
import {navalRegister,waveThree} from '../../naval-register.js'
import {packDeck} from './pack.mjs'

const decks={}
for(const unit of navalRegister){
  if(!waveThree.includes(unit))decks[unit.model]=await packDeck(process.argv[2],unit.model)
}
writeFileSync('models/refit.json',JSON.stringify(decks,null,1)+'\n')
