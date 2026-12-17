import test from 'node:test'
import assert from 'node:assert/strict'
import {startEncounter} from './planner.js'
import {regions,vesselFor} from './regions.js'
import {loadBattle,saveBattle} from './single-check.js'
import {step} from './sim.js'
import {respond} from './combat-watch.js'
import {subjectName} from './theatre-ui.js'

// Keep journal keys independent of register ordering and display names.
// The first 14 checksums come from 7e09d5f3. The other 26 were recorded on
// 9be23875 while the register still offered 38 choices. Keep the original
// values independent of the current build so that a changed replay fails.
const eras=[
  [2,1987,'Norwegian Sea','Trafalgar',[
    [4,null,'Invincible',610870819],[5,null,'Iowa',734592649],
    [4,'losangeles','Los Angeles',2390772626],[5,'sturgeon','Sturgeon',3396726358],
    [4,'swiftsure','Swiftsure',1889004955],[5,'foxtrot','Foxtrot',1339253129],
    [4,'tango','Tango',1044268478],[5,'oscar','Oscar I',1519875309],
    [4,'perry','Oliver Hazard Perry',1839379687],[5,'spruance','Spruance',982310510],
    [4,'type42','Type 42',3320454905],[5,'type22','Type 22',175505373],
    [4,'udaloy','Udaloy I',2136730207],[5,'sovremenny','Sovremenny',711508279],
    [4,'alfa','Alfa',3460417919],[5,'kilo','Kilo',1966408258],[4,'typhoon','Typhoon',3361946158],[5,'resolution','Resolution',3402199263],
    [4,'emory','Emory S. Land',3248729555],[5,'yellowstone','Yellowstone',3984706990],[4,'ugra','Ugra',388088060],[5,'edenton','Edenton',2387869340]
  ]],
  [3,1917,'Mediterranean','E class',[
    [4,'u27','U-27',2068846817],[5,'eclass','E class',3168123450],[4,'huszar','Huszár',1744679064],
    [5,'sloop','Flower sloop',487778756],[4,'novara','Novara',2797853314],[5,'gaa','Gäa',1279295796]
  ]],
  [0,1943,'North Atlantic','T class',[
    [4,'viic','Type VIIC',3590261480],[5,'tclass','T class',3308317869],[4,'z36','Type 1936A',1861190164],
    [5,'flower','Flower corvette',2278740652],[4,'river','River',3421514159],[5,'tribal','Tribal',2035274669]
  ]],
  [1,1944,'Western Pacific','Gato class',[
    [4,'b1','Type B1',2562823356],[5,'gato','Gato',1047745014],[4,'essex','Essex',1240700537],
    [5,'casablanca','Casablanca',4275732318],[4,'cimarron','Cimarron',4108963898],[5,'lst','LST-1',667483912]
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
      const legacy=JSON.stringify([51,seed,12,inputs,checksum])
      const live=startEncounter(seed,false,0,true,mode,'manual')
      live.battle.wake.automatic=true
      live.battle.selected=id
      for(let i=0;i<12;i++){step(live);respond(live)}
      assert.ok(saveBattle(live,inputs,undefined,storage),mode)
      assert.equal(data.get('abyss.single.1'),legacy,mode)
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
