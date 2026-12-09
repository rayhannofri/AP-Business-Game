import test from 'node:test'
import assert from 'node:assert/strict'
import { marketProfile, rivalIds, tradeMarket, validRivalMarket } from '../src/market.ts'
import { startPath } from '../src/expansion.ts'
import { employeeRequest, hireApplicant, people, resolveEmployeeRequest } from '../src/operations.ts'

test('rivals trade independently and regional market shares reconcile',()=>{
 const start=startPath('story','Learning')
 const market=tradeMarket(start,40)
 assert.deepEqual(tradeMarket(start,0).firms,market.firms)
 assert.ok(validRivalMarket(JSON.parse(JSON.stringify(market))))
 const next={...start,week:2,rivalMarket:market}
 const shares=rivalIds.map(id=>marketProfile(next,id).share!)
 assert.ok(Math.abs(shares.reduce((a,b)=>a+b,marketProfile(next,'Nike').playerShare!)-100)<.0001)
 assert.notDeepEqual(tradeMarket(next,40).firms,market.firms)
})
test('employee support requests affect costs and can only resolve once per week',()=>{
 const game=hireApplicant(startPath('recovery','Learning'),'aria')
 assert.ok(employeeRequest(people(game)[0],game))
 const supported=resolveEmployeeRequest(game,'aria',true)
 assert.equal(supported.cash,game.cash-100)
 assert.equal(supported.morale,game.morale+7)
 assert.equal(resolveEmployeeRequest(supported,'aria',true),supported)
})
