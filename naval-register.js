// Representative period exteriors for the public crossing. Dimensions are
// approximate art scale, independent of the ship's national or wartime role.
const hull=(model,name,nation,length,beam,kind='ship',year=1987,role=kind==='sub'?'Submarine':'Escort')=>({
  model,name,nation,length,beam,kind,year,role,shape:kind==='sub'?'sub':
    ({Carrier:'carrier',Tender:'cargo',Oiler:'tanker','Landing ship':'cargo'})[role]??'escort'
})
export const waveTwo=[
  hull('nimitz','Nimitz','US',333,40.8,'ship',1987,'Carrier'),
  hull('forrestal','Forrestal','US',325,39.4,'ship',1987,'Carrier'),
  hull('kittyhawk','Kitty Hawk','US',323.8,39.6,'ship',1987,'Carrier'),
  hull('kiev','Kiev','USSR',273,31,'ship',1987,'Carrier'),
  hull('kirov','Kirov','USSR',252,28.5,'ship',1987,'Cruiser'),
  hull('kresta1','Kresta I','USSR',156.5,17,'ship',1987,'Cruiser'),
  hull('kresta2','Kresta II','USSR',158.5,16.9,'ship',1987,'Cruiser'),
  hull('kynda','Kynda','USSR',142.7,15.8,'ship',1987,'Cruiser'),
  hull('ticonderoga','Ticonderoga','US',173,16.8,'ship',1987,'Cruiser'),
  hull('longbeach','Long Beach','US',219.8,22.3,'ship',1987,'Cruiser'),
  hull('belknap','Belknap','US',166.7,16.8,'ship',1987,'Cruiser'),
  hull('leahy','Leahy','US',162.5,16.2,'ship',1987,'Cruiser'),
  hull('virginia','Virginia','US',178,19.2,'ship',1987,'Cruiser'),
  hull('california','California','US',181.7,18.6,'ship',1987,'Cruiser'),
  hull('leander','Leander','UK',113.4,13.1,'ship',1987,'Escort'),
  hull('type21','Type 21','UK',117,12.7,'ship',1987,'Escort'),
  hull('bristol','Bristol','UK',154.5,16.8,'ship',1987,'Escort'),
  hull('kashin','Kashin','USSR',144,15.8,'ship',1987,'Escort'),
  hull('grisha','Grisha III','USSR',71.2,10.15,'ship',1987,'Escort'),
  hull('petya','Petya','USSR',81.8,9.2,'ship',1987,'Escort'),
  hull('kidd','Kidd','US',171.6,16.8,'ship',1987,'Escort'),
  hull('knox','Knox','US',133.5,14.25,'ship',1987,'Escort'),
  hull('garcia','Garcia','US',126.3,13.5,'ship',1987,'Escort'),
  hull('brooke','Brooke','US',126.3,13.5,'ship',1987,'Escort'),
  hull('rommel','Rommel D187','West Germany',133.2,14.3),
  hull('adams','Charles F. Adams','US',133.2,14.3,'ship',1987,'Escort'),
]
export const navalRegister=[
  hull('losangeles','Los Angeles','US',110,10,'sub'),
  hull('sturgeon','Sturgeon','US',89,9.7,'sub'),
  hull('swiftsure','Swiftsure','UK',82.9,9.8,'sub'),
  hull('foxtrot','Foxtrot','USSR',91.3,7.5,'sub'),
  hull('tango','Tango','USSR',90.2,9.1,'sub'),
  hull('oscar','Oscar I','USSR',143,18.2,'sub'),
  hull('perry','Oliver Hazard Perry','US',135.6,13.7),
  hull('spruance','Spruance','US',171.6,16.8),
  hull('type42','Type 42','UK',125,14.3),
  hull('type22','Type 22','UK',131,14.8),
  hull('udaloy','Udaloy I','USSR',163,19.3),
  hull('sovremenny','Sovremenny','USSR',156,17.3),
  hull('alfa','Alfa','USSR',81.4,9.5,'sub'),
  hull('kilo','Kilo','USSR',72.6,9.9,'sub'),
  hull('typhoon','Typhoon','USSR',175,23,'sub'),
  hull('resolution','Resolution','UK',129.5,10.1,'sub'),
  hull('emory','Emory S. Land','US',196.3,25.9,'ship',1987,'Tender'),
  hull('yellowstone','Yellowstone','US',196.3,25.9,'ship',1987,'Tender'),
  hull('ugra','Ugra','USSR',188.6,24.8,'ship',1987,'Tender'),
  hull('edenton','Edenton','US',86,15.2,'ship',1987,'Tug'),

  ...waveTwo,
  hull('u27','U-27','Austria-Hungary',37,4,'sub',1917),
  hull('eclass','E class','UK',55,7,'sub',1917),
  hull('huszar','Huszár','Austria-Hungary',68,6,'ship',1917,'Destroyer'),
  hull('sloop','Flower sloop','UK',81,10,'ship',1917,'Sloop'),
  hull('novara','Novara','Austria-Hungary',130.64,12.79,'ship',1917,'Cruiser'),
  hull('gaa','Gäa','Austria-Hungary',120,16,'ship',1917,'Tender'),

  hull('viic','Type VIIC','Germany',67.1,6.2,'sub',1943),
  hull('tclass','T class','UK',84,7.8,'sub',1943),
  hull('z36','Type 1936A','Germany',127,12,'ship',1943,'Destroyer'),
  hull('flower','Flower corvette','Canada',62.5,10.1,'ship',1943,'Corvette'),
  hull('river','River','UK',91.8,11.2,'ship',1943,'Frigate'),
  hull('tribal','Tribal','UK',115,11.13,'ship',1943,'Destroyer'),

  hull('b1','Type B1','Japan',108.7,9.3,'sub',1944),
  hull('gato','Gato','US',95,8.3,'sub',1944),
  hull('essex','Essex','US',266,28.4,'ship',1944,'Carrier'),
  hull('casablanca','Casablanca','US',156.1,19.9,'ship',1944,'Carrier'),
  hull('cimarron','Cimarron','US',169,22.9,'ship',1944,'Oiler'),
  hull('lst','LST-1','US',100,15.2,'ship',1944,'Landing ship')
]
// Both earlier US tenders now share the wave-two cloth clip.
export const flaggedHulls=navalRegister.filter(h=>waveTwo.includes(h)||['emory','yellowstone','river','tribal','flower','z36','viic','tclass','gato','b1','essex','casablanca','cimarron','lst'].includes(h.model))
const departures=new Map(navalRegister.map(v=>['transit-'+v.model,v]))
export const crossingHull=mode=>departures.get(mode)
