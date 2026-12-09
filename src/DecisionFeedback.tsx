import { inventoryCosts } from './office'
import { KeywordFeedback } from './KeywordFeedback'
import { miniCaseAlternative, miniCaseKeywords, scenarioKeywords } from './question-keywords'
import { topics } from './curriculum'
import { unitCost, type Career, type Ledger } from './engine'
import { lessons, ratingText, scenarioFor, type DecisionId } from './lessons'

const dollars=(value:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(value)
const unitName=(topic:string)=>topic.startsWith('1')?'Unit 1 · Business, Competition, and New Ideas':'Unit 2 · Marketing'
const letter=(index:number)=>String.fromCharCode(65+index)

function Calculations({row,game,priceCase}:{row:Ledger;game:Career;priceCase:boolean}){
 const gross=row.revenue-row.cogs
 const productionCost=row.unitProductionCost??unitCost
 const perPair=row.price-productionCost
 const change=row.endCash-row.startCash
 const priorStock=game.stock-row.made+row.sold
 const entries=[
  ['Sales revenue',`${row.sold} pairs sold × ${dollars(row.price)} = ${dollars(row.revenue)}`],
  ['Cost of goods sold',row.unitProductionCost===undefined?`${row.sold} pairs sold × ${dollars(unitCost)} = ${dollars(row.cogs)}`:`${dollars(row.cogs)} allocated to ${row.sold} pairs sold at their weighted average inventory cost.`],
  ['Gross profit',`${dollars(row.revenue)} − ${dollars(row.cogs)} = ${dollars(gross)}`],
  ['Net profit',`${dollars(gross)} − ${dollars(row.overhead)} overhead − ${dollars(row.marketing)} decision expense = ${dollars(row.profit)}`],
  ['Cash paid for production',`${row.made} pairs made × ${dollars(productionCost)} = ${dollars(row.production)}`],
  ['Cash change',`${dollars(row.revenue)} − ${dollars(row.production)} production − ${dollars(row.overhead)} overhead − ${dollars(row.marketing)} decision expense = ${dollars(change)}`],
  ['Closing cash',`${dollars(row.startCash)} opening cash ${change<0?'−':'+'} ${dollars(Math.abs(change))} = ${dollars(row.endCash)}`],
  ['Ending inventory',`${priorStock} opening pairs + ${row.made} made − ${row.sold} sold = ${game.stock} pairs at ${dollars(Object.values(inventoryCosts(game,unitCost)).reduce((sum,cost)=>sum+cost,0))} production cost`],
 ]
 if(priceCase)entries.push(
  ['Gross profit per newly made pair',`${dollars(row.price)} selling price − ${dollars(productionCost)} unit production cost = ${dollars(perPair)}`],
  ['Markup on cost',`${dollars(perPair)} ÷ ${dollars(productionCost)} × 100 = ${(perPair/productionCost*100).toFixed(1)}%`],
  ['Gross margin on a newly made pair',`${dollars(perPair)} ÷ ${dollars(row.price)} × 100 = ${(perPair/row.price*100).toFixed(1)}%`],
 )
 return <section className="feedback-finances">
  <h3>Financial consequences</h3>
  <p>{row.made} pairs were produced and {row.sold} sold. Making stock uses cash right away. Cost of goods sold counts only the cost of the pairs sold.</p>
  <p>{row.profit<0?`Gross profit fell ${dollars(-row.profit)} short of weekly overhead and decision expenses.`:`Sales covered product costs, overhead, and decision expenses, leaving ${dollars(row.profit)} in net profit.`} {change===row.profit?'Cash change matched net profit because production costs paid matched the cost of units sold.':change<row.profit?'Cash rose by less than profit, or fell further, because this week’s production used more cash than the cost of the pairs sold.':'Cash performed better than net profit because part of the week’s sales came from inventory already paid for.'}</p>
  <dl>{entries.map(([name,math])=><div key={name}><dt>{name}</dt><dd>{math}</dd></div>)}</dl>
 </section>
}

export function DecisionFeedback({id,choice,game,row,order=[0,1,2,3],canUndo,onContinue,onUndo}:{id:DecisionId;choice:number;game:Career;row:Ledger;order?:number[];canUndo:boolean;onContinue:()=>void;onUndo:()=>void}){
 const lesson=lessons[id]
 const scene=scenarioFor(id)
 const selected=lesson.answers[choice]
 const bestIndex=lesson.answers.findIndex(answer=>answer.rating==='best')
 return <>
  <section className={`decision-result rating-${selected.rating}`}>
   <small>{ratingText[selected.rating]}</small>
   <h3>{selected.rating==='best'?'You chose the best answer':`Best answer · ${letter(order.indexOf(bestIndex))}. ${scene.choices[bestIndex].label}`}</h3>
   <p>{unitName(scene.topic)} · Topic {scene.topic} · {topics[scene.topic][0]}</p>
   <p>{lesson.priority}</p>
  </section>
  <KeywordFeedback key={id} keywords={scenarioKeywords(id)} business={game.name}/>
  <section className="answer-breakdown" aria-label="Answer breakdown">
   <h3>Answer breakdown</h3>
   {[bestIndex,...lesson.answers.map((_,i)=>i).filter(i=>i!==bestIndex)].map(i=>{
    const answer=lesson.answers[i]
    return <article key={i} className={`card answer-card rating-${answer.rating}`}>
     <small>{i===bestIndex?'Best answer':ratingText[answer.rating]}{i===choice?' · Your answer':''}</small>
     <h3>{letter(order.indexOf(i))}. {scene.choices[i].label}</h3>
     <p>{answer.why}</p>
    </article>
   })}
  </section>
  <p><strong>Studio outcome</strong> · {game.last}</p>
  <Calculations row={row} game={game} priceCase={id==='prices'}/>
  {game.pending>0&&<p>This choice adds {game.pending} points to next week’s campaign relevance.</p>}
  <div className="inline feedback-actions">
   <button className="gold" onClick={onContinue}>Continue</button>
   <button disabled={!canUndo} onClick={onUndo}>Undo Decision</button>
  </div>
  {!canUndo&&<small>{game.difficulty==='Expert'?'Expert difficulty has undo disabled.':'This save has no decision checkpoint to undo.'}</small>}
 </>
}

export function ConceptPractice({id,response,onAnswer,onContinue,business}:{id:DecisionId;business?:string;response?:number;onAnswer:(choice:number)=>void;onContinue:()=>void}){
 const lesson=lessons[id]
 const {topic}=scenarioFor(id)
 const practice=lesson.practice
 return <>
  <p className="muted">{unitName(topic)} · Topic {topic} · {topics[topic][0]}</p>
  <p>{practice.prompt}</p>
  <div className="choices">{practice.options.map((text,i)=><button disabled={response!==undefined} key={text} onClick={()=>onAnswer(i)}><span>{letter(i)}</span>{text}{i===response?' · Your answer':''}</button>)}</div>
  {response!==undefined&&<>
   <KeywordFeedback key={id} keywords={miniCaseKeywords(id,practice.why)} business={business}/>
   <article className={`card answer-card rating-${response===practice.answer?'best':'reasonable'}`}>
    <small>{response===practice.answer?'Best choice':'Keep reviewing'}</small>
    <h3>{letter(practice.answer)}. {practice.options[practice.answer]}</h3>
    <p>{practice.why}</p>
    <small>Curriculum source · {lesson.source}</small>
   </article>
   <section className="answer-breakdown" aria-label="Alternative answers">{practice.options.map((label,i)=>i!==practice.answer&&<article className="card answer-card rating-poor" key={label}><h3>{letter(i)}. {label}</h3><p>{miniCaseAlternative(id,i)}</p></article>)}</section>
   <button className="gold" onClick={onContinue}>Continue</button>
  </>}
 </>
}
