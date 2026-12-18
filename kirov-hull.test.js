import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Triangle,Vector3} from 'three'
import {navalModel} from './models/naval.js'

for(const near of [true,false]){
  test('Kirov bow stars, anchor pockets and waterline '+(near?'near':'distant'),()=>{
    const ship=navalModel({model:'kirov'})
    ship.userData.detail(near)
    const hull=ship.children[0],color=hull.geometry.attributes.color
    for(const s of [-1,1]){
      const ray=new Raycaster(new Vector3(),new Vector3(-s,0,0),0,20)
      function skin(y,z){
        ray.ray.origin.set(s*20,y,z)
        const hit=ray.intersectObject(hull)[0]
        assert.ok(hit,`missing side ${s} at ${y}, ${z}`)
        const {a,b,c}=hit.face
        const rgb=Triangle.getInterpolatedAttribute(color,a,b,c,hit.barycoord,new Vector3())
        return {x:Math.abs(hit.point.x),rgb,light:(rgb.x+rgb.y+rgb.z)/3}
      }

      // At this radius the five enamel points alternate with bare plating.
      for(let i=0;i<10;i++){
        const angle=i*Math.PI/5+.025
        const {rgb:{x:r,y:g,z:b}}=skin(10.05+.33*Math.cos(angle),-112.5+.33*Math.sin(angle))
        assert.equal(r>4*Math.max(g,b),i%2===0,`side ${s} star sector ${i}`)
      }

      // Interpolate across the opening to allow for the taper of the bow.
      const fore=skin(9.45,-119.6),aft=skin(9.45,-116)
      function hawse(dz){
        const {x,light}=skin(9.45,-117.8+dz)
        const plate=(fore.x+aft.x)/2+dz*(aft.x-fore.x)/3.6
        return {inset:plate-x,light}
      }
      const shank=hawse(0)
      for(const dir of [-1,1]){
        const gap=hawse(dir*.31),fluke=hawse(dir*.69)
        assert.ok(gap.inset>.38&&gap.light<.4*Math.min(fore.light,aft.light),
          `side ${s} dark pocket behind anchor at ${dir}`)
        assert.ok(gap.inset-fluke.inset>.24&&fluke.light<.6*aft.light,
          `side ${s} raised iron fluke at ${dir}`)
        assert.ok(shank.inset>.08&&gap.inset-shank.inset>.15,
          `side ${s} shank inside pocket`)
      }

      // The bevel above the number continues along the waist. It must
      // project on both sides even after small fittings are dropped.
      for(const [y,z] of [[6.02,30],[8.62,-90]]){
        const line=skin(y,z).x
        const shell=(skin(y-.26,z).x+skin(y+.26,z).x)/2
        assert.ok(line-shell>.065&&line-shell<.17,`side ${s} raised strip at ${z}`)
      }
      const boot=skin(.64,30),stripe=skin(.83,30),wet=skin(1.2,30),dry=skin(2.7,30)
      assert.ok(boot.light<wet.light&&wet.light<dry.light,`side ${s} boot, wet and dry steel`)
      assert.ok(Math.min(...stripe.rgb.toArray())>dry.light*1.4,`side ${s} white stripe`)
    }
  })
}
