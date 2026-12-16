// Approximate art dimensions in metres. Resilience is an invented game value.
function row(name,nation,kind,length,beam,shape,resilience,caption,model){
  return {name,nation,kind,length,beam,shape,resilience,caption,...(model&&{model})}
}

export const wwii=[
  [
    row('Type VIIC','Germany','sub',67.1,6.2,'sub',2,'The first boats of this series entered service in 1940.','viic'),
    row('Dithmarschen class','Germany','ship',179,22,'tanker',2,'The former Dithmarschen later sailed under the American name Conecuh.'),
    row('Type 1936A','Germany','ship',127,12,'escort',1,'The original eight ships were built in Bremen.','z36'),
    row('T class','Britain','sub',84,7.8,'sub',2,'The Royal Navy built this class in three groups.'),
    row('Quayside storehouse','Germany','site',66,24,'site',1,'The German occupation of Norway lasted from 1940 to 1945.'),
    row('Liberty ship','United States','ship',134.6,17.3,'cargo',1,'The first Liberty ship was named Patrick Henry.'),
    row('Flower class','Canada','ship',62.5,10.1,'escort',2,'Canadian corvettes of this class often bore the names of towns.','flower'),
    row('Britannic class','Britain','ship',217,25,'liner',2,'Britannic and Georgic both carried troops during the war.'),
    row('King George V class','Britain','ship',227,31.4,'capital',3,'Five ships of this class joined the Royal Navy.'),
    row('Bismarck class','Germany','ship',251,36,'capital',3,'Tirpitz spent most of 1943 in Norway.')
  ],
  [
    row('Type B1','Japan','sub',108.7,9.3,'sub',2,'Twenty boats of this series were completed.','b1'),
    row('Type 1A freighter','Japan','ship',128,17.8,'cargo',2,'Japan introduced a series of standard merchant designs during the war.'),
    row('Matsu class','Japan','ship',100,9.4,'escort',1,'Matsu, the first ship of the class, was completed in 1944.'),
    row('Gato class','United States','sub',95,8.3,'sub',2,'The preserved USS Cobia belongs to this class.'),
    row('Island depot','Japan','site',54,20,'site',1,'Japan administered several former German island groups under a League of Nations mandate.'),
    row('Essex class','United States','ship',266,28.4,'carrier',3,'Hornet and Wasp both joined the fleet in 1943.','essex'),
    row('Iowa class','United States','ship',270.4,33,'capital',3,'New Jersey entered service in 1943.'),
    row('North Carolina class','United States','ship',222.1,33,'capital',3,'The two ships were named North Carolina and Washington.'),
    row('Cimarron class','United States','ship',169,22.9,'tanker',1,'The lead ship entered service in 1939.','cimarron'),
    row('Victory ship','United States','ship',138.8,18.9,'cargo',2,'The first Victory ship was named United Victory.')
  ]
]
