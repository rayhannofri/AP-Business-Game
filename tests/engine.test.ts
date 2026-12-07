import assert from 'node:assert/strict'
import test from 'node:test'
import { campaign, canPlace, capacity, current, newCareer, place, status, trade, unitCost } from '../src/engine.ts'

test('all choices reconcile inventory, cash, and net profit across every campaign', () => {
 for (const mode of ['unit1','unit2','career'] as const) {
  for(let option=0;option<4;option++){
   let game=newCareer(mode,'Learning','Yeezy')
   for(const scene of campaign(mode)){
    assert.equal(current(game),scene)
    const previous=game
    game=trade(previous,option)
    const row=game.history.at(-1)!
    assert.equal(row.revenue,row.sold*row.price)
    assert.equal(row.cogs,row.sold*unitCost)
    assert.equal(row.profit,row.revenue-row.cogs-row.overhead-row.marketing)
    assert.equal(game.cash,previous.cash+row.revenue-row.production-row.overhead-row.marketing)
    assert.equal(game.stock,previous.stock+row.made-row.sold)
    assert.ok(game.stock>=0&&game.stock<=capacity(game))
    assert.ok(row.reach>=row.consideration&&row.consideration>=row.sold&&row.sold>=row.loyal)
   }
   assert.equal(current(game),undefined)
  }
 }
})
test('furniture placement rejects occupied and out-of-bounds tiles and moving does not charge twice',()=>{
 const initial=newCareer('career','Learning','Yeezy')
 assert.equal(canPlace(initial,1,0),false)
 assert.equal(place(initial,'shelf',7,0,0),initial)
 const after=place(initial,'shelf',1,1,0)
 assert.equal(after.cash,initial.cash-480)
 assert.equal(capacity(after),140)
 assert.equal(place(after,'lamp',1,1,0),after)
 const moved=place(after,'shelf',2,1,3,1)
 assert.equal(moved.cash,after.cash)
 assert.deepEqual(moved.items,[{id:1,kind:'shelf',x:2,z:1,turn:3,stored:false}])
})
test('a trading week can consume the cash reserve and stop a failed career',()=>{
 const game={...newCareer('career','Expert','Yeezy'),cash:12,stock:0}
 assert.equal(status(game),'at risk')
 const failed=trade(game,1)
 assert.equal(status(failed),'failed')
 assert.equal(trade(failed,0),failed)
})
