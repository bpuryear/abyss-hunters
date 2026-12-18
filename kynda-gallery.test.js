import test from 'node:test'
import assert from 'node:assert/strict'
import {akStations,navalModel} from './models/naval.js'

test('Groznyy keeps four AK-630s above the gallery rails through both sweeps',()=>{
  const root=navalModel({model:'kynda'})
  const g=root.children[0].geometry,p=g.attributes.position
  const guns=akStations('kynda')
  assert.deepEqual(guns.map(m=>m.base),[
    [-6.8,9.25,-13.4],[-6.8,9.25,-18.3],[6.8,9.25,-13.4],[6.8,9.25,-18.3]
  ])
  for(const near of [true,false]){
    root.userData.detail(near)
    const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
    for(const {base:[x,y,z],side,joint,range:[house,arm,end],keys} of guns){
      const label=[near,x,z].join(' ')
      assert.deepEqual(joint,[side*.48,1.17,0])
      // Sample the outboard edge at each end, excluding the moving gun.
      let rail=-Infinity
      for(const i of visible){
        if(i>=house&&i<end)continue
        if(Math.abs(side*p.getX(i)-8.4)<.15&&Math.abs(p.getZ(i)-z)<2)
          rail=Math.max(rail,p.getY(i))
      }
      assert.ok(Math.abs(rail-9.95)<.05,label+' rail top '+rail)
      // The jacket face survives reduction even when the six collars go.
      const muzzle=[]
      for(let i=arm;i<end;i++){
        if(visible.has(i)&&Math.abs(side*(p.getX(i)-x)-2.46)<.001)muzzle.push(i)
      }
      assert.ok(muzzle.length>=10,label+' jacket')
      for(const [time,yaw,pitch] of keys){
        root.userData.animateDeck(time,8,0,true,0)
        const pose=label+' at '+time
        for(const [start,stop] of [[house,arm],[arm,end]]){
          let low=Infinity
          for(let i=start;i<stop;i++)if(visible.has(i))low=Math.min(low,p.getY(i))
          assert.ok(Number.isFinite(low)&&low>rail+.05,pose+' clearance '+(low-rail))
        }
        // Check the visible muzzle against the expected axis through the
        // trunnion, including the return to the stowed position at 12 s.
        const a=yaw*Math.PI/180,b=pitch*Math.PI/180
        const reach=side*(.48+1.98*Math.cos(b))
        const u=x+reach*Math.cos(a),v=y+1.17+side*1.98*Math.sin(b),w=z-reach*Math.sin(a)
        for(const i of muzzle){
          assert.ok(Math.hypot(p.getX(i)-u,p.getY(i)-v,p.getZ(i)-w)<.12,pose+' muzzle')
        }
      }
    }
  }
})

test('Groznyy retains both inboard screens and the stepped gallery ends at distance',()=>{
  const root=navalModel({model:'kynda'})
  const g=root.children[0].geometry,p=g.attributes.position
  for(const near of [true,false]){
    root.userData.detail(near)
    const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
    for(const s of [-1,1]){
      const quadrants=new Set()
      let end=false,director=false
      for(const i of visible){
        const x=s*p.getX(i),h=p.getY(i),y=-p.getZ(i)
        const r=Math.hypot(x-5.6,y-15.85)
        if(Math.abs(h-10.86)<.03&&Math.abs(r-.99)<.03)
          quadrants.add([x>5.6,y>15.85].join('/'))
        if(Math.abs(x-7.92)<.03&&Math.abs(h-8.45)<.03&&Math.abs(y-12.19)<.03)end=true
        if(Math.abs(x-4.46)<.52&&h>14.42&&Math.abs(y-19.33)<.52)director=true
      }
      assert.equal(quadrants.size,4,'inboard screen on side '+s+', near='+near)
      assert.ok(end&&director,JSON.stringify({end,director,s,near}))
    }
  }
})
