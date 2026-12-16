// Kestrel's aft well. Metres above the waterline, bow at -Z.
export function launchDeck({block,pole,quad}){
  const steel=0x99b1b0, frame=0x446469, ivory=0xeee4c9
  const timber=[0xb77a46,0xd19a60,0xc68b51]
  for(const s of [-1,1]){
    // Inboard-facing seats on transverse bearers with a single back board.
    for(const z of [1.95,3.24,4.53]){
      block(frame,s*.99,1.08,z,.51,.39,.095)
      block(steel,s*1.25,1.08,z,.056,1.02,.056)
    }
    timber.forEach((color,i)=>block(color,s*(.81+.16*i),1.47,3.24,.145,.055,2.96))
    block(timber[0],s*1.20,1.76,3.24,.055,.16,2.96)
    pole(ivory,[s*1.25,2.10,1.85],[s*1.25,2.10,4.63],.034)
  }

  // Port lifebuoy against the back board. Four reflective tape bands.
  function rim(i,j){
    const angle=(i+.5)*Math.PI/8, section=j*Math.PI/3
    const radius=.269+.076*Math.sin(section)
    return [-1.10+.076*Math.cos(section),1.91+radius*Math.cos(angle),3.24+radius*Math.sin(angle)]
  }
  for(let i=0;i<16;i++){
    const color=i%4===3?ivory:0xff6021
    for(let j=0;j<6;j++)quad(color,rim(i,j),rim(i,j+1),rim(i+1,j+1),rim(i+1,j))
  }

  // Small lidded locker and brass catch aft of the starboard bench.
  block(frame,.88,1.08,5.15,.52,.35,.62)
  block(steel,.88,1.43,5.15,.56,.064,.66)
  block(0xd4a24a,.601,1.36,5.15,.04,.115,.088)
}
