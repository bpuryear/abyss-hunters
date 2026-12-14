// Broadside recognition plates. Every hull fits the print area independently.
// The backdrop is transparent. Narrow paper-coloured strokes suggest drypoint.
export function profile(unit,year) {
  const ink='#202828', paper='#e5ddc9', wash='#68716a'
  const shape=unit.shape || unit.kind
  const early=year<1950
  const marks=[]
  function path(d,fill=ink,stroke='none',width=.8) {
    marks.push(`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`)
  }
  const line=(d,color=ink,w=.8)=>path(d,'none',color,w)
  const box=(x,y,w,h,color=ink)=>path(`M${x} ${y}h${w}v${h}h-${w}Z`,color)
  const repeat=(n,draw)=>{for(let i=0;i<n;i++)draw(i)}
  function ports(x,y,n,p=9,w=2.6){
    repeat(n,i=>box(x+i*p,y,w,2,paper))
  }
  function rail(x,y,w){
    line(`M${x} ${y-4}h${w}M${x} ${y-2}h${w}`,ink,.55)
    repeat(Math.floor(w/6)+1,i=>box(x+i*6,y-4,.65,4))
  }
  function mast(x,y,h,flag=false){
    line(`M${x-25} ${y}l25 -${h-8} 24 ${h-8}M${x-13} ${y}l13 -${h-21}`,ink,.6)
    path(`M${x-2} ${y}l1.6 -${h}h1L${x+2} ${y}Z`)
    box(x-10,y-h+12,20,1.7)
    box(x-6,y-h+6,12,1)
    if(flag) path(`M${x} ${y-h}l15 2 -5 2 5 3 -15 -2Z`)
  }
  function stack(x,y,w,h){
    path(`M${x} ${y}l5 -${h}h${w}l-5 ${h}Z`)
    line(`M${x+4} ${y-h+6}h${w}M${x+4} ${y-h+9}h${w}`,paper,1.6)
    repeat(4,i=>line(`M${x+6+i*2} ${y-h+11}l-3 ${h-14}`,wash))
  }
  function house(x,y,w,levels){
    for(let i=0;i<levels;i++){
      const left=x+i*4, top=y-(i+1)*9, span=w-8*i
      box(left,top,span,10)
      box(left-2,top-1,span+4,1.7)
      ports(left+4,top+3,Math.floor((span-3)/7),7,i===levels-1?4:2)
      box(left,top+7,span,.7,wash)
    }
    rail(x+levels*4,y-levels*9-1,w-levels*8)
  }
  function hull(){
    path('M22 76 Q65 86 135 85 H545 L596 82 L585 106 L566 115 H66 L43 109 Z')
    line('M31 84 Q84 91 145 90 H584 M46 106 H583 M66 112 H564',wash,1.1)
    repeat(30,i=>line(`M${61+i*17} 91v14m0 2v4`,wash,.6))
    ports(57,94,10,8,2)
    ports(494,94,10,8,2)
    line('M41 89l6 3m-5-5 6 3',paper,1.5)
    rail(112,85,429)
    repeat(5,i=>box(520+i*12,80,4,5))
  }
  if(shape==='site'){
    path('M14 113L55 104 82 105 94 95 128 96 150 84 211 87 250 98 323 101 347 95 522 95 541 103 600 111 605 115H14Z')
    path('M129 92L139 40H159L169 92Z M132 40V36H166V40Z M135 27L149 16 163 27Z')
    box(137,27,24,10)
    ports(139,29,4,5,3)
    line('M138 53h22M136 59h25M134 71h30',paper,3)
    rail(132,36,34)
    repeat(4,i=>{
      const x=282+i*56
      path(`M${x} 104v-30l26 -12 26 12v30Z`)
      ports(x+4,79,6,8,4)
      repeat(8,j=>box(x+j*6+4,86,.8,9,wash))
    })
    stack(373,72,10,48);stack(401,73,10,39)
    mast(226,95,57,true)
    line('M228 46Q269 80 323 58 M323 58v17')
    repeat(26,i=>line(`M${73+i*18} 105l-8 6`,wash))
  } else if(shape==='sub'){
    const classic=year<1970
    path(classic?'M19 81Q83 87 121 75L380 75Q515 84 594 98L568 104Q462 116 296 117H116Q42 117 19 81Z':
      'M19 91C22 64 74 64 130 64H370C466 65 527 78 600 91Q501 111 369 116H106Q21 116 19 91Z')
    path(classic?'M173 76L186 69H205V45L216 40H254L263 60 298 78Z':
      'M178 68Q199 64 200 33Q201 28 210 28H251L268 64 293 69Z')
    if(classic){rail(78,79,101);rail(277,77,115);rail(206,41,50)}
    box(219,16,2,30);box(230,21,1.5,20)
    ports(210,classic?48:33,5,7,3.5)
    line('M205 58h46M212 54v-8h12v8z',wash)
    path('M504 81L536 57H547L543 88ZM509 103L542 121H550L544 98Z')
    line('M39 97Q104 104 250 103T544 96 M90 110Q257 117 447 107',wash)
    repeat(26,i=>line(`M${66+i*16} 84q-3 7 0 15m0 4 1 4`,wash,.6))
    if(classic) ports(61,85,50,8,4)
    else line('M45 76Q77 70 126 70H191M276 70H367Q428 71 474 76',paper,.65)
  } else {
    hull()
    if(shape==='liner'){
      house(90,85,414,3);house(124,58,305,2)
      for(const x of [201,278,355]) stack(x,40,28,26)
      mast(99,85,59,true);mast(508,85,56)
      line('M99 31Q284 59 508 34')
      repeat(8,i=>path(`M${149+i*42} 55h33l-5 5h-22Z`,paper,ink))
    } else if(shape==='escort'||shape==='capital'){
      const large=shape==='capital'
      house(large?123:135,85,large?354:299,2)
      house(164,67,105,3);mast(222,40,32,true)
      stack(290,67,34,35)
      if(large){stack(356,67,33,33);house(410,67,56,2)}
      mast(large?440:398,large?49:67,40)
      line(`M222 14Q292 33 ${large?'440 15':'398 34'}`)
      if(!large)line('M117 88l-16 23m22-23-16 23',paper,3)
      else repeat(4,i=>box(66+i*133,80,33,6))
    } else if(shape==='carrier'){
      path('M12 63H607L593 74H564L553 88H70L54 76H29Z')
      line('M16 66H602M50 71H575',wash,1.4)
      repeat(16,i=>line(`M${68+i*31} 74l9 9h16V74Z`,wash,1))
      house(258,63,139,2);house(274,45,65,1)
      stack(346,45,25,24);mast(313,36,29,true)
    } else {
      house(423,85,102,early?3:4)
      stack(483,early?58:49,23,27);mast(451,early?58:49,39,true)
      if(shape==='tanker'){
        box(90,74,317,2);rail(90,74,315)
        repeat(10,i=>{box(94+i*31,75,3,10);box(100+i*31,81,19,4)})
        mast(115,85,38)
      } else {
        for(const x of [103,247,384]){
          mast(x,85,59)
          line(`M${x} 31l46 29 -46 22 -42 -27Z`)
          line(`M${x-42} 55l42 27 46 -22`,ink,2.2)
        }
        line('M103 29Q172 49 247 29Q322 50 384 29')
        for(const x of [138,279]) box(x,76,83,9)
      }
    }
  }
  line('M9 115H611 M26 118H119M486 118H599M177 119H450M97 122H287M371 123H512',ink,.78)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 620 140" aria-hidden="true">${marks.join('')}</svg>`
}
