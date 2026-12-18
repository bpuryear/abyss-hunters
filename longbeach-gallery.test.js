import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Raycaster,Triangle,Vector3} from 'three'
import {deckSun,navalModel,phalanxMount} from './models/naval.js'
import hulls from './models/naval.json' with {type:'json'}

const unit={model:'longbeach'},stations=hulls.longbeach.batteries

test('Long Beach Photo selects the two centreline Phalanx instead of the beam guns',()=>{
  const aft=phalanxMount(unit,-1),forward=phalanxMount(unit,1)
  assert.equal(aft,stations[4])
  assert.equal(forward,stations[5])
  for(const mount of [aft,forward]){
    assert.equal(mount.base[0],0)
    assert.equal(mount.side??0,0)
  }
  assert.ok(aft.base[1]<forward.base[1]&&aft.base[2]>forward.base[2])
  for(const side of [0,2,-2,undefined])assert.equal(phalanxMount(unit,side),undefined)
})

test('Long Beach tracks both Phalanx shadows, restores deck framing and releases the hull',()=>{
  const ship=navalModel(unit),[hull]=ship.children,sun=new DirectionalLight()
  ship.userData.naval=unit.model
  const draw=deckSun({shadowMap:{}},sun)
  for(const [view,index] of [['phalanxPort',4],['phalanxStarboard',5]]){
    const point=new Vector3(...stations[index].base)
    draw(ship,point,view)
    assert.ok(sun.target.position.equals(point))
    assert.ok(sun.castShadow&&hull.castShadow&&hull.receiveShadow)
    assert.equal(sun.shadow.camera.right,9)
  }
  draw(ship,new Vector3(),'detail')
  assert.equal(sun.shadow.camera.right,34)
  draw(null,new Vector3(),false)
  assert.ok(!sun.castShadow&&!hull.castShadow&&!hull.receiveShadow)
})

for(const near of [true,false]){
  test('Long Beach keeps the aft pair seated and the raft banks visible '+(near?'near':'distant'),()=>{
    const ship=navalModel(unit),[hull]=ship.children
    ship.userData.detail(near)
    const g=hull.geometry,p=g.attributes.position,rest=p.array.slice()
    const visible=new Set(g.index.array.subarray(0,g.drawRange.count))
    const tips=[]
    for(const {base:[x,y,z],joint,range:[table,barrel,end]} of stations.slice(4)){
      assert.deepEqual(joint,[0,2.43,.3])
      const ray=new Raycaster(new Vector3(x+.12,y+1.06,z+.12),new Vector3(0,-1,0),0,1.1)
      const hits=ray.intersectObject(hull)
      for(const h of [0,1,1.01]){
        assert.ok(hits.some(({face,point})=>(face.a>=table)===(h===1)&&Math.abs(point.y-y-h)<.001),
          'deck contact at '+z+' relative height '+h)
      }
      const tip=[]
      for(let i=barrel;i<end;i++){
        if(visible.has(i)&&p.getZ(i)>z+2.19)tip.push(i)
      }
      assert.ok(tip.length,'visible muzzle points aft')
      tips.push(tip)
    }
    ship.userData.animateDeck(3,8,0,true,0)
    for(const tip of tips){
      assert.ok(tip.every(i=>p.getY(i)>rest[i*3+1]+.2),'barrel rises')
    }
    assert.ok(p.getX(tips[0][0])*p.getX(tips[1][0])<0,'independent yaw')
    ship.userData.animateDeck(12,8,0,true,0)
    assert.deepEqual(p.array,rest)
    for(const side of [-1,1]){
      for(const y of [8.08,9.12,10.16]){
        for(let i=0;i<5;i++){
          const ray=new Raycaster(new Vector3(side*10,y,68.1-1.92*i),new Vector3(-side,0,0))
          assert.ok(ray.intersectObject(hull)[0]?.distance<1.2,'missing raft case')
        }
      }
    }
  })
}

for(const near of [true,false]){
  test('Long Beach keeps the whalers on their davits and the utility launch open '+(near?'near':'distant'),()=>{
    const ship=navalModel(unit),[hull]=ship.children
    ship.userData.detail(near)
    const heights=(x,z)=>new Raycaster(new Vector3(x,13.5,z),new Vector3(0,-1,0),0,7)
      .intersectObject(hull).map(hit=>hit.point.y)
    for(const side of [-1,1]){
      const engine=heights(side*9.61,54.54)[0]
      assert.ok(engine>9.30&&engine<9.4,'whaler motor cover '+engine)
      for(const z of [52.22,56.42]){
        const section=heights(side*9.24,z)
        assert.ok(section[0]>10.24&&section[0]<11,'davit head '+section)
        assert.ok(section.some(y=>Math.abs(y-8.09)<.01),'sill underneath the keel '+section)
      }
    }
    // Track the diagonal keel forward from the motor box to the well.
    const lid=heights(4.94,41.69)[0],sole=heights(4.56,39.73)[0]
    assert.ok(lid>12.13&&lid<12.25,'utility motor cover '+lid)
    assert.ok(sole>11.42&&sole<11.5,'open cockpit '+sole)
    assert.ok(heights(3.16,40.00)[0]>12.37,'inside bow rail')
    assert.ok(heights(5.96,39.45)[0]>12.37,'outside bow rail')
    assert.ok(heights(-4.94,41.69)[0]<10.4,'port side clear')
  })
}

for(const near of [true,false]){
  test('Long Beach carries five bridge boats with the upper starboard berth clear '+(near?'near':'distant'),()=>{
    const ship=navalModel(unit),[hull]=ship.children
    ship.userData.detail(near)
    for(const side of [-1,1]){
      const probe=(height,z)=>new Raycaster(new Vector3(side*12,height,z),new Vector3(-side,0,0),0,4)
        .intersectObject(hull)[0]
      const reach=(height,z)=>probe(height,z)?.distance
      const paint=(height,z)=>{
        const {face:{a,b,c},barycoord}=probe(height,z)
        return Triangle.getInterpolatedAttribute(hull.geometry.attributes.color,a,b,c,barycoord,new Vector3())
      }
      assert.ok(reach(10.24,2.23)<1.1,'working deck')
      assert.ok(reach(11.91,2.23)<1.35,'lower open boat')
      assert.equal(reach(14,2.23)<1.5,side===-1,'only port is stacked')
      assert.ok(reach(16.9,2.23)<2.4,'gantry top')
      assert.ok(reach(11.26,-9.59)<2.35,'winch beneath forward boat')
      assert.ok(reach(14.37,-9.59)<1.4,'forward hull')
      assert.ok(reach(15.01,-9.86)<1.72,'cabin')
      // The bridge wing can hide the hatch in projection. Check the
      // air gap at the top of the hatch in the actual packed geometry.
      const gap=new Vector3(side*9.32,15.68,-10.12)
      const surface=dy=>new Raycaster(gap,new Vector3(0,dy,0),0,.35).intersectObject(hull)[0].point.y
      const clearance=surface(1)-surface(-1)
      assert.ok(clearance>.21&&clearance<.23,'gap beneath bridge wing '+clearance)
      const bilge=paint(13.85,-9.59),stripe=paint(14.09,-9.59)
      assert.equal(bilge.y>bilge.z,side===1,'green bottom only to starboard')
      assert.ok(stripe.length()>2*bilge.length(),'light boot stripe')
      const cabin=paint(15.01,-9.14)
      for(const pane of [-8.59,-9.86]){
        assert.ok(paint(15.01,pane).length()<cabin.length()*.5,'two separate dark cabin windows')
      }
      for(const z of [-6.89,-12.29]){
        assert.ok(reach(14.1,z)<1.1,'curved davit outside the gunwale')
        assert.ok(reach(8.36,z)<2.55,'support down to main deck')
      }
    }
  })
}
