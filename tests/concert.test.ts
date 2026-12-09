import test from 'node:test'
import assert from 'node:assert/strict'
import { canPerform, finishConcert, musicCareer, preserveConcerts, validConcerts } from '../src/concert.ts'
import { newCareer } from '../src/engine.ts'
import { validCareer } from '../src/store.ts'

const plan={tracks:[{id:'track',title:'Night Walk'}],lights:'#ed87b1',outfit:'heartbreak'} as const
const set={...plan,tracks:[...plan.tracks]}
test('a completed Yeezy show pays exactly $10,000 and only once that week',()=>{
 const before=newCareer('career','Standard','Yeezy')
 const after=finishConcert(before,1,set,20)
 assert.equal(after.cash-before.cash,10000)
 assert.equal(after.history,before.history)
 assert.equal(canPerform(after),false)
 assert.equal(finishConcert(after,1,set,1),after)
 assert.equal(finishConcert({...after,week:2},2,set,1).cash-after.cash,10000)
 assert.equal(musicCareer(after).earnings,10000)
 assert.ok(validCareer(JSON.parse(JSON.stringify(after))))
})
test('non-Yeezy careers, sandbox mode and stale attempts cannot settle shows',()=>{
 const other=newCareer('unit1','Standard','Other Studio')
 const sandbox=newCareer('sandbox','Standard','Yeezy')
 for(const game of [other,sandbox])assert.equal(finishConcert(game,1,set,10),game)
 const yeezy=newCareer('unit2','Standard','Yeezy')
 assert.equal(finishConcert(yeezy,2,set,1),yeezy)
 assert.equal(finishConcert(yeezy,1,{...set,tracks:[]},1),yeezy)
 assert.ok(validConcerts(yeezy))
})
test('undo retains settlements and cannot replay a payout',()=>{
 const snapshot=newCareer('unit1','Learning','Yeezy')
 const after=finishConcert({...snapshot,cash:50},1,set,4)
 const undone=preserveConcerts(snapshot,after)
 assert.equal(undone.cash,snapshot.cash+10000)
 assert.equal(finishConcert(undone,1,set,8),undone)
 assert.equal(preserveConcerts(undone,after).cash,undone.cash)
})
