import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {regions,vesselFor} from './regions.js'
import {loadBattle,saveBattle} from './single-check.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {subjectName} from './theatre-ui.js'

// Keep journal keys independent of register ordering and display names.
// Checksums are from 7e09d5f3, before the register expanded beyond 12 hulls.
const eras=[
  [2,1987,'Norwegian Sea','Trafalgar',[
    [4,null,'Invincible',610870819],[5,null,'Iowa',734592649],
    [4,'losangeles','Los Angeles',2390772626],[5,'sturgeon','Sturgeon',3396726358],
    [4,'swiftsure','Swiftsure',1889004955],[5,'foxtrot','Foxtrot',1339253129],
    [4,'tango','Tango',1044268478],[5,'oscar','Oscar I',1519875309],
    [4,'perry','Oliver Hazard Perry',1839379687],[5,'spruance','Spruance',982310510],
    [4,'type42','Type 42',3320454905],[5,'type22','Type 22',175505373],
    [4,'udaloy','Udaloy I',2136730207],[5,'sovremenny','Sovremenny',711508279],
    [4,'alfa','Alfa'],[5,'kilo','Kilo'],[4,'typhoon','Typhoon'],[5,'resolution','Resolution'],
    [4,'emory','Emory S. Land'],[5,'yellowstone','Yellowstone'],[4,'ugra','Ugra'],[5,'edenton','Edenton']
  ]],
  [3,1917,'Mediterranean','E class',[
    [4,'u27','U-27'],[5,'eclass','E class'],[4,'huszar','Huszár'],
    [5,'sloop','Flower sloop'],[4,'novara','Novara'],[5,'gaa','Gäa']
  ]],
  [0,1943,'North Atlantic','T class',[
    [4,'viic','Type VIIC'],[5,'tclass','T class'],[4,'z36','Type 1936A'],
    [5,'flower','Flower corvette'],[4,'river','River'],[5,'tribal','Tribal']
  ]],
  [1,1944,'Western Pacific','Gato class',[
    [4,'b1','Type B1'],[5,'gato','Gato'],[4,'essex','Essex'],
    [5,'casablanca','Casablanca'],[4,'cimarron','Cimarron'],[5,'lst','LST-1']
  ]]
]

for(const [region,year,sea,boat,choices] of eras){
  test(year+' Coastal drill saves retain transit keys, actors and Sable',()=>{
    for(const [seed,model,name,checksum] of choices){
      const mode=model?'transit-'+model:'offshore'
      const id=seed===4?'P5':'P6'
      const inputs=[[0,mode,0,'manual'],[0,'select',id]]
      const data=new Map()
      const storage={
        getItem:key=>data.get(key)??null,
        setItem:(key,value)=>data.set(key,value),
        removeItem:key=>data.delete(key)
      }
      if(checksum!==undefined){
        data.set('abyss.single.1',JSON.stringify([51,seed,12,inputs,checksum]))
      }else{
        const live=startEncounter(seed,false,0,true,mode,'manual')
        live.battle.wake.automatic=true
        live.battle.selected=id
        for(let i=0;i<12;i++){step(live);respond(live)}
        assert.ok(saveBattle(live,inputs,undefined,storage),mode)
      }
      const {state,raw,inputs:restored}=loadBattle(storage)
      assert.ok(state,mode)
      assert.deepEqual(restored,inputs)
      const {c,selected}=state.battle
      assert.equal(state.time,12)
      assert.equal(c.region,region,mode)
      assert.equal(regions[c.region].year,year)
      assert.equal(regions[c.region].name,sea)
      assert.equal(c.transit,model?mode:undefined)
      assert.equal(selected,id)
      assert.deepEqual(state.contacts.filter(v=>v.role==='Traffic').map(v=>v.id),[id])
      assert.equal(subjectName(state,id),model?name:'Transit')
      assert.equal(vesselFor(c,id).name,name)
      assert.equal(vesselFor(c,id).model,model??undefined)
      assert.equal(vesselFor(c,'Sable').name,boat)
      assert.equal(vesselFor(c,'Sable').model,undefined)
      assert.ok(saveBattle(state,restored,raw,storage),mode)
      assert.equal(storage.getItem('abyss.single.1'),raw)
    }
  })
}
