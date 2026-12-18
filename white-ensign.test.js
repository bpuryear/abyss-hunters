import test from 'node:test'
import assert from 'node:assert/strict'
import {navalModel} from './models/naval.js'
import {whiteEnsign} from './models/ensign.js'

test('White Ensign has a white field, St George cross and counterchanged Union canton',()=>{
  const {width,height,data}=whiteEnsign().image
  assert.equal(width,2*height)
  const pixel=(x,y)=>data.slice((y*width+x)*4,(y*width+x)*4+4)
  const red=pixel(360,180),white=pixel(600,80),blue=pixel(100,5)
  assert.deepEqual([...red],[200,16,46,255])
  assert.deepEqual([...white],[255,255,255,255])
  assert.deepEqual([...blue],[1,33,105,255])
  for(const [x,y] of [[336,320],[383,20],[660,156],[10,203],[168,15],[10,78]])
    assert.deepEqual(pixel(x,y),red)
  for(const [x,y] of [[335,320],[384,20],[660,155],[10,204],[146,15],[10,56]])
    assert.deepEqual(pixel(x,y),white)
  // Inspect both sides of each diagonal, near the hoist and near the fly.
  for(const [x,y,sign] of [[56,26,1],[279,26,-1],[56,129,-1],[279,129,1]]){
    assert.deepEqual(pixel(x,y+5*sign),red)
    assert.deepEqual(pixel(x,y-5*sign),white)
    assert.deepEqual(pixel(x,y+14*sign),white)
    assert.deepEqual(pixel(x,y-20*sign),blue)
  }
})

for(const model of ['type21','bristol','leander','tribal','river','flower','tclass']){
  test(model+' flies a two-to-one White Ensign with fixed hoist and looping folds',()=>{
    const root=navalModel({model})
    const flag=root.getObjectByName('White Ensign')
    assert.equal(flag.material.map,whiteEnsign())
    const {position,uv}=flag.geometry.attributes
    const rest=position.array.slice()
    root.userData.animate(.75)
    assert.notDeepEqual(position.array,rest)
    for(let i=0;i<position.count;i++){
      if(uv.getX(i)===0){
        assert.equal(position.getY(i),0-.5*uv.getY(i))
        assert.equal(position.getX(i),0)
        assert.equal(position.getZ(i),0)
      }
    }
    root.userData.animate(2)
    assert.deepEqual(position.array,rest)
    root.userData.detail(false)
    assert.equal(flag.visible,false)
    root.userData.detail(true)
    assert.equal(flag.visible,true)
  })
}

for(const model of ['z36','viic'])test(model+' carries an offset naval cross on a 5:3 fly',()=>{
  const root=navalModel({model})
  const flag=root.getObjectByName('Naval cross')
  const {width,height,data}=flag.material.map.image
  assert.equal(width/height,5/3)
  const rgb=(x,y)=>[...data.slice(4*(y*width+x),4*(y*width+x)+3)]
  assert.deepEqual(rgb(208,20),rgb(570,180))
  assert.deepEqual(rgb(208,20),[28,31,36])
  assert.deepEqual(rgb(300,20),[164,36,40])
  assert.deepEqual(rgb(235,20),[234,232,220])
  const {position,uv}=flag.geometry.attributes
  for(let i=0;i<position.count;i++)if(!uv.getX(i))
    assert.ok(Math.abs(position.getY(i)+.6*uv.getY(i))<1e-6)
})

for(const [model,name,ratio] of [['forrestal','U.S. ensign',1.9],['kittyhawk','U.S. ensign',1.9],['cimarron','48-star ensign',1.9],['lst','48-star ensign',1.9],['essex','48-star ensign',1.9],['casablanca','48-star ensign',1.9],['gato','48-star ensign',1.9],['b1','Japanese naval ensign',1.5]]){
  test(model+' flies a period '+name+' with the upper hoist pinned at UV zero',()=>{
    const root=navalModel({model})
    const flag=root.getObjectByName(name)
    const {position,uv}=flag.geometry.attributes
    const {width,height,data}=flag.material.map.image
    assert.equal(width/height,ratio)
    assert.equal(flag.material.map.flipY,false)
    const rest=position.array.slice()
    root.userData.animate(.75)
    assert.notDeepEqual(position.array,rest)
    const hoist=[]
    for(let i=0;i<position.count;i++)if(!uv.getX(i)){
      hoist.push(uv.getY(i))
      assert.equal(position.getX(i),0)
      assert.equal(position.getZ(i),0)
      assert.ok(Math.abs(position.getY(i)+uv.getY(i)/ratio)<1e-6)
    }
    assert.deepEqual(hoist,[0,.25,.5,.75,1])
    root.userData.animate(2)
    assert.deepEqual(position.array,rest)

    const rgb=(x,y)=>[...data.slice(4*(y*width+x),4*(y*width+x)+3)]
    const white=[255,255,255]
    if(model!=='b1'){
      for(let i=0;i<13;i++)assert.deepEqual(rgb(450,10+i*20),i%2?white:[179,25,66])
      if(name==='U.S. ensign'){
        // Nine alternating ranks of six and five stars on the 1987 flag.
        for(let row=1;row<=9;row++){
          for(let col=1;col<12;col++){
            assert.deepEqual(rgb(Math.floor(col*198/12),14*row),col%2===row%2?white:[10,49,97])
          }
        }
      }else for(let row=0;row<6;row++){
        const y=Math.floor((row+.5)*140/6)
        for(let col=0;col<8;col++){
          assert.deepEqual(rgb(Math.floor((col+.5)*198/8),y),white)
          assert.deepEqual(rgb(Math.floor(col*198/8),y),[10,49,97])
        }
      }
    }else{
      const red=[176,49,63]
      for(let i=0;i<32;i++){
        const angle=i*Math.PI/16
        const at=r=>rgb(Math.floor(350+r*Math.cos(angle)),Math.floor(300+r*Math.sin(angle)))
        assert.deepEqual(at(148),red)
        assert.deepEqual(at(200),i%2?white:red)
      }
    }
  })
}
