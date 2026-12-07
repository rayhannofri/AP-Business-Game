import assert from 'node:assert/strict'
import test from 'node:test'
import { newCareer, trade } from '../src/engine.ts'
import { defaultOutfit } from '../src/outfits.ts'
import { readSlots, useCareer } from '../src/store.ts'

test('outfits save per slot and stay independent of career transactions and undo', () => {
 const { start, update, equip, undo, open } = useCareer.getState()
 start(0,'career','Learning','Yeezy')
 const before = useCareer.getState().slots[0]!.game
 update(game=>trade(game,0))
 const traded = useCareer.getState().slots[0]!
 equip('college')
 assert.deepEqual(useCareer.getState().slots[0],{...traded,outfit:'college'})
 update(game=>trade(game,0))
 assert.equal(useCareer.getState().slots[0]?.outfit,'college')
 undo()
 undo()
 assert.deepEqual(useCareer.getState().slots[0],{game:before,undo:[],outfit:'college'})
 start(1,'unit2','Learning','Yeezy')
 assert.equal(useCareer.getState().slots[1]?.outfit??defaultOutfit,'heartbreak')
 equip('donda')
 open(0)
 assert.equal(useCareer.getState().slots[0]?.outfit,'college')
 assert.equal(useCareer.getState().slots[1]?.outfit,'donda')
 start(2,'sandbox','Learning','Yeezy')
 equip('registration')
 assert.equal(useCareer.getState().slots[2]?.outfit,undefined)
})

test('legacy slots keep their career state and invalid outfit metadata falls back', () => {
 const game=newCareer('unit1','Standard','Yeezy')
 const legacy=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 Object.defineProperty(globalThis,'localStorage',{
  configurable:true,value:{getItem:()=>JSON.stringify([{game,undo:[]},{game,undo:[],outfit:'old-id'},null])},
 })
 try {
  const [first,second]=readSlots()
  assert.deepEqual(first?.game,game)
  assert.deepEqual(second?.game,game)
  assert.equal(first?.outfit??defaultOutfit,'heartbreak')
  assert.equal(second?.outfit??defaultOutfit,'heartbreak')
 }finally{
  if(legacy)Object.defineProperty(globalThis,'localStorage',legacy)
  else Reflect.deleteProperty(globalThis,'localStorage')
 }
})
