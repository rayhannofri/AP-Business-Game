import test from 'node:test'
import assert from 'node:assert/strict'
import { cityAction, cityOf, cityPrices, credit, unlocked } from '../src/city.ts'
import { prepare, valuation } from '../src/campaign.ts'
import { branchOverhead, branchReach, capacity, newCareer, overhead, trade, type Career } from '../src/engine.ts'
import { officeOf, stockByProduct } from '../src/office.ts'
import { validCareer } from '../src/store.ts'

const career=()=>prepare(newCareer('career','Standard','Yeezy'))
test('city credit and repayments change cash and debt without creating sales',()=>{
 const game=career()
 const loan=cityAction(game,{type:'borrow'})
 assert.equal(loan.cash-game.cash,credit.cash)
 assert.equal(cityOf(loan).debt,credit.repayment)
 assert.equal(loan.history,game.history)
 assert.equal(cityAction(loan,{type:'borrow'}),loan)
 const repaid=cityAction(loan,{type:'repay'})
 assert.equal(repaid.cash,loan.cash-1000)
 assert.equal(cityOf(repaid).debt,credit.repayment-1000)
 assert.equal(valuation(loan),valuation(game)-(credit.repayment-credit.cash))
 assert.ok(validCareer(JSON.parse(JSON.stringify(repaid))))
})
test('warehouse and advertising respect stock, budget, and campaign limits',()=>{
 const game=career()
 const stocked=cityAction(game,{type:'stock',quantity:10})
 assert.equal(stocked.stock,game.stock+10)
 assert.equal(stocked.cash,game.cash-650)
 assert.equal(stockByProduct(stocked).runner,stocked.stock)
 const full={...stocked,stock:capacity(stocked)}
 assert.equal(cityAction(full,{type:'stock',quantity:1}),full)
 const action={type:'campaign',ad:{product:'runner',budget:240,channel:'Retail display',audience:'Commuters',cta:'Browse the new collection'}} as const
 const advertised=cityAction(stocked,action)
 assert.equal(advertised.cash,stocked.cash)
 assert.equal(officeOf(advertised).planned?.budget,240)
 assert.equal(cityAction(advertised,action),advertised)
 assert.equal(officeOf(trade(advertised,0)).ads.length,1)
})
test('later districts unlock from performance and city costs affect the next trade',()=>{
 const game=career()
 assert.equal(unlocked(game,'expo'),false)
 assert.equal(cityAction(game,{type:'branch'}),game)
 const profitable=trade(game,0).history[0]
 const qualified:Career={...game,cash:20000,staff:1,trust:85,history:[{...profitable,profit:2000,sold:30},{...profitable,profit:2000,sold:30}]}
 assert.equal(unlocked(qualified,'expo'),true)
 assert.equal(unlocked(qualified,'corporate'),true)
 const booth=cityAction(qualified,{type:'exhibit'})
 assert.equal(booth.pending,qualified.pending+15)
 assert.equal(cityAction(booth,{type:'exhibit'}),booth)
 const branch=cityAction(qualified,{type:'branch'})
 assert.equal(branch.cash,qualified.cash-cityPrices.branch)
 assert.equal(overhead(branch)-overhead(qualified),branchOverhead)
 assert.equal(trade(branch,0).history.at(-1)!.reach-trade(qualified,0).history.at(-1)!.reach,branchReach)
 assert.ok(validCareer(JSON.parse(JSON.stringify(branch))))
})
