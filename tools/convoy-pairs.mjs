import assert from 'node:assert/strict'
import {startWarPatrol} from '../captain-patrol.js'
import {loadCaptain,saveWar} from '../captain-save.js'
import {respond} from '../combat-watch.js'
import {step,order} from '../sim.js'
import {record} from '../single-check.js'
import {warReport} from '../war-patrol.js'

function voyage(seed,submitted){
  const career={version:2,name:'Reid',seed}
  const times=[]
  let raw=null
  const storage={getItem:()=>raw,setItem:(_,value)=>raw=value}
  function sail(mission,prior){
    const s=startWarPatrol(prior??{career,reports:[]},mission)
    const inputs=[[0,'ocean207-2',0,'manual']]
    function issue(key,value=null){
      if(key==='select')s.battle.selected=value
      else assert.notEqual(order(s,key,value),false,key)
      record(inputs,s,key,value)
    }
    function waitUntil(time){
      while(!s.result&&s.time<time){
        step(s)
        if(!s.result)respond(s)
      }
    }
    if(!prior){
      while(!s.battle.seen164.C05&&s.time<144&&!s.result){
        issue('survey','Sonar')
        waitUntil(s.time+12)
      }
      assert.ok(s.battle.seen164.C05)
      issue('select','C05')
      if(submitted)issue('submitSighting','C05')
    }
    waitUntil(150)
    assert.equal(s.time,150)
    issue('guide')
    waitUntil(2500)
    assert.equal(s.result,'win')
    assert.ok(s.battle.convoy.arrivedAt>0)
    times.push([s.battle.convoy.arrivedAt,s.time])
    assert.ok(saveWar(career,prior?.journal??[],s,inputs,raw,storage).ok)
    const slot=loadCaptain(storage)
    assert.ok(!slot.error)
    assert.equal(slot.replay,null)
    assert.deepEqual(slot.reports,[...(prior?.reports??[]),warReport(s)])
    assert.deepEqual(slot.reports.at(-1).sunk,[])
    assert.equal(slot.reports.at(-1).sighting?.id,!prior&&submitted?'C05':undefined)
    return slot
  }
  const first=sail('raider')
  const final=sail(submitted?'pursuit':'raider',first)
  return {first,final,times}
}

export function pairs(){
  return [7,8,10].flatMap(seed=>{
    let withheld
    return [false,true].map(submitted=>{
      const {first,final,times}=voyage(seed,submitted)
      if(submitted)assert.deepEqual(times,withheld)
      else withheld=times
      return {seed,submitted,first:first.raw,final:final.raw}
    })
  })
}
