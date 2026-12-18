import test from 'node:test'
import assert from 'node:assert/strict'
import {contactStatus,impactLine,recordedOutcome,shotReceipt,chaseCaption} from './contact-status.js'

function fixture(){
  return {
    time:92,
    battle:{career:{war:true,engagements:[{id:'C05',sunkAt:92}]}},
    log:['Kelda · Lost. Counterstrike prevented.','Kelda · Damaged.','Kelda reported.'],
    logTimes:[92,52,12],
    get contacts(){throw Error('Report history must not inspect current contacts')}
  }
}

test('current status requires a public confirmation for this contact at this time',()=>{
  const s=fixture()
  const v={id:'C05',loss:2}
  assert.equal(contactStatus(s,v),'Confirmed sunk')
  assert.equal(contactStatus(s,{...v,id:'C02'}),'Unconfirmed')
  s.time=91
  assert.equal(contactStatus(s,v),'Unconfirmed')
  assert.equal(contactStatus(s,{...v,loss:1}),'Damaged')
  s.battle.career.war=false
  assert.equal(contactStatus(s,v),'Lost')
  assert.equal(contactStatus(s,{...v,kind:'site'}),'Offline')
})

test('only translate the dated impact in wartime, retaining the raw log and suffix',()=>{
  const {battle:{career},log}=fixture()
  const original=log[0]
  assert.equal(impactLine(career,original,92),'Kelda · Confirmed sunk. Counterstrike prevented.')
  assert.equal(impactLine(career,original,88),original)
  assert.equal(impactLine(career,'Petrel · Lost.',92),'Petrel · Lost.')
  assert.equal(impactLine(career,'Kelda · Report expired.',92),'Kelda · Report expired.')
  assert.equal(impactLine(null,original,92),original)
  assert.equal(log[0],'Kelda · Lost. Counterstrike prevented.')
})

test('report history uses only information available at the selected time',()=>{
  const s=fixture()
  assert.equal(recordedOutcome(s,'C05',12),'')
  for(const t of [52,91])assert.equal(recordedOutcome(s,'C05',t),'Damaged · 00:52')
  assert.equal(recordedOutcome(s,'C05',92),'Confirmed sunk · 01:32')
  assert.equal(recordedOutcome(s,'C05',93),'')
  s.time=220
  assert.equal(recordedOutcome(s,'C05',220),'Confirmed sunk · 01:32')
  assert.equal(recordedOutcome(s,'C02',220),'')
  s.battle.career.engagements=[]
  assert.equal(recordedOutcome(s,'C05',220),'Damaged · 00:52')
})

test('a receipt requires a public result for this contact at the shot time',()=>{
  const s=fixture(),shot={targetId:'C05',targetName:'Private',end:52,hit:true}
  assert.equal(shotReceipt(s,shot),'Kelda · Damaged · 00:52')
  for(const end of [51,53,91,93])assert.equal(shotReceipt(s,{...shot,end}),'')
  assert.equal(shotReceipt(s,{...shot,hit:false}),'')
  assert.equal(shotReceipt(s,{...shot,targetId:'C04'}),'')
  assert.equal(shotReceipt(s,{...shot,end:92}),'Kelda · Confirmed sunk · 01:32')
  s.time=100
  assert.equal(shotReceipt(s,{...shot,end:93}),'')
  s.log=[]
  assert.equal(shotReceipt(s,shot),'')
  s.battle.combatReports=[{time:52,line:'Kelda · Damaged.'}]
  assert.equal(shotReceipt(s,shot),'Kelda · Damaged · 00:52')
  assert.equal(shotReceipt(s,{...shot,end:53}),'')
  s.time=51
  assert.equal(shotReceipt(s,shot),'')
})

test('the target label separates an earlier hit from the current report and requires visibility',()=>{
  const s=fixture(),b=s.battle
  b.seen164={C05:true}
  const shot=b.weapon={start:56,end:92,targetId:'C05',targetName:'Kelda'}
  s.time=55
  assert.equal(chaseCaption(s),'')
  s.time=90
  assert.equal(chaseCaption(s),'Target · Kelda\nDamaged at 00:52')
  shot.hit=true
  assert.equal(chaseCaption(s),'Target · Kelda')
  s.time=92
  assert.equal(chaseCaption(s),'Target · Kelda\nConfirmed sunk at 01:32')
  delete b.seen164.C05
  assert.equal(chaseCaption(s),'')
  b.seen164.C05=true
  b.weapon={...shot,start:16,end:52,hit:false}
  s.time=51
  assert.equal(chaseCaption(s),'Target · Kelda')
  s.time=52
  b.weapon.hit=true
  assert.equal(chaseCaption(s),'Target · Kelda\nDamaged at 00:52')
  s.log=[]
  assert.equal(chaseCaption(s),'Target · Kelda')
})
