import { inventoryCosts } from './office.ts'
import { assessmentTotal } from './assessments.ts'
import { finalRetries, missingTopic, recordStudy, topicQueue, type Question } from './study.ts'
import { scenarios, type Scenario } from './curriculum.ts'
import { additionalScenarios } from './campaign-content.ts'
import { campaign, overhead, status, trade, unitCost, type Career } from './engine.ts'
import { afterDecision, continueDecision, hasLesson, lessons } from './lessons.ts'

export type Unit='1'|'2'
export type Ending='successful'|'average'|'failed'
type Result={id:string;choice:number;ledger:number;satisfaction:number;trust:number;quality:number;morale:number;unfilled:number}
type Case={response:string;score?:number;marked?:number[];format?:2;legacy?:true}
export type Run={
 unit:Unit;phase:'decision'|'case'|'weekly'|'ending';covered:string[];results:Result[];
 studyOnly?:true;cases:Partial<Record<Unit,Case>>;satisfaction:number;demand:number;
}
export const unitScenes=(unit:Unit)=>[...scenarios,...additionalScenarios].filter(scene=>scene.topic[0]===unit).sort((a,b)=>a.topic.localeCompare(b.topic))
export function prepare(game:Career):Career {
 if(game.run||game.mode==='sandbox')return game
 const past=campaign(game.mode).slice(0,game.index).map(scene=>scene.id)
 const unit=game.mode==='unit2'?'2':'1'
 const legacyUnit=game.mode==='unit1'?'1':'2'
 return {...game,run:{unit,phase:status(game)==='failed'?'ending':'decision',covered:past,results:[],cases:game.frq?.trim()?{[legacyUnit]:{response:game.frq,legacy:true}}:{},satisfaction:Math.round((game.trust+game.quality)/2),demand:0}}
}
export function nextSituation(game:Career){
 const run=game.run
 if(!run||run.phase!=='decision'||run.studyOnly)return
 return unitScenes(run.unit).find(scene=>!run.covered.includes(scene.id))
}
export function decide(game:Career,choice:number){
 const planned=prepare(game)
 const run=planned.run
 const scene=nextSituation(planned)
 if(!run||!scene||planned.learning?.pending)return game
 const next=trade(planned,choice,scene)
 if(next===planned)return game
 const row=next.history.at(-1)!
 const rating=lessons[scene.id].answers[choice].rating
 const unfilled=row.unfilled??0
 const satisfaction=Math.max(0,Math.min(100,Math.round(run.satisfaction*.58+(next.trust+next.quality)*.21-Math.min(12,unfilled*.23))))
 const morale=Math.max(0,Math.min(100,next.morale+(rating==='best'?1:rating==='poor'?-3:0)))
 const persistent=(rating==='best'?6:rating==='poor'?-10:-2)+(row.price>150?-4:0)-Math.min(8,Math.floor(unfilled/4))
 const demand=Math.max(-48,Math.min(40,Math.round(run.demand*.65)+persistent))
 return afterDecision({...next,morale,run:{...run,satisfaction,demand,covered:[...run.covered,scene.id],
  results:[...run.results,{id:scene.id,choice,ledger:next.history.length-1,satisfaction,trust:next.trust,quality:next.quality,morale,unfilled}]}},scene,choice)
}
export const unitCovered=(run:Run)=>unitScenes(run.unit).every(scene=>run.covered.includes(scene.id))
export function acknowledge(raw:Career):Career{
 const game=prepare(raw)
 if(!game.run||!game.learning?.pending)return raw
 const {run}=game
 const phase=status(game)!=='failed'&&unitCovered(run)&&!run.cases[run.unit]?'case':'weekly'
 return {...continueDecision(game),run:{...run,phase} as Run}
}
export function submitCase(raw:Career,response:string):Career{
 const game=prepare(raw)
 if(!game.run||!response.trim()||response.length>6000)return raw
 const run=game.run
 return {...game,run:{...run,cases:{...run.cases,[run.unit]:{response:response.trim(),format:2}}}}
}
export function leaveCase(raw:Career,score?:number,marked?:number[]):Career{
 const game=prepare(raw)
 const run=game.run
 if(!run||!run.cases[run.unit])return raw
 return {...game,run:{...run,phase:'weekly',cases:{...run.cases,[run.unit]:{...run.cases[run.unit],score,marked}}}}
}
export function nextWeek(raw:Career):Career{
 const game=prepare(raw)
 const run=game.run
 if(!run||run.phase!=='weekly'||currentStudy(game).length)return raw
 if((outcome(game)==='failed'&&!run.studyOnly)||(run.studyOnly?!missingTopic(game):unitCovered(run)))return {...game,run:{...run,phase:'ending'} as Run}
 return {...game,week:game.week+(run.studyOnly||run.results.length?1:0),run:{...run,phase:'decision'} as Run}
}
export function nextUnit(game:Career):Career{
 const run=game.run
 if(!run||game.mode!=='career'||run.unit!=='1'||run.phase!=='ending'||currentStudy(game).length||(outcome(game)==='failed'&&!run.studyOnly))return game
 const updated={...run,unit:'2' as const,phase:'decision' as const}
 if(unitCovered(updated))return {...game,run:{...updated,phase:updated.cases['2']?'ending':'case'} as Run}
 return {...game,week:game.week+1,run:updated}
}
export function outcome(game:Career):Ending{
 const recent=game.history.slice(-3)
 const average=recent.reduce((sum,row)=>sum+row.profit,0)/Math.max(1,recent.length)
 if(status(game)==='failed'||(game.cash<overhead(game)&&average<0))return 'failed'
 if(game.cash>=overhead(game)*4&&average>=overhead(game)&&game.trust>=72&&(game.run?.satisfaction??0)>=65)return 'successful'
 return 'average'
}
export function valuation(game:Career){
 const recent=game.history.slice(-3)
 const average=recent.reduce((sum,row)=>sum+row.profit,0)/Math.max(1,recent.length)
 return Math.max(0,game.cash-(game.city?.debt??0)+(outcome(game)==='failed'?game.stock*40:Object.values(inventoryCosts(game,unitCost)).reduce((sum,cost)=>sum+cost,0))+(outcome(game)==='failed'?0:Math.max(0,Math.round(average*8))))
}
export function assessment(game:Career){
 const run=game.run!
 const scenes=unitScenes(run.unit)
 const rated=scenes.flatMap<{scene:Scenario;points:number;row?:Result}>(scene=>{
  const row=run.results.find(r=>r.id===scene.id)
  if(row){
   const rating=lessons[scene.id].answers[row.choice].rating
   return [{scene,points:rating==='best'?1:rating==='reasonable'?.5:0,row}]
  }
  const old=game.mastery[scene.topic]
  return run.covered.includes(scene.id)&&old?[{scene,points:old.applied?1:0,row:undefined}]:[]
 })
 const points=rated.reduce((sum,r)=>sum+r.points,0)
 return {rated,score:rated.length?Math.round(100*points/rated.length):null}
}
export function validRun(value:unknown,game:Career){
 if(value===undefined)return true
 if(!value||typeof value!=='object'||game.mode==='sandbox')return false
 const run=value as Run
 return (run.unit==='1'||run.unit==='2')&&(game.mode==='career'||game.mode==='unit'+run.unit)&&(run.studyOnly===undefined||run.studyOnly===true)
  && ['decision','case','weekly','ending'].includes(run.phase)&&Number.isFinite(run.satisfaction)&&Number.isFinite(run.demand)
  && Array.isArray(run.covered)&&run.covered.every(hasLesson)&&new Set(run.covered).size===run.covered.length
  && Array.isArray(run.results)&&run.results.every(r=>r&&hasLesson(r.id)&&run.covered.includes(r.id)&&!!lessons[r.id].answers[r.choice]
   && Number.isInteger(r.ledger)&&r.ledger>=0&&r.ledger<game.history.length&&[r.satisfaction,r.trust,r.quality,r.morale,r.unfilled].every(Number.isFinite))
  && !!run.cases&&typeof run.cases==='object'&&!Array.isArray(run.cases)&&Object.entries(run.cases).every(([unit,c])=>
   (unit==='1'||unit==='2')&&c&&typeof c.response==='string'&&c.response.length<=6000&&(c.score===undefined||Number.isInteger(c.score)&&c.score>=0&&c.score<=(c.format===2?assessmentTotal(unit as Unit):4))&&(c.format===undefined||c.format===2)
   &&(c.marked===undefined||c.format===2&&Array.isArray(c.marked)&&c.marked.length===c.score
    &&new Set(c.marked).size===c.marked.length&&c.marked.every(i=>Number.isInteger(i)&&i>=0&&i<assessmentTotal(unit as Unit))))
}

export function beginStudyOnly(raw:Career):Career{
 const game=prepare(raw)
 if(!game.run||game.run.phase!=='ending'||outcome(game)!=='failed')return raw
 return {...game,run:{...game.run,studyOnly:true,phase:missingTopic(game)?'decision':'ending'}}
}
export function currentStudy(game:Career):Question[]{
 const run=game.run
 if(!run||game.learning?.pending)return []
 if(run.phase==='ending'){
  if(outcome(game)==='failed'&&!run.studyOnly)return []
  const missing=missingTopic(game)
  const scene=unitScenes(run.unit).find(s=>s.topic===missing)
  return scene?topicQueue(game,scene.topic,scene.id):finalRetries(game,run.unit)
 }
 if(run.studyOnly&&run.phase==='decision'){
  const scene=unitScenes(run.unit).find(s=>s.topic===missingTopic(game))
  return scene?topicQueue(game,scene.topic,scene.id):[]
 }
 if(run.phase==='weekly'||run.phase==='case'){
  if(run.studyOnly)return []
  const latest=run.results.at(-1)
  const scene=latest&&unitScenes(run.unit).find(s=>s.id===latest.id)
  return scene?topicQueue(game,scene.topic,scene.id):[]
 }
 return []
}
export function studyChoice(raw:Career,q:Question,choice:number):Career{
 const game=prepare(raw)
 if(currentStudy(game)[0]?.id!==q.id)return raw
 const next=recordStudy(game,q,choice)
 const run=next.run
 if(!run||next===game)return raw
 if(run.studyOnly&&run.phase==='decision'&&missingTopic(game)!==missingTopic(next)){
  const completed=unitScenes(run.unit).find(s=>s.topic===missingTopic(game))
  return {...next,run:{...run,phase:'weekly',covered:completed&&!run.covered.includes(completed.id)?[...run.covered,completed.id]:run.covered}}
 }
 // The applied mini-case informs next week's demand forecast. Vocabulary attempts do not change cash.
 if(!run.studyOnly&&q.id.startsWith('case:')&&run.phase!=='ending'){
  return {...next,run:{...run,demand:Math.max(-48,Math.min(40,run.demand+(q.choices[choice].correct?2:-2)))}}
 }
 return next
}
