import * as T from 'three'
import {closedAt} from './support.js'
import {waterLevel} from './integrity.js'

// Fictional stage set in local metres. The front wall is cut away at z=.8.
// Static parts share vertex buffers and each room owns its practical lighting.
export function createInterior(support=false){
  const root=new T.Group()
  root.userData.rooms=[]
  const oak=0x895737,steel=0x556365,dark=0x213038,iron=0x344349,black=0x121919,brass=0xc18c48
  const ivory=0xd3cbb2,red=0xad3825,teal=0x38736c,linen=0xada790,navy=0x34435a
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,12)
  const ring=new T.TorusGeometry(1,.13,5,16),ball=new T.SphereGeometry(1,10,8)
  const pos=new T.Vector3(),v=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3()
  const up=new T.Vector3(0,1,0),axis=new T.Vector3(),mat=new T.Matrix4(),norm=new T.Matrix3(),paint=new T.Color()
  for(let room=0;room<3;room++){
    const group=new T.Group()
    group.position.x=(room-1)*10
    group.name=(support?['Workshop','Quarters','Stores']:['Drive','Helm','Trim'])[room]
    root.add(group)
    root.userData.rooms.push(group)
    const buffers=[0,1].map(()=>({p:[],n:[],c:[],i:[]}))
    function part(g,col,x,y,z,w,h,d,rot,lit=false){
      const b=buffers[+lit],start=b.p.length/3
      mat.compose(pos.set(x,y,z),rot||q.identity(),s.set(w,h,d))
      norm.getNormalMatrix(mat)
      paint.set(col)
      for(let i=0;i<g.attributes.position.count;i++){
        v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(mat)
        b.p.push(v.x,v.y,v.z)
        // Lower corners and recesses collect soot and shadow.
        const ao=lit?1:Math.min(1,.6+.22*(v.z+2.5),.6+.43*(v.y+2.3),.64+.48*(5-Math.abs(v.x)))
        b.c.push(paint.r*ao,paint.g*ao,paint.b*ao)
        v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(norm)
        b.n.push(v.x,v.y,v.z)
      }
      for(const n of g.index.array)b.i.push(start+n)
    }
    const box=(c,x,y,z,w,h,d,angle=0)=>part(cube,c,x,y,z,w,h,d,q.setFromAxisAngle(axis.set(0,0,1),angle))
    const lamp=(c,x,y,z,w,h,d)=>part(cube,c,x,y,z,w,h,d,null,true)
    const orb=(c,x,y,z,w,h,d)=>part(ball,c,x,y,z,w,h,d)
    function pipe(c,r,a,b){
      axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
      const h=axis.length()
      part(tube,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,h,r,q.setFromUnitVectors(up,axis.normalize()))
    }
    const across=(c,r,a,b,y,z)=>pipe(c,r,[a,y,z],[b,y,z])
    const post=(c,r,x,a,b,z)=>pipe(c,r,[x,a,z],[x,b,z])
    const disk=(c,x,y,z,r,d)=>pipe(c,r,[x,y,z-d/2],[x,y,z+d/2])
    function gauge(x,y,z,r){
      disk(black,x,y,z,r,.11)
      disk(ivory,x,y,z+.065,r*.82,.035)
      box(red,x,y,z+.09,.027,r*1.25,.03,Math.sin(x*4+y*5))
    }
    function wheel(x,y,z,r){
      part(ring,red,x,y,z,r,r,r)
      for(const a of [0,1.047,2.094])box(red,x,y,z,r*2,.048,.05,a)
      disk(brass,x,y,z,r*.2,.12)
    }
    // Exposed frame ends, shell, overhead conduit and deck grating.
    box(iron,0,0,-2.4,10,5.4,.19)
    for(let i=0;i<8;i++){
      const x=(i-3.5)*1.22
      box(room===1?0x788686:0x7d8376,x,.05,-2.26,1.19,4.98,.11)
      box(steel,x-.59,.12,-2.12,.055,4.9,.19)
      for(const y of [-1.66,.08,1.82])disk(iron,x-.49,y,-2.18,.048,.062)
    }
    for(const sign of [-1,1]){
      box(dark,0,sign*2.7,-.79,9.99,.43,3.18)
      box(steel,0,sign*2.72,.82,9.98,.12,.09)
      box(iron,0,sign*2.43,-2.01,9.94,.42,.68)
      box(dark,sign*4.92,0,-.8,.15,5.73,3.33)
      box(steel,sign*4.92,0,.84,.095,5.46,.05)
      for(let i=-4;i<=4;i++)disk(linen,sign*4.92,i*.55,.886,.045,.033)
      box(iron,sign*4.52,2.17,-.73,1.01,.23,3,-sign*.76)
    }
    box(steel,0,-2.4,-.8,9.8,.2,3.18)
    for(let j=0;j<47;j++)box(iron,(j-23)*.205,-2.29,-.8,.162,.04,3.14)
    for(let j=-4;j<=4;j++){
      box(black,j,-2.72,.88,.82,.22,.06)
      box(iron,j,-2.77,.916,.76,.08,.025)
    }
    for(let k=0;k<4;k++){
      const z=-1.84+k*.48,r=k%2?.073:.123
      across([steel,brass,iron,ivory][k],r,-4.78,4.78,2.19,z)
      for(let i=-4;i<=4;i+=2)across(black,r+.035,i-.05,i+.05,2.19,z)
    }
    for(const x of [-2.85,0,2.85]){
      box(black,x,2.04,-.06,1.69,.22,.48)
      box(brass,x,1.93,-.06,1.51,.07,.41)
      lamp(0xffdf9e,x,1.84,-.06,1.4,.13,.31)
      for(const sign of [-1,1])box(iron,x+sign*.57,1.84,-.06,.036,.15,.33)
    }
    // Append the occupant last so a closed room can omit its triangles
    // without another draw call or a second mesh for hit testing.
    let occupant
    function sailor(...args){occupant=args}
    function buildSailor(x,z,coat,cap){
      for(const side of [-1,1]){
        post(navy,.122,x+side*.15,-2.17,-1.39,z)
        orb(black,x+side*.15,-2.17,z+.066,.137,.103,.215)
        pipe(coat,.118,[x+side*.22,-.86,z],[x+side*.32,-1.28,z+.12])
        pipe(coat,.097,[x+side*.32,-1.28,z+.12],[x+side*.14,-1.21,z+.29])
        orb(0xce936c,x+side*.13,-1.2,z+.29,.091,.1,.084)
      }
      orb(coat,x,-1.15,z,.327,.5,.235)
      post(iron,.264,x,-1.51,-1.42,z)
      orb(0xcd9876,x,-.563,z,.17,.235,.193)
      orb(cap,x,-.411,z,.209,.127,.211)
      box(cap,x-.06,-.435,z+.146,.35,.049,.27)
      box(creamTone,x-.04,-1.21,z+.34,.32,.205,.028,.12)
    }
    const creamTone=0xe3d6b2
    const walnut=0x57372c,denim=0x426077,ochre=0xb07d34
    if(support&&room===0){
      // Tool board with spanners, hammers, a coiled lead and inspection light.
      box(walnut,-1.57,.58,-1.99,5.98,2.34,.28)
      box(0x86634a,-1.57,.58,-1.81,5.75,2.12,.11)
      for(const y of [-.31,1.33])box(black,-1.57,y,-1.7,5.74,.08,.14)
      for(let i=0;i<6;i++){
        const x=-4.1+i*.45,y=.03+i*.096
        box(ivory,x,(1.04+y)*.5,-1.62,.073,1.04-y,.084)
        part(ring,ivory,x,y,-1.62,.084,.084,.084)
        box(steel,x,1.049,-1.62,.242,.092,.115)
        for(const sign of [-1,1])box(ivory,x+sign*.091,1.15,-1.62,.063,.159,.1,sign*-.21)
      }
      for(let i=0;i<2;i++){
        box(ochre,-1.24+i*.56,.52,-1.63,.084,1.06,.12)
        box(iron,-1.24+i*.56,1.08,-1.63,.46,.19,.168)
      }
      for(let i=0;i<3;i++)part(ring,i%2?black:red,.46,.64,-1.58+i*.03,.59-i*.126,.59-i*.126,.47)
      box(black,.94,.03,-1.56,.076,1.12,.072)
      box(steel,-1.54,-1.64,-1.17,6.05,1.32,1.69)
      for(const a of [-3.53,.45])for(let i=0;i<3;i++){
        const y=-1.19-.427*i
        box(teal,a,y,-.276,1.87,.382,.16)
        box(brass,a,y,-.17,.64,.063,.1)
      }
      box(black,-1.54,-1.65,-.29,1.78,1.21,.19)
      box(oak,-1.54,-.87,-1.11,6.19,.21,1.93)
      box(walnut,-1.54,-.917,-.142,6.19,.091,.053)
      post(iron,.38,-3.8,-.76,-.61,-.58)
      box(teal,-3.8,-.476,-.58,.88,.249,.48)
      for(const x of [-4.04,-3.5])box(steel,x,-.29,-.58,.187,.32,.5)
      across(ivory,.054,-4.45,-3.2,-.49,-.58)
      post(brass,.035,-4.41,-.76,-.23,-.58)
      for(const x of [-2.94,-2.67,-2.4]){
        post(iron,.115,x,-.76,-.413,-.94)
        post(creamTone,.12,x,-.678,-.486,-.94)
      }
      box(ivory,-.81,-.74,-.696,1.47,.04,.812)
      pipe(iron,.05,[.78,-.75,-.57],[1.01,.07,-.57])
      pipe(iron,.05,[1.01,.07,-.57],[.15,.386,-.57])
      orb(teal,.12,.357,-.57,.31,.215,.31)
      lamp(0xffdf8a,.12,.223,-.57,.56,.084,.52)
      sailor(-1.83,.36,denim,navy)
      // Tall parts cabinet with labelled cubbies and folded coveralls.
      box(dark,3.25,-.23,-1.21,2.63,4.12,1.52)
      for(let j=0;j<5;j++)for(let k=0;k<3;k++){
        const x=2.46+.789*k,y=1.34-j*.735
        box((j+k)%3?0x485e58:0x705144,x,y,-.39,.741,.686,.21)
        box(black,x,y-.139,-.246,.447,.068,.12)
        box(linen,x,y+.083,-.27,.433,.183,.05)
      }
      box(red,2.62,-1.95,.19,1.44,.66,.8)
      box(walnut,2.62,-1.91,.19,1.46,.07,.835)
      for(const x of [2.28,2.96])box(brass,x,-1.91,.62,.11,.186,.04)
      across(black,.046,2.41,2.83,-1.534,.19)
    }else if(support&&room===1){
      // Stacked bunks with personal books, folded blankets and end ladder.
      for(const x of [-4.48,-.67])post(steel,.064,x,-2.24,1.79,-.52)
      for(let j=0;j<3;j++){
        const y=-1.99+1.21*j
        box(iron,-2.57,y,-1.29,3.94,.126,1.55)
        box(creamTone,-2.57,y+.194,-1.29,3.77,.287,1.48)
        const quilt=[0x775448,denim,0x60705c][j]
        box(quilt,-2.059,y+.343,-1.263,2.68,.31,1.57)
        for(const x of [-3.16,-3.01])box(linen,x,y+.343,-1.263,.063,.327,1.58)
        orb(ivory,-3.939,y+.453,-1.277,.44,.17,.73)
        across(steel,.042,-4.47,-1.91,y+.64,-.46)
        post(steel,.04,-1.91,y,y+.64,-.46)
        lamp(0xffce78,-4.24,y+.899,-1.49,.338,.092,.27)
      }
      for(const x of [-1.44,-.782])post(oak,.061,x,-2.27,1.38,-.272)
      for(let i=0;i<7;i++)across(oak,.064,-1.45,-.78,-2.016+i*.49,-.276)
      // Wall clock, corkboard, family photographs, crockery and a shared table.
      disk(walnut,.448,.857,-1.807,.653,.25)
      disk(creamTone,.448,.857,-1.65,.56,.095)
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6
        box(iron,.448+Math.sin(a)*.456,.857+Math.cos(a)*.456,-1.584,.039,.108,.043,-a)
      }
      box(dark,.568,.994,-1.557,.053,.399,.048,-.73)
      box(dark,.274,.754,-1.551,.052,.415,.051,2.11)
      box(oak,2.3,.857,-1.877,1.945,1.609,.177)
      for(let i=0;i<3;i++){
        const x=1.696+.57*i,y=.841+Math.sin(i*2)*.256,a=.143*(1-i)
        box(creamTone,x,y,-1.742,.519,.744,.04,a)
        box(i===1?denim:iron,x,y+.056,-1.702,.413,.478,.04,a)
        disk(brass,x,y+.334,-1.666,.041,.036)
      }
      box(walnut,3.99,.695,-1.796,1.129,1.846,.42)
      for(let i=0;i<4;i++){
        const x=3.615+i*.247
        box([teal,0x943a2e,ochre,navy][i],x,1.041,-1.51,.211,.744,.421)
        box(ivory,x,1.245,-1.292,.218,.054,.028)
      }
      box(oak,2.14,-.952,-.72,4.24,.166,1.443)
      for(const x of [.43,3.86])post(iron,.105,x,-2.29,-1.01,-.79)
      for(const x of [.58,2.16,3.62]){
        post(ivory,.129,x,-.867,-.57,-.53)
        part(ring,ivory,x+.146,-.701,-.53,.074,.076,.074)
      }
      orb(steel,2.919,-.616,-.735,.318,.268,.324)
      part(ring,iron,2.919,-.377,-.735,.231,.267,.241)
      pipe(steel,.064,[2.71,-.594,-.735],[2.444,-.332,-.735])
      for(const x of [.79,3.243]){
        box(walnut,x,-1.54,.268,1.167,.184,.65)
        for(const a of [-.37,.37])post(iron,.051,x+a,-2.29,-1.61,.267)
      }
      sailor(1.46,-1.396,0x73513b,ivory)
    }else if(support){
      // Stencilled food boxes, a rack of small tins and tied cargo.
      function crate(x,y,z,w,h,d,col){
        box(col,x,y,z,w,h,d)
        const face=z+d*.5
        for(const sign of [-1,1]){
          box(walnut,x,y+sign*(h*.5-.055),face+.042,w,.108,.08)
          box(oak,x+sign*(w*.5-.064),y,face+.04,.116,h,.104)
        }
        box(ochre,x,y,face+.091,Math.hypot(w-.19,h-.19),.098,.079,Math.atan2(h-.19,w-.19))
        box(creamTone,x+.19,y+.084,face+.147,.394,.236,.042)
        box(iron,x+.19,y+.084,face+.175,.217,.047,.019)
      }
      for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)
        crate(-3.921+i*1.562,-1.654+j*1.302,-1.24,1.536,1.28,1.728,[oak,0x986636,0x907356][(j+i)%3])
      for(let j=0;j<4;j++){
        const y=-2.13+j*.941
        box(steel,2.611,y,-1.48,3.9,.11,1.322)
        for(let k=0;k<8;k++){
          const x=.986+k*.46,c=[0x943a2e,teal,denim,ochre][(j+Math.floor(k/3))%4]
          post(c,.379,x,y+.061,y+.741,-1.203)
          post(ivory,.386,x,y+.251,y+.441,-1.203)
          post(steel,.401,x,y+.737,y+.791,-1.203)
        }
        across(iron,.038,.675,4.56,y+.197,-.769)
      }
      for(const x of [.681,2.603,4.531])post(steel,.068,x,-2.284,1.647,-.783)
      for(let k=0;k<4;k++){
        const x=2.135+k*.639
        orb(linen,x,-1.831,.057,.362,.496,.485)
        post(oak,.18,x,-1.421,-1.34,.059)
        orb(creamTone,x,-1.285,.057,.163,.127,.176)
      }
      for(let j=0;j<3;j++)part(ring,linen,-.072,.968,-1.668+j*.077,.63-j*.12,.679-j*.115,.57)
      sailor(.479,.259,teal,navy)
    }else if(room===0){
      // Two heavy cast housings on shared beds with flanged joints.
      box(black,-.18,-2.09,-.81,8.71,.36,2.13)
      for(const x of [-2.55,1.48]){
        for(const sign of [-1,1]){
          box(iron,x+sign*1.06,-1.6,-.86,.54,.86,1.92)
          across(steel,1.01,x+sign*1.33-.08,x+sign*1.33+.08,-.87,-.85)
        }
        across(teal,.94,x-1.35,x+1.35,-.87,-.85)
        for(let i=-4;i<=4;i++)across(0x315a56,.989,x+i*.262-.04,x+i*.262+.04,-.87,-.85)
        box(teal,x,.16,-.88,2.38,.61,1.44)
        box(iron,x,.49,-.88,2.54,.09,1.55)
        for(let k=-1;k<=1;k++){
          const a=x+k*.775
          box(0x537f73,a,.67,-.88,.675,.29,1.2)
          gauge(a,.174,-.114,.215)
          post(brass,.086,a,.81,1.41,-.97)
        }
        across(0x956134,.164,x-1.34,x+1.34,1.42,-.97)
        box(iron,x,-.85,.163,1.08,.35,.07)
        box(brass,x,-.85,.201,.85,.17,.02)
      }
      across(steel,.35,-1.3,.14,-.87,-.85)
      for(let i=0;i<3;i++)post([brass,ivory,red][i],.143,3.43+i*.39,-2.24,2.13,-1.5)
      wheel(3.86,.68,-1.15,.43)
      sailor(3.54,.22,0x455767,navy)
      for(const x of [-4.32,-.52,2.83])post(brass,.051,x,-2.3,-1.02,.56)
      for(const y of [-1.06,-1.62])across(brass,.043,-4.32,2.83,y,.56)
    }else if(room===1){
      for(const sign of [-1,1]){
        const x=sign*2.94
        box(dark,x,-.26,-1.72,3.31,3.84,.85)
        box(0x486665,x,.63,-1.2,3.14,1.81,.22)
        for(let i=-2;i<=2;i++){
          gauge(x+i*.56,.94,-1.066,.231)
          for(let j=0;j<3;j++){
            lamp([0xcf7636,0x96d7a9,0xffd277][(i+j+3)%3],x+i*.56+j*.123-.12,.462,-1.063,.084,.088,.032)
            box(black,x+i*.56+j*.123-.12,.19,-1.06,.064,.13,.1)
          }
        }
        box(steel,x,-1.39,-1.01,3.38,1.76,1.39)
        box(black,x,-.494,-.96,3.56,.144,1.65)
        for(const a of [-1,0,1]){
          box(iron,x+a,-1.38,-.281,.94,1.51,.073)
          for(let j=0;j<6;j++)box(black,x+a,-1.9+j*.082,-.234,.66,.038,.022)
          box(brass,x+a,-.87,-.2,.35,.049,.075)
        }
        for(let j=0;j<3;j++)box(creamTone,x+j*.12,-.395+j*.022,-.795,.87,.022,.61)
      }
      disk(iron,0,.48,-1.76,1.12,.96)
      disk(brass,0,.48,-1.24,.985,.12)
      disk(black,0,.48,-1.163,.9,.04)
      disk(0x537584,0,.48,-1.135,.82,.03)
      for(const a of [-.34,.34])box(iron,a,.48,-1.098,.064,1.49,.08)
      box(iron,0,.47,-1.09,1.78,.056,.075)
      box(oak,0,-.98,-.33,2.4,.15,1.19)
      for(const x of [-.88,.88])post(iron,.08,x,-2.26,-.97,-.3)
      box(ivory,0,-.893,-.33,1.56,.029,.88)
      sailor(-1.67,.29,navy,ivory)
      orb(0x665649,2.9,-1.45,.12,.39,.118,.36)
      post(steel,.084,2.9,-2.23,-1.45,.12)
      post(iron,.32,2.9,-2.29,-2.19,.12)
    }else{
      for(let k=0;k<4;k++){
        const x=-4.15+k*1.07
        box(iron,x,-.25,-1.59,1.04,3.93,1.21)
        box(k%2?0x7b8a7d:0x647872,x,-.26,-.952,.951,3.81,.085)
        for(let j=0;j<5;j++)box(dark,x,1.25-j*.097,-.897,.64,.046,.036)
        box(creamTone,x,.494,-.893,.433,.201,.04)
        box(black,x+.291,-.184,-.855,.08,.39,.129)
      }
      for(const x of [.03,3.55])post(steel,.067,x,-2.27,1.71,-.38)
      for(let j=0;j<3;j++){
        const y=-1.99+j*1.17
        box(iron,1.79,y,-1.16,3.64,.12,1.7)
        box(linen,1.79,y+.18,-1.16,3.48,.25,1.51)
        box(j===1?navy:0x697659,1.34,y+.31,-1.16,2.47,.21,1.54)
        orb(ivory,3.07,y+.42,-1.16,.41,.18,.71)
        across(steel,.044,.06,2.15,y+.59,-.345)
        post(steel,.046,2.15,y,y+.59,-.345)
      }
      post(brass,.142,4.18,-2.26,2.12,-.81)
      wheel(4.17,.361,-.59,.42)
      for(let k=0;k<3;k++){
        const x=-3.69+k*.78
        post(k===1?red:teal,.36,x,-2.29,-1.13,.17)
        for(const y of [-2.14,-1.28])post(iron,.384,x,y,y+.083,.17)
      }
      box(oak,-.975,-1.96,.13,1.29,.63,.86)
      for(const x of [-1.44,-.51])box(iron,x,-1.96,.135,.073,.66,.91)
      orb(navy,-1.07,-1.51,.15,.513,.18,.35)
      box(oak,1.74,1.21,-1.21,3.72,.13,1.47)
      for(let k=0;k<7;k++)box(k%2?linen:oak,.21+k*.506,1.51,-1.06,.449,.48,1.17)
    }
    const emptyCount=buffers[0].i.length
    if(occupant)buildSailor(...occupant)
    buffers.forEach(({p,n,c,i},lit)=>{
      const geo=new T.BufferGeometry()
      for(const [name,data] of [['position',p],['normal',n],['color',c]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
      geo.setIndex(i)
      if(!lit&&occupant)geo.userData.emptyCount=emptyCount
      const material=lit?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.13})
      group.add(new T.Mesh(geo,material))
    })
    const light=new T.PointLight(0xffd49a,11,7,1.7)
    light.position.set(0,1.54,.56)
    group.add(light)
  }
  for(const g of [cube,tube,ring,ball])g.dispose()
  return root
}

// Main deck figures reach waist height at one quarter of the room.
// The support deck closes on the paired main room's actual access limit.
export function updateOccupants(deck,own,support){
  const threshold=support?closedAt:50
  deck.userData.rooms.forEach((room,i)=>{
    const geo=room.children[0].geometry
    if(geo.userData.emptyCount==null)return
    const water=own.rooms?.[i]??waterLevel(own)*200
    geo.setDrawRange(0,water>=threshold?geo.userData.emptyCount:geo.index.count)
  })
}
