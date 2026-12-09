import test from 'node:test'
import assert from 'node:assert/strict'
import { designCost, validDesign, type Design } from '../src/design.ts'
import { prepare } from '../src/campaign.ts'
import { newCareer, trade, unitCost } from '../src/engine.ts'
import { inventoryCosts, officeOf } from '../src/office.ts'
import { validCareer } from '../src/store.ts'

const design:Design={name:'Midnight Trail',color:'#223344',trim:'#ffeedd',material:'suede',packaging:'collector',audience:'Commuters',release:2}
test('future releases wait, then use the customized production cost and persist',()=>{
 const career=prepare(newCareer('unit1','Learning','Yeezy'))
 const game={...career,office:{...officeOf(career),product:'trail' as const,quantity:25,price:180,launched:['runner','trail'] as const as ('runner'|'trail')[],designs:{trail:design}}}
 assert.equal(trade(game,0).office?.sales.at(-1)?.product,'runner')
 const released=trade({...game,week:2},0)
 const ledger=released.history.at(-1)!
 assert.equal(ledger.product,'trail')
 assert.equal(ledger.unitProductionCost,designCost(unitCost,design))
 assert.equal(ledger.production,ledger.made*ledger.unitProductionCost!)
 assert.equal(ledger.cogs+inventoryCosts(released,unitCost).trail,ledger.production)
 assert.equal(ledger.launch,true)
 assert.ok(validCareer(JSON.parse(JSON.stringify(released))))
 assert.equal(validDesign({...design,color:'bad'}),false)
})
test('selling older and newly designed inventory conserves stock cost',()=>{
 const career=prepare(newCareer('unit1','Learning','Yeezy'))
 const game={...career,office:{...officeOf(career),quantity:20,designs:{runner:{...design,release:1}}}}
 const next=trade(game,0)
 const row=next.history.at(-1)!
 assert.equal(row.cogs+inventoryCosts(next,unitCost).runner,career.stock*unitCost+row.production)
})
