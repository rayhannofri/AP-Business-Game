import test from 'node:test'
import assert from 'node:assert/strict'
import { acknowledge, assessment, beginStudyOnly, currentStudy, studyChoice, decide, leaveCase, nextSituation, nextUnit, nextWeek, outcome, prepare, submitCase, unitCovered } from '../src/campaign.ts'
import { newCareer, trade, type Career } from '../src/engine.ts'
import { studyProgress, wordItems, formulaItems } from '../src/study.ts'
import { officeOf, stockByProduct } from '../src/office.ts'
import { lessons } from '../src/lessons.ts'
import { validCareer, useCareer } from '../src/store.ts'

function studyAll(game:Career,correct=true){
 let steps=0
 while(currentStudy(game).length){
  assert.ok(++steps<400,'Study queue must advance')
  const q=currentStudy(game)[0]
  const choice=q.choices.findIndex(c=>correct===c.correct)
  const next=studyChoice(game,q,choice)
  assert.notEqual(next,game)
  game=next
 }
 return game
}
function playUnit(game:Career,choice:(id:string)=>number){
 const visited=[]
 while(nextSituation(game)){
  const scene=nextSituation(game)!
  visited.push(scene.topic)
  const decided=decide(game,choice(scene.id))
  assert.notEqual(decided,game)
  assert.equal(decided.week,game.week)
  assert.equal(decided.learning?.pending?.id,scene.id)
  assert.ok(validCareer(JSON.parse(JSON.stringify(decided))))
  game=studyAll(acknowledge(decided))
  if(game.run?.phase==='case'){
   const response='My test response needs more evidence.'
   game=submitCase(game,response)
   assert.equal(game.run?.cases[game.run.unit]?.response,response)
   game=leaveCase(game,0)
   assert.equal(game.run?.cases[game.run.unit]?.score,0)
  }
  assert.equal(game.run?.phase,'weekly')
  game=studyAll(nextWeek(game))
 }
 return {game,visited}
}
const best=(id:string)=>lessons[id].answers.findIndex(a=>a.rating==='best')
test('standalone units cover every numbered topic with weekly reports and zero-point case continuation',()=>{
 for(const [mode,count] of [['unit1',8],['unit2',7]] as const){
  const {game,visited}=playUnit(prepare(newCareer(mode,'Learning','Yeezy')),best)
  assert.equal(new Set(visited).size,count)
  assert.equal(game.history.length,count)
  assert.equal(game.run?.phase,'ending')
  assert.ok(unitCovered(game.run!))
  assert.equal(assessment(game).score,100)
  assert.equal(studyProgress(game).completion,100)
  assert.equal(studyProgress(game).accuracy,100)
  assert.equal(nextUnit(game),game)
 }
})
test('full career carries cash, reputation, inventory and decisions into Unit 2',()=>{
 const first=playUnit(prepare(newCareer('career','Learning','Yeezy')),best).game
 const secondStart=nextUnit(first)
 assert.equal(secondStart.cash,first.cash);assert.equal(secondStart.trust,first.trust);assert.equal(secondStart.stock,first.stock)
 assert.equal(secondStart.history,first.history)
 assert.equal(secondStart.run?.unit,'2')
 const {game}=playUnit(secondStart,best)
 assert.equal(game.history.length,15)
 assert.ok(game.run?.cases['1']&&game.run.cases['2'])
 assert.equal(outcome(game),'successful')
})
test('poor decisions leave demand penalties, average and failure are distinct',()=>{
 const base=prepare(newCareer('unit1','Learning','Yeezy'))
 const poor=(id:string)=>Math.max(0,lessons[id].answers.findIndex(a=>a.rating==='poor'))
 const a=decide(base,best('prototype')), b=decide(base,poor('prototype'))
 assert.ok(a.run!.demand>b.run!.demand)
 const second=(g:Career)=>decide(nextWeek(studyAll(acknowledge(g))),0)
 assert.ok(second(a).history.at(-1)!.reach>second(b).history.at(-1)!.reach)
 assert.equal(outcome(playUnit(base,poor).game),'average')
 const low={...base,cash:12,stock:0}
 const closed=playUnit(low,poor).game
 assert.equal(outcome(closed),'failed')
 assert.equal(closed.run?.phase,'ending')
 assert.equal(unitCovered(closed.run!),false)
})
test('legacy business and response migrate and Undo restores the precise pre-week state',()=>{
 const legacy={...trade(newCareer('unit1','Standard','Yeezy'),0),frq:'My older submission'}
 const prepared=prepare(legacy)
 assert.equal(prepared.cash,legacy.cash)
 assert.equal(prepared.run?.cases['1']?.response,legacy.frq)
 assert.notEqual(nextSituation(prepared)?.id,'prototype')
 const api=useCareer.getState()
 api.import(0,legacy)
 api.update(s=>decide(s,0))
 api.update(acknowledge,false)
 api.update(s=>nextWeek(studyAll(s)),false)
 api.undo()
 assert.deepEqual(useCareer.getState().slots[0]?.game,legacy)
})

test('every required term and calculation is assessed, retries change the prompt, and bankruptcy study preserves finances',()=>{
 let g=prepare({...newCareer('unit1','Learning','Yeezy'),cash:12,stock:0})
 g=studyAll(acknowledge(decide(g,2)),false)
 const firstResult=Object.entries(g.study!).find(([id])=>id.startsWith('word:'))!
 assert.equal(firstResult[1].correct,0)
 g=nextWeek(g)
 assert.equal(outcome(g),'failed')
 g=beginStudyOnly(g)
 const cash=g.cash
 const ledger=g.history
 for(let i=0;i<9&&g.run?.phase!=='ending';i++)g=nextWeek(studyAll(g))
 g=studyAll(g)
 assert.equal(studyProgress(g).completion,100)
 assert.equal(g.history,ledger)
 assert.equal(g.cash,cash)
 assert.ok(g.study?.[firstResult[0]]?.attempts===2)
 assert.equal(wordItems.filter(e=>e.topic[0]==='1').length,studyProgress(g).mastered.length)
 assert.equal(studyProgress(g).methods,formulaItems.filter(e=>e.topic[0]==='1').length)
})
test('a queued product and ad trade in the shared ledger and keep per-product stock consistent',()=>{
 const g=prepare(newCareer('unit1','Learning','Yeezy'))
 const office={...officeOf(g),product:'trail' as const,price:135,quantity:18,launched:['runner','trail'] as const,
   planned:{product:'trail' as const,budget:400,channel:'Social video' as const,audience:'Collectors' as const,cta:'Shop the Trail Form'}}
 const base=decide(g,0)
 const next=decide({...g,office:{...office,launched:[...office.launched]}},0)
 assert.equal(next.history.at(-1)!.made,18)
 assert.equal(next.office?.ads.at(-1)?.spend,400)
 assert.equal(next.history.at(-1)!.marketing,base.history.at(-1)!.marketing+400)
 assert.ok(next.history.at(-1)!.reach>base.history.at(-1)!.reach)
 assert.equal(next.office?.planned,undefined)
 assert.equal(stockByProduct(next).runner,g.stock)
 assert.equal(Object.values(stockByProduct(next)).reduce((a,b)=>a+b),next.stock)
 assert.ok(validCareer(JSON.parse(JSON.stringify(next))))
})

test('campaign feedback links every question to documented glossary entries',async()=>{
 const {unitScenes}=await import('../src/campaign.ts')
 const {question,checkpoint,questionKeywords}=await import('../src/study.ts')
 const {scenarioKeywords}=await import('../src/question-keywords.ts')
 const {keywordGuidance}=await import('../src/glossary/guidance.ts')
 for(const scene of [...unitScenes('1'),...unitScenes('2')]){
  assert.ok(scenarioKeywords(scene.id).length>0)
  const review=checkpoint(scene.topic,scene.id)
  assert.ok(questionKeywords(review).length>0)
  assert.ok(review.choices.every(choice=>choice.reason))
 }
 for(const item of [...wordItems,...formulaItems]){
  const q=question(item.id,false,1)!
  assert.equal(q.choices.filter(choice=>choice.correct).length,1)
  assert.ok(questionKeywords(q).every(({entry,application})=>entry.page&&keywordGuidance(entry,application)?.application))
  assert.ok(questionKeywords(q).length>0)
 }
})

test('written assessment scores and marked criteria survive a save round trip',()=>{
 for(const [unit,total] of [['1',10],['2',13]] as const){
  const game=prepare(newCareer(unit==='1'?'unit1':'unit2','Learning','Yeezy'))
  const marked=Array.from({length:total},(_,i)=>i)
  const saved=leaveCase(submitCase(game,'A written response'),total,marked)
  assert.ok(validCareer(JSON.parse(JSON.stringify(saved))))
  assert.deepEqual(saved.run?.cases[unit]?.marked,marked)
  assert.equal(saved.run?.phase,'weekly')
  assert.equal(validCareer(leaveCase(submitCase(game,'A written response'),total+1)),false)
 }
})

test('each sourced keyword has distinct plain-language guidance and an exam tip',async()=>{
 const {entries}=await import('../src/glossary/data.ts')
 const {keywordGuidance}=await import('../src/glossary/guidance.ts')
 for (const entry of entries){
  if(entry.review){
   assert.equal(keywordGuidance(entry),undefined)
   continue
  }
  const guidance=keywordGuidance(entry,undefined,'Example Shop')
  assert.ok(guidance?.simple&&guidance.simple!==entry.definition,entry.term)
  assert.ok(guidance?.application.includes('Example Shop'),entry.term)
  assert.ok(guidance?.tip,entry.term)
 }
})
