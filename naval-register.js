// Representative 1980s exteriors for the public crossing. Dimensions are
// approximate art scale, independent of the ship's national or wartime role.
const hull=(model,name,nation,length,beam,kind='ship')=>({
  model,name,nation,length,beam,kind,shape:kind==='sub'?'sub':'escort'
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
  hull('sovremenny','Sovremenny','USSR',156,17.3)
]
const departures=new Map(navalRegister.map(v=>['transit-'+v.model,v]))
export const crossingHull=mode=>departures.get(mode)
