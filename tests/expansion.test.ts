import test from 'node:test'
import assert from 'node:assert/strict'
import { startPath, startEndless, newGamePlus, recordAchievements } from '../src/expansion.ts'
import { hireApplicant, payroll, publish, updateEmployee } from '../src/operations.ts'
import { prepare } from '../src/campaign.ts'
import { current, trade } from '../src/engine.ts'
import { formulaItems, wordItems, type Study } from '../src/study.ts'
import { validCareer } from '../src/store.ts'

test('recovery and team management update the shared save and real payroll',()=>{
 const start=startPath('recovery','Learning')
 assert.equal(start.city?.debt,2200)
 const hired=hireApplicant(start,'aria')
 assert.equal(hired.cash,start.cash-600)
 assert.equal(payroll(hired),225)
 const trained=updateEmployee(hired,'aria','train')
 assert.equal(trained.cash,hired.cash-180)
 const wage=updateEmployee(trained,'aria',{wage:300})
 assert.equal(payroll(wage),300)
 assert.ok(validCareer(recordAchievements(wage)))
 assert.ok(recordAchievements(wage).expansion?.achievements?.includes('employee'))
})
test('social posts persist, affect next trading relevance and cannot be repeated the same week',()=>{
 const start=startPath('story','Learning')
 const post={message:'New release this week',product:'Runner',objective:'Conversion' as const,audience:'Collectors'}
 const published=publish(start,post)
 assert.ok(published.pending>start.pending)
 assert.equal(publish(published,post),published)
 assert.ok(validCareer(published))
})
test('endless unlocks after graduation and plus carries academic records without skipping fresh assessments',()=>{
 const initial=prepare(startPath('story','Learning'))
 assert.equal(startEndless(initial),initial)
 const study:Study=Object.fromEntries([...wordItems,...formulaItems,...['1.1','1.2','1.3','1.4','1.5','1.6','1.7','1.8','2.1','2.2','2.3','2.4','2.5','2.6','2.7'].map(topic=>({id:'case:'+topic}))].map(item=>[item.id,{attempts:1,correct:1,lastCorrect:true,week:1}]))
 const completed={...initial,study,run:{...initial.run!,unit:'2' as const,phase:'ending' as const,cases:{'1':{response:'One'},'2':{response:'Two'}}}}
 const endless=startEndless(completed)
 assert.ok(endless.expansion?.endless)
 assert.ok(current({...endless,index:100}))
 const next=trade(endless,0)
 assert.equal(next.week,endless.week+1)
 const plus=newGamePlus(completed,'Learning','Labubu')
 assert.ok(plus.expansion?.priorStudy&&plus.expansion.archive?.length)
 assert.equal(plus.study,undefined)
 assert.ok(validCareer(plus))
})

test('creator sponsorship charges its fee and rewards a matching audience',()=>{
 const game=startPath('story','Learning')
 const post={message:'Launch day',product:'Runner',objective:'Awareness' as const,creator:'sole' as const}
 const match=publish(game,{...post,audience:'Collectors'})
 const mismatch=publish(game,{...post,audience:'Commuters'})
 assert.equal(game.cash-match.cash,350)
 assert.ok(match.posts![0].reach>mismatch.posts![0].reach)
 assert.ok(validCareer(JSON.parse(JSON.stringify(match))))
 const lowCash={...game,cash:349}
 assert.equal(publish(lowCash,{...post,audience:'Collectors'}),lowCash)
})
