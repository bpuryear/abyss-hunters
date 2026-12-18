// Representative period exteriors for the public crossing. Dimensions are
// approximate art scale, independent of the ship's national or wartime role.
const hull=(model,name,nation,length,beam,kind='ship',year=1987,role=kind==='sub'?'Submarine':'Escort')=>({
  model,name,nation,length,beam,kind,year,role,shape:kind==='sub'?'sub':
    ({Carrier:'carrier',Tender:'cargo',Oiler:'tanker','Landing ship':'cargo'})[role]??'escort'
})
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
  // Keep the original 91-second lane occupation in recorded patrols.
  {...hull('ugra','Ugra','USSR',144.8,18.1,'ship',1987,'Tender'),crossingSeconds:91},
  hull('edenton','Edenton','US',86,15.2,'ship',1987,'Tug'),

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
const departures=new Map(navalRegister.map(v=>['transit-'+v.model,v]))
export const crossingHull=mode=>departures.get(mode)
