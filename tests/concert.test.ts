import test from 'node:test'
import assert from 'node:assert/strict'
import { canPerform, finishConcert, musicCareer, preserveConcerts, validConcerts } from '../src/concert.ts'
import { newCareer } from '../src/engine.ts'
import { validCareer } from '../src/store.ts'

const plan={tracks:[{id:'track',title:'Night Walk'}],lights:'#ed87b1',outfit:'heartbreak'} as const
const set={...plan,tracks:[...plan.tracks]}
test('a completed Yeezy show pays exactly $10,000 and only once that week',()=>{
 const before=newCareer('career','Standard','Yeezy')
 const after=finishConcert(before,1,set)
 assert.equal(after.cash-before.cash,10000)
 assert.equal(after.history,before.history)
 assert.equal(canPerform(after),false)
 assert.equal(finishConcert(after,1,set),after)
 assert.equal(finishConcert({...after,week:2},2,set).cash-after.cash,10000)
 assert.equal(musicCareer(after).earnings,10000)
 assert.ok(validCareer(JSON.parse(JSON.stringify(after))))
})
test('non-Yeezy careers, sandbox mode and stale attempts cannot settle shows',()=>{
 const other=newCareer('unit1','Standard','Other Studio')
 const sandbox=newCareer('sandbox','Standard','Yeezy')
 for(const game of [other,sandbox])assert.equal(finishConcert(game,1,set),game)
 const yeezy=newCareer('unit2','Standard','Yeezy')
 assert.equal(finishConcert(yeezy,2,set),yeezy)
 assert.equal(finishConcert(yeezy,1,{...set,tracks:[]}),yeezy)
 assert.ok(validConcerts(yeezy))
})
test('undo retains settlements and cannot replay a payout',()=>{
 const snapshot=newCareer('unit1','Learning','Yeezy')
 const after=finishConcert({...snapshot,cash:50},1,set)
 const undone=preserveConcerts(snapshot,after)
 assert.equal(undone.cash,snapshot.cash+10000)
 assert.equal(finishConcert(undone,1,set),undone)
 assert.equal(preserveConcerts(undone,after).cash,undone.cash)
})

test('venue ladders unlock at exact earnings and retain the single weekly settlement',async()=>{
 const {remainingEarnings,venueIds,venues,musicCareer}=await import('../src/concert.ts')
 let game=newCareer('unit1','Learning','Yeezy')
 for(const [index,id] of venueIds.entries()){
  const room=venues[id]
  assert.equal(musicCareer(game).earnings,room.threshold)
  const nextRoom=venueIds[index+1]
  if(nextRoom){
   assert.equal(remainingEarnings(game,nextRoom),venues[nextRoom].threshold-room.threshold)
   assert.equal(finishConcert(game,game.week,{...set,venue:nextRoom}),game)
  }
  const paid=finishConcert(game,game.week,{...set,venue:id,effect:'phones'})
  assert.equal(paid.cash-game.cash,room.netPay)
  assert.equal(musicCareer(paid).largest,id)
  assert.equal(finishConcert(paid,game.week,{...set,venue:id}),paid)
  assert.ok(validCareer(JSON.parse(JSON.stringify(paid))))
  game={...paid,week:paid.week+1}
 }
 assert.equal(musicCareer(game).attendance,78450)
})
