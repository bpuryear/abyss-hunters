// Fictional endurance budget. One update per simulation second.
export const newDrive=()=>({heat:0,cooldown:0,trips:0})
export function validDrive(d){
  return !!d&&Number.isFinite(d.heat)&&d.heat>=0&&d.heat<=100&&
    Number.isInteger(d.cooldown)&&d.cooldown>=0&&d.cooldown<=60&&
    Number.isInteger(d.trips)&&d.trips>=0&&d.trips<=10&&
    (d.cooldown?d.trips>0&&d.heat===100*d.cooldown/60:d.heat<100)
}
export function tickDrive(d,speed){
  if(d.cooldown){
    d.heat=100*--d.cooldown/60
    if(!d.cooldown)return 'Drive ready. Current speed order resumes.'
  }else{
    d.heat=Math.max(0,d.heat+(speed>16?(speed-16)*.5:-1.5))
    if(d.heat>=100){
      d.heat=100
      d.cooldown=60
      d.trips++
      return 'Drive overheated. Limited to 8 kn for 60 s.'
    }
  }
}
