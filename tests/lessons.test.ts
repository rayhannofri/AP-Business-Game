import assert from 'node:assert/strict'
import test from 'node:test'
import { scenarios } from '../src/curriculum.ts'
import { campaign, current, newCareer, trade, type Career } from '../src/engine.ts'
import { afterDecision, answerPractice, completePractice, continueDecision, duePractice, hasLesson, lessons } from '../src/lessons.ts'
import { useCareer, validCareer } from '../src/store.ts'

test('every shipped scenario has four grounded explanations and one best answer',()=>{
 for(const scene of scenarios){
  assert.ok(hasLesson(scene.id))
  const lesson=lessons[scene.id]
  assert.ok(lesson.source.length>0&&lesson.terms.length>0)
  assert.equal(lesson.answers.length,scene.choices.length)
  assert.equal(lesson.answers.filter(answer=>answer.rating==='best').length,1)
  assert.equal(new Set(lesson.answers.map(answer=>answer.why)).size,4)
  assert.ok(lesson.practice.options[lesson.practice.answer])
 }
})

test('lesson scheduling leaves the entire simulated business outcome intact',()=>{
 for(const mode of ['career','unit1','unit2','sandbox'] as const){
  for(let choice=0;choice<4;choice++){
   const game=newCareer(mode,'Learning','Yeezy')
   const traded=trade(game,choice)
   const reviewed=afterDecision(traded,current(game)!,choice)
   if(mode==='sandbox'){assert.equal(reviewed,traded);continue}
   const {learning,...business}=reviewed
   assert.deepEqual(business,traded)
   assert.equal(learning?.pending?.choice,choice)
   assert.equal(validCareer(JSON.parse(JSON.stringify(reviewed))),true)
  }
 }
})

test('practice appears after an intervening decision and completion leaves week and cash intact',()=>{
 const initial=newCareer('unit1','Learning','Yeezy')
 let game=afterDecision(trade(initial,1),current(initial)!,1)
 const total=campaign(game.mode).length
 assert.equal(duePractice(game,total),undefined)
 game=continueDecision(game)
 assert.equal(duePractice(game,total),undefined)
 game=continueDecision(afterDecision(trade(game,0),current(game)!,0))
 assert.equal(duePractice(game,total),'prototype')
 const business=game.history
 const cash=game.cash
 const week=game.week
 game=answerPractice(game,'prototype',1)
 assert.equal(game.learning?.reviews.prototype?.response,1)
 game=completePractice(game,'prototype')
 assert.equal(duePractice(game,total),undefined)
 assert.deepEqual(game.history,business)
 assert.equal(game.cash,cash)
 assert.equal(game.week,week)
})

test('final decisions can surface practice before career review',()=>{
 let game:Career=newCareer('unit1','Learning','Yeezy')
 for(const choice of [0,0,3])game=continueDecision(afterDecision(trade(game,choice),current(game)!,choice))
 assert.equal(duePractice(game,campaign(game.mode).length),'disclosure')
})

test('acknowledging the review preserves the Standard undo checkpoint',()=>{
 const api=useCareer.getState()
 api.start(0,'unit1','Standard','Yeezy')
 const before=useCareer.getState().slots[0]!.game
 api.update(game=>afterDecision(trade(game,1),current(game)!,1))
 api.update(continueDecision,false)
 api.undo()
 assert.deepEqual(useCareer.getState().slots[0]!.game,before)
})
