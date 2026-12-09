import { calculationKeywords, explainKeyword, miniCaseAlternative, miniCaseKeywords, recallApplication } from './question-keywords.ts'
import { entries, formulas, sources, topicOrder } from './glossary/data.ts'
import { topics, type Topic } from './curriculum.ts'
import type { Career } from './engine.ts'
import { lessons } from './lessons.ts'

export type StudyAnswer={attempts:number;correct:number;lastCorrect:boolean;week:number;lastChoice?:string}
export type Study=Record<string,StudyAnswer>
const calculations=[
 ['A pair sells for $140 and costs $65 to make. Find the value captured per pair.', '$75', '$65', '$140', '$205', '$140 − $65 = $75.'],
 ['Sales brought in $8,500 and total costs were $6,200. Find profit.', '$2,300', '$6,200', '$8,500', '$14,700', '$8,500 − $6,200 = $2,300.'],
 ['Weekly fixed costs are $900 and output is 60 pairs. Find fixed cost per pair.', '$15', '$60', '$90', '$540', '$900 ÷ 60 pairs = $15 per pair.'],
 ['Acquiring 24 buyers cost $480 in promotion and $120 in sales support. Find CAC.', '$25', '$20', '$5', '$60', '($480 + $120) ÷ 24 = $25 per new buyer.'],
 ['A buyer is expected to place three $80 orders over the relationship. Estimate lifetime value using revenue.', '$240', '$80', '$160', '$320', 'Add the projected revenue from all three orders: 3 × $80 = $240.'],
 ['A customer spends $150 and earns 4% cashback. How much is returned?', '$6', '$4', '$15', '$60', '$150 × 0.04 = $6.'],
 ['A shoe costs $65 and sells for $130. Find markup on cost.', '100%', '50%', '65%', '200%', '($130 − $65) ÷ $65 × 100 = 100%.'],
 ['A shoe costs $60 and sells for $100. Find gross margin.', '40%', '60%', '66.7%', '100%', '($100 − $60) ÷ $100 × 100 = 40%.'],
 ['A shoe costs $80 and the studio adds a 25% markup. Find the selling price.', '$100', '$105', '$60', '$125', '$80 + ($80 × 0.25) = $100.'],
 ['A price-sensitivity graph shows a marginal cheapness point of $90 and marginal expensiveness of $140. Identify the acceptable range.', '$90–$140', '$0–$90', '$115–$140', '$90–$115', 'Read the lower and upper bounds at the labeled marginal points.'],
] as const
const practiceFormulas=formulas.filter(f=>!f.review)
export const wordItems=entries.filter(e=>!e.review).map(e=>({...e,id:`word:${e.topic}:${e.term}`}))
export const formulaItems=practiceFormulas.map((e,i)=>({...e,id:`formula:${e.name}`,question:calculations[i]}))
const wordsById=new Map(wordItems.map(e=>[e.id,e]))
const formulasById=new Map(formulaItems.map(e=>[e.id,e]))
const allIds=new Set([...wordsById.keys(),...formulasById.keys(),...topicOrder.map(t=>`case:${t}`)])
export function permute<T>(values:readonly T[],key:string):T[]{
 let seed=2166136261
 for(const c of key)seed=Math.imul(seed^c.charCodeAt(0),16777619)
 const order=[...values]
 for(let i=order.length-1;i>0;i--){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5
  const j=(seed>>>0)%(i+1)
  const item=order[i];order[i]=order[j];order[j]=item
 }
 return order
}
type Choice={label:string;reason:string;correct:boolean}
export type Question={id:string;topic:Topic;prompt:string;source:string;choices:Choice[];sceneId?:string}
export function question(id:string,alternate:boolean,week:number):Question|undefined{
 const word=wordsById.get(id)
 if(word){
  const same=wordItems.filter(e=>e.topic===word.topic&&e.id!==id)
  const related=wordItems.filter(e=>e.topic!==word.topic&&e.topic[0]===word.topic[0])
  const choices=[word,...permute(same,id+'d').slice(0,3)]
  if(choices.length<4)choices.push(...permute(related,id+'x').slice(0,4-choices.length))
  const example=word.term==='Penetration pricing'&&!alternate
  const reverse=!example&&(wordItems.indexOf(word)%4===1)!==alternate
  const prompt=example?'Yeezy launches a sneaker at a low initial price to attract customers and quickly gain market share. Which pricing strategy is it using?':reverse?`Which definition matches “${word.term}”?`:`Which term matches this description? ${word.definition}`
  return {id,topic:word.topic,prompt,
   source:`${sources[word.source]} · PDF p. ${word.page}`,choices:permute(choices,id+week+String(alternate)).map(e=>({label:reverse?e.definition:e.term,reason:`${e.term} · ${e.definition}`,correct:e.id===id}))}
 }
 const formula=formulasById.get(id)
 if(!formula)return
 const [prompt,best,...other]=formula.question
 const [a,b,c,steps]=other
 const labels=alternate?[steps,a,b,c]:[best,a,b,c]
 return {id,topic:formula.topic,prompt:alternate?`Which calculation correctly solves this problem? ${prompt}`:prompt,source:`${sources[formula.source]} · PDF p. ${formula.page}`,
  choices:permute(labels,id+week+String(alternate)).map(label=>({label,correct:label===labels[0],reason:label===labels[0]?`${steps} ${formula.expression}`:`This result does not follow ${formula.expression}. ${steps}`}))}
}
export function checkpoint(topic:Topic,id:string):Question{
 const lesson=lessons[id]
 return {id:`case:${topic}`,sceneId:id,topic,prompt:lesson.practice.prompt,source:lesson.source,
  choices:permute(lesson.practice.options.map((label,i)=>({label,correct:i===lesson.practice.answer,reason:i===lesson.practice.answer?lesson.practice.why:miniCaseAlternative(id,i)})),id+'checkpoint')}
}
const requiredFor=(topic:Topic)=>[...wordItems.filter(e=>e.topic===topic),...formulaItems.filter(e=>e.topic===topic)]
const had=(g:Career,id:string)=>Boolean(g.study?.[id]?.attempts)
export function studyProgress(game:Career,unit=game.run?.unit??'1'){
 const words=wordItems.filter(e=>e.topic[0]===unit)
 const methods=formulaItems.filter(e=>e.topic[0]===unit)
 const all=[...words,...methods]
 const attempted=all.filter(e=>had(game,e.id))
 const correct=attempted.reduce((sum,e)=>sum+(game.study?.[e.id]?.correct??0),0)
 const tries=attempted.reduce((sum,e)=>sum+(game.study?.[e.id]?.attempts??0),0)
 return {words:words.length,covered:words.filter(e=>had(game,e.id)).length,methods:methods.length,methodsCovered:methods.filter(e=>had(game,e.id)).length,
  completion:Math.round(100*attempted.length/Math.max(1,all.length)),accuracy:tries?Math.round(100*correct/tries):null,
  mastered:words.filter(e=>game.study?.[e.id]?.lastCorrect),weak:all.filter(e=>!game.study?.[e.id]?.lastCorrect),topics:topicOrder.filter(t=>t[0]===unit&&requiredFor(t).every(e=>had(game,e.id))).length}
}
export function missingTopic(game:Career,unit=game.run?.unit??'1'){
 return topicOrder.find(t=>t[0]===unit&&(!had(game,`case:${t}`)||requiredFor(t).some(e=>!had(game,e.id))))
}
export function topicQueue(game:Career,topic:Topic,sceneId:string):Question[]{
 const own=requiredFor(topic).filter(e=>!had(game,e.id)).map(e=>question(e.id,false,game.week)!)
 const currentCase=checkpoint(topic,sceneId)
 if(!had(game,currentCase.id))own.push(currentCase)
 const future=[...wordItems,...formulaItems].filter(e=>e.topic[0]===topic[0]&&e.topic!==topic)
 const already=future.filter(e=>game.study?.[e.id]?.attempts===2&&game.study[e.id].week===game.week).length
 const retry=future.filter(e=>{const a=game.study?.[e.id];return a?.attempts===1&&!a.lastCorrect&&a.week<game.week}).slice(0,Math.max(0,4-already))
 return [...retry.map(e=>question(e.id,true,game.week)!),...own]
}
export function finalRetries(game:Career,unit: '1'|'2'){
 return [...wordItems,...formulaItems].filter(e=>e.topic[0]===unit&&game.study?.[e.id]?.attempts===1&&!game.study[e.id].lastCorrect).map(e=>question(e.id,true,game.week)!)
}
export function recordStudy(game:Career,question:Question,choice:number):Career{
 const selected=question.choices[choice]
 if(!selected||!allIds.has(question.id))return game
 const prior=game.study?.[question.id]
 if((prior?.attempts??0)>=2||(prior?.lastCorrect??false))return game
 return {...game,study:{...game.study,[question.id]:{attempts:(prior?.attempts??0)+1,correct:(prior?.correct??0)+Number(selected.correct),lastCorrect:selected.correct,week:game.week,lastChoice:selected.label}}}
}
export function validStudy(value:unknown){
 return value===undefined||!!value&&typeof value==='object'&&!Array.isArray(value)&&Object.entries(value).every(([id,a])=>
  allIds.has(id)&&a&&Number.isInteger(a.attempts)&&a.attempts>=1&&a.attempts<=2&&Number.isInteger(a.correct)&&a.correct>=0&&a.correct<=a.attempts&&
  typeof a.lastCorrect==='boolean'&&(a.lastChoice===undefined||typeof a.lastChoice==='string'&&a.lastChoice.length<1000)&&Number.isSafeInteger(a.week)&&a.week>0)
}
export const topicTitle=(topic:Topic)=>topics[topic][0]


export function questionKeywords(q:Question){
 if(q.sceneId)return miniCaseKeywords(q.sceneId,lessons[q.sceneId].practice.why)
 const formula=formulasById.get(q.id)
 if(formula)return calculationKeywords(formula.name,formula.question[5])
 const word=wordsById.get(q.id)
 return word?[explainKeyword(word.term,recallApplication(word.term)??`The review asks you to distinguish this definition from the other concepts in Topic ${word.topic}.`)]:[]
}
