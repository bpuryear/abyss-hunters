// Representative period exteriors for the public crossing. Dimensions are
// approximate art scale, independent of the ship's national or wartime role.
const hull=(model,name,nation,length,beam,kind='ship',year=1987,role=kind==='sub'?'Submarine':'Escort')=>({
  model,name,nation,length,beam,kind,year,role,shape:kind==='sub'?'sub':
    ({Carrier:'carrier',Support:'cargo',Survey:'cargo',Tender:'cargo',Oiler:'tanker','Landing ship':'cargo'})[role]??'escort'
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
  hull('adams','Charles F. Adams','US',133.2,14.3,'ship',1987,'Escort'),
]
export const waveThree=[
  hull('permit','Permit','US',84.9,9.65,'sub',1987,'Submarine'),
  hull('skipjack','Skipjack','US',76.8,9.65,'sub',1987,'Submarine'),
  hull('franklin','Benjamin Franklin','US',129.5,10.1,'sub',1987,'Submarine'),
  hull('lafayette','Lafayette','US',129.5,10.1,'sub',1987,'Submarine'),
  hull('madison','James Madison','US',129.5,10.1,'sub',1987,'Submarine'),
  hull('valiant','Valiant','UK',87,10.13,'sub',1987,'Submarine'),
  hull('churchill','Churchill','UK',86.9,10.1,'sub',1987,'Submarine'),
  hull('porpoise','Porpoise','UK',88.5,8.08,'sub',1987,'Submarine'),
  hull('romeo','Romeo','USSR',76.6,6.7,'sub',1987,'Submarine'),
  hull('whiskey','Whiskey','USSR',76,6.3,'sub',1987,'Submarine'),
  hull('golf','Golf','USSR',98.4,8.2,'sub',1987,'Submarine'),
  hull('delta3','Delta III','USSR',155,11.7,'sub',1987,'Submarine'),
  hull('yankee','Yankee','USSR',132,11.6,'sub',1987,'Submarine'),
  hull('charlie','Charlie I','USSR',94,9.9,'sub',1987,'Submarine'),
  hull('echo2','Echo II','USSR',115.4,9.3,'sub',1987,'Submarine'),
  hull('november','November','USSR',107.4,7.9,'sub',1987,'Submarine'),
  hull('juliett','Juliett','USSR',85.9,9.7,'sub',1987,'Submarine'),
  hull('sacramento','Sacramento','US',241.3,32.6,'ship',1987,'Support'),
  hull('wichita','Wichita','US',200.9,29.3,'ship',1987,'Oiler'),
  hull('mars','Mars','US',177,24.1,'ship',1987,'Support'),
  hull('kilauea','Kilauea','US',171.9,24.7,'ship',1987,'Support'),
  hull('spear','L. Y. Spear','US',196.3,25.9,'ship',1987,'Tender'),
  hull('algol','Algol','US',288.4,32.3,'ship',1987,'Support'),
  hull('rover','Rover','UK',140.6,19.2,'ship',1987,'Oiler'),
  hull('olna','Ol (Olna)','UK',195.1,25.6,'ship',1987,'Oiler'),
]
export const waveFour=[
  hull('tide','Tide (Tidespring)','UK',177.7,21.6,'ship',1987,'Oiler'),
  hull('regent','Regent','UK',195.1,23.5,'ship',1987,'Support'),
  hull('hecla','Hecla','UK',79,15.4,'ship',1987,'Survey')
]
export const auxiliaryDecks=[
  hull('amur','Amur','USSR',121.7,17,'ship',1987,'Support'),
  hull('dubna','Dubna','USSR',130.2,17,'ship',1987,'Oiler'),
  hull('tarawa','Tarawa','US',249.94,32.31,'ship',1987,'Carrier'),
  hull('iwojima','Iwo Jima','US',180.44,25.6,'ship',1987,'Carrier'),
  hull('newport','Newport','US',159.11,21.34,'ship',1987,'Landing ship')
]
// These exports package the hull and its working deck together.
export const norwegianPair=[
  hull('narvik','Narvik','Norway',96.6,11,'ship',1987,'Frigate'),
  hull('nordkapp','Nordkapp','Norway',105,14.6,'ship',1987,'Patrol')
]
export const atlanticStudies=[
  hull('whidbey','Whidbey Island','US',185.8,25.6,'ship',1987,'Landing ship'),
  hull('blackswan','Black Swan','UK',91.3,11.43,'ship',1943,'Sloop'),
  hull('bogue','Bogue','US',151,21.2,'ship',1943,'Carrier'),
  hull('u175','U-175','Germany',76.76,6.76,'sub',1943)
]
export const pacificStudies=[
  hull('fletcher','Fletcher','US',114.76,12.09,'ship',1944,'Destroyer'),
  hull('enterprise','Enterprise','US',251.4,33.4,'ship',1944,'Carrier'),
  hull('yamato','Yamato','Japan',263,38.9,'ship',1944,'Battleship')
]
export const mediterraneanStudies=[
  hull('cavour','Conte di Cavour','Italy',176.1,28,'ship',1917,'Battleship'),
  hull('courbet','Courbet','France',166,27,'ship',1917,'Battleship'),
  hull('tegetthoff','Tegetthoff','Austria-Hungary',152.2,27.3,'ship',1917,'Battleship')
]
export const europeanStudies=[
  hull('kortenaer','Kortenaer','Netherlands',130.5,14.6,'ship',1987,'Frigate'),
  hull('bremen','Bremen','West Germany',130.5,14.6,'ship',1987,'Frigate'),
  hull('tromp','Tromp','Netherlands',138,14.8,'ship',1987,'Frigate'),
  hull('suffren','Suffren','France',158,15.5,'ship',1987,'Frigate'),
  hull('fearless','Fearless','UK',158.5,24.4,'ship',1987,'Landing ship')
]
export const coastalStudies=[
  hull('kobben','Kobben','Norway',45.2,4.7,'sub'),
  hull('type206','Type 206','West Germany',48.6,4.6,'sub'),
  hull('zwaardvis','Zwaardvis','Netherlands',66.9,8.4,'sub')
]
export const canadianStudies=[
  hull('iroquois','Iroquois','Canada',129.8,15.2),
  hull('annapolis','Annapolis','Canada',113.1,12.8),
  hull('stlaurent','St. Laurent','Canada',112.8,12.8),
  hull('restigouche','Restigouche','Canada',112.8,12.8),
  hull('protecteur','Protecteur','Canada',171.9,23.2,'ship',1987,'Oiler')
]
export const northernStudies=[
  hull('skram','Peder Skram','Denmark',112.65,12),
  hull('juel','Niels Juel','Denmark',84,10.3),
  hull('wielingen','Wielingen','Belgium',106.38,12.3),
  hull('hamburg','Hamburg','West Germany',133.7,13.4,'ship',1987,'Destroyer'),
  hull('zuiderkruis','Zuiderkruis','Netherlands',170.5,20.2,'ship',1987,'Oiler')
]
export const frenchStudies=[
  hull('daphne','Daphné','France',57.8,6.74,'sub'),
  hull('agosta','Agosta','France',67.6,6.8,'sub'),
  hull('rubis','Rubis','France',72.1,7.6,'sub'),
  hull('redoutable','Le Redoutable','France',128.7,10.6,'sub')
]
export const frenchSurface=[
  hull('jeanne','Jeanne d’Arc','France',181.38,24,'ship',1987,'Cruiser'),
  hull('tourville','Tourville','France',152.75,15.8,'ship',1987,'Frigate'),
  hull('leygues','Georges Leygues','France',139,14,'ship',1987,'Frigate'),
  hull('durance','Durance','France',157.2,21.2,'ship',1987,'Oiler')
]
export const northernPatrol=[
  hull('castle','Castle','UK',81,11.5,'ship',1987,'Patrol'),
  hull('island','Island','UK',59.55,11.35,'ship',1987,'Patrol'),
  hull('hunt','Hunt','UK',60,9.8,'ship',1987,'Coastal'),
  hull('hvid','Hvidbjørnen','Denmark',72.8,11.5,'ship',1987,'Frigate'),
  hull('agdlek','Agdlek','Denmark',31.4,7.7,'ship',1987,'Patrol')
]
export const northernSubs=[
  hull('sierra','Sierra I','USSR',107,12.3,'sub'),
  hull('akula','Akula','USSR',110.3,13.6,'sub')
]
export const waveSixSurface=[
  hull('clemenceau','Clemenceau','France',265,32,'ship',1987,'Carrier'),
  hull('slava','Slava','USSR',186.4,20.8,'ship',1987,'Cruiser'),
  hull('ouragan','Ouragan','France',149,21.5,'ship',1987,'Landing ship'),
  hull('estienne','D’Estienne d’Orves','France',80.5,10.3),
  hull('descubierta','Descubierta','Spain',88.9,10.4,'ship',1987,'Corvette')
]
export const portugueseStudies=[
  hull('belo','João Belo','Portugal',102.7,11.8,'ship',1987,'Frigate'),
  hull('coutinho','João Coutinho','Portugal',81,10.3,'ship',1987,'Corvette'),
  hull('cacine','Cacine','Portugal',44,7.7,'ship',1987,'Patrol'),
  hull('gabriel','São Gabriel','Portugal',146,18.3,'ship',1987,'Oiler')
]
export const supportStudies=[
  hull('kaiser','Henry J. Kaiser','US',206.5,29.7,'ship',1987,'Oiler'),
  hull('sliva','Sliva','USSR',69.2,15.4,'ship',1987,'Tug')
]
export const coastalSix=[
  hull('tarantul','Tarantul','USSR',56.1,10.2,'ship',1987,'Fast craft'),
  hull('osa','Osa','USSR',38.6,7.64,'ship',1987,'Fast craft'),
  hull('nanuchka','Nanuchka','USSR',59.3,11.8,'ship',1987,'Corvette'),
  hull('zhuk','Zhuk','USSR',23.8,5,'ship',1987,'Patrol'),
  hull('stenka','Stenka','USSR',39.7,7.64,'ship',1987,'Patrol'),
  hull('turya','Turya','USSR',39.8,7.6,'ship',1987,'Hydrofoil')
]
export const balticDecks=[
  hull('parchim','Parchim I','East Germany',75.2,9.78),
  hull('koni','Koni','East Germany',96.4,12.6),
  hull('kondor','Kondor','East Germany',56.7,7.78,'ship',1987,'Coastal'),
  hull('frosch','Frosch I','East Germany',98,11.1,'ship',1987,'Landing ship'),
  hull('polnocny','Północny','Poland',73,9.5,'ship',1987,'Landing ship'),
  hull('piast','Piast','Poland',73.4,12,'ship',1987,'Support')
]
export const balticNorth=[
  hull('nacken','Näcken','Sweden',49.5,5.7,'sub'),
  hull('vastergotland','Västergötland','Sweden',48.5,6.1,'sub'),
  hull('stockholm','Stockholm','Sweden',50,7.5,'ship',1987,'Coastal'),
  hull('norrkoping','Norrköping','Sweden',43.6,7.1,'ship',1987,'Coastal'),
  hull('atle','Atle','Sweden',104.6,23.8,'ship',1987,'Support'),
  hull('helsinki','Helsinki','Finland',45,8.9,'ship',1987,'Coastal'),
  hull('turunmaa','Turunmaa','Finland',74.1,7.8,'ship',1987,'Coastal'),
  hull('pohjanmaa','Pohjanmaa','Finland',78.2,11.5,'ship',1987,'Coastal'),
  hull('wodnik','Wodnik','Poland',72.2,11.9,'ship',1987,'Support'),
  hull('p206f','Project 206F','Poland',58.2,7.72,'ship',1987,'Coastal')
]
export const yardShips=[...waveThree,...waveFour,...auxiliaryDecks,...norwegianPair,...atlanticStudies,...pacificStudies,...mediterraneanStudies,...europeanStudies,...coastalStudies,...canadianStudies,...northernStudies,...frenchStudies,...frenchSurface,...northernPatrol,...northernSubs,...waveSixSurface,...portugueseStudies,...supportStudies,...coastalSix,...balticDecks,...balticNorth]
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
  ...yardShips,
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
