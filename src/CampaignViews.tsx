import { LaunchReplay } from './LaunchReplay'
import { officeOf, productName } from './office'
import { GlossaryReference } from './glossary/Glossary'
import { scenarioKeywords } from './question-keywords'
import { assessments, assessmentTotal } from './assessments'
import { KeywordFeedback } from './KeywordFeedback'
import { explainKeyword } from './question-keywords'
import { formulaItems, studyProgress, wordItems } from './study'
import { useEffect, useState } from 'react'
import { assessment, outcome, unitCovered, valuation, type Unit } from './campaign'
import { topics } from './curriculum'
import { overhead, type Career } from './engine'
import { lessons, ratingText, scenarioFor } from './lessons'

const cash=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n)
const cases={
 '1':{
  prompt:'The studio can run a 24-pair wear test or commit to a 90-pair launch. Both runs cost $65 per pair to produce. A second supplier charges a $180 setup fee but can deliver if the original supplier is late. Early feedback suggests a seam causes discomfort after one hour.',
  tasks:['Calculate the upfront production cost for each batch.','Recommend a batch size and explain how it tests the pain point.','Explain when paying for the second supplier is worth it.'],
  rubric:['The wear test costs 24 × $65 = $1,560.','The large launch costs 90 × $65 = $5,850.','The recommendation connects batch size to direct wear-test evidence and exposure to unsold stock.','The recommendation explains a supplier trade-off, such as paying $180 to reduce the chance of a stockout.'],
 },
 '2':{
  prompt:'A retailer offers to buy 90 pairs for $92 each. Your direct price is $145, and your demand forecast is 40 direct sales. Unit cost is $65 either way. The retailer pays on delivery. Direct orders cost $700 in additional promotion.',
  tasks:['Calculate gross profit for both channels, then deduct additional promotion where applicable.','Recommend a channel. Explain one cash-flow or brand-control trade-off and name one assumption you would test.'],
  rubric:['Wholesale gross profit is 90 × ($92 − $65) = $2,430.','Direct gross profit is 40 × ($145 − $65) = $3,200, or $2,500 after promotion.','The answer gives a choice and explains one channel trade-off.','The answer names a testable assumption, such as whether a pilot can generate 40 direct orders.'],
 },
}

export function CaseStudy({game,unit,required,onSave,onContinue}:{game:Career;unit:Unit;required:boolean;onSave:(answer:string)=>void;onContinue:(score?:number,marked?:number[])=>void}){
 const saved=game.run?.cases[unit]
 const [answer,setAnswer]=useState(saved?.response??(!game.run?game.frq:undefined)??'')
 const [checks,setChecks]=useState<number[]>(saved?.marked??[])
 const submitted=Boolean(saved)||!game.run&&Boolean(game.frq)
 const caseUnit=saved?.legacy?'2':unit
 const chapter=cases[caseUnit]
 const packet=assessments[unit]
 const extended=game.run&&(!saved||saved.format===2)
 const criteria=packet.tasks.flatMap(item=>item.criteria)
 const keywords=submitted?(extended?(unit==='1'?[
  explainKeyword('Hypothesis testing','Comparing preorder conversion from the two listings tests whether a confirmed date affects demand.'),
  explainKeyword('Viability','The $2,400 cash limit means the order size and backup supplier cost affect whether the launch is feasible.'),
 ]:[
  explainKeyword('Direct distribution (direct-to-consumer or DTC)','The shop takes orders itself through its website.'),
  explainKeyword('Indirect distribution','The retailer serves as the intermediary that sells to customers.'),
  explainKeyword('Price elasticity of demand','Competing substitutes make customers more likely to switch when the price rises.'),
  explainKeyword('Sales promotion','The temporary bundle discount gives customers an incentive to buy older inventory.'),
  explainKeyword('Direct marketing','The email sends the offer directly to subscribers.'),
 ]):caseUnit==='1'?[
  explainKeyword('Validation','A wear test checks whether the seam causes discomfort before the studio pays for a full launch.'),
  explainKeyword('Pain point','Discomfort after an hour of wear is the specific customer problem the test investigates.'),
  explainKeyword('Stockout','The backup supplier can reduce the risk of running out of pairs if the original shipment is late.'),
 ]:[
  explainKeyword('Direct distribution (direct-to-consumer or DTC)','The studio sells its own pairs at $145 and pays for extra promotion to reach buyers.'),
  explainKeyword('Indirect distribution','The retailer buys at $92 and sells to shoppers through its own channel.'),
  explainKeyword('Gross profit margin (profit margin in Topic 2.5)','The difference between unit selling price and unit cost must be compared with the selling price to express the margin as a percentage.'),
 ]):[]
 return <>
  <small>Unit {unit} · {unit==='1'?'Validation and supply chains':'Pricing and distribution'}</small>
  {extended?<><h3>{packet.title}</h3><p>{packet.scenario}</p><p className="muted">{packet.source}</p>
   <ol>{packet.tasks.map(item=><li key={item.prompt}>{item.prompt} <strong>({item.criteria.reduce((n,c)=>n+c.points,0)} pts)</strong></li>)}</ol></>:<>
   <p>{chapter.prompt}</p><ol>{chapter.tasks.map(task=><li key={task}>{task}</li>)}</ol></>}
  {submitted?<><article className="card case-response"><h3>Your response</h3><p>{saved?.response??game.frq}</p></article>
   <KeywordFeedback keywords={keywords} business={game.name}/>{extended?<article className="card">
    <h3>Mark your response · {checks.length}/{assessmentTotal(unit)}</h3>
    <p>Compare your reasoning with each criterion. Unchecked criteria are your revision targets.</p>
    <ol>{packet.tasks.map(item=><li key={item.prompt}><p><strong>{item.prompt}</strong></p>
     <ul className="case-checks">{item.criteria.map(criterion=>{
      const index=criteria.indexOf(criterion)
      return <li key={criterion.guide}><label><input type="checkbox" checked={checks.includes(index)}
       onChange={event=>setChecks(event.target.checked?[...checks,index]:checks.filter(value=>value!==index))}/>{criterion.guide}</label></li>
     })}</ul>
     <details><summary>Model response</summary><p>{item.model}</p></details>
    </li>)}</ol>
   </article>:<article className="card"><h3>Self-check rubric · 4 points</h3><p>Mark any points your response earned. The rubric is for practice.</p>
    <ul className="case-checks">{chapter.rubric.map((item,i)=><li key={item}><label><input type="checkbox" checked={checks.includes(i)} onChange={e=>setChecks(e.target.checked?[...checks,i]:checks.filter(x=>x!==i))}/>{item}</label></li>)}</ul>
   </article>}
   {required&&<button className="gold" onClick={()=>onContinue(checks.length,extended?checks:undefined)}>Continue to Weekly Review</button>}
  </>:<><label className="field">Your analysis<textarea value={answer} onChange={e=>setAnswer(e.target.value)} rows={5} maxLength={6000}/></label>
   <button className="gold" disabled={!answer.trim()} onClick={()=>onSave(answer)}>Save response and reveal rubric</button></>}
 </>
}

function AnimatedNumber({number,format}:{number:number;format:(n:number)=>string}){
 const [shown,setShown]=useState(number)
 useEffect(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){setShown(number);return}
  let frame:number
  const begin=performance.now()
  const animate=(now:number)=>{
   const progress=Math.min(1,(now-begin)/550)
   setShown(Math.round(number*(1-(1-progress)**3)))
   if(progress<1)frame=requestAnimationFrame(animate)
  }
  frame=requestAnimationFrame(animate)
  return()=>cancelAnimationFrame(frame)
 },[number])
 return <strong><span aria-hidden="true">{format(shown)}</span><span className="sr-only">{format(number)}</span></strong>
}

export function WeeklyReview({game,onNext}:{game:Career;onNext:()=>void}){
 const run=game.run!
 const record=run.results.at(-1)
 const previous=run.results.at(-2)
 const scene=record&&scenarioFor(record.id)
 const rating=record&&lessons[record.id].answers[record.choice].rating
 const row=game.history.at(-1), prior=game.history.at(-2)
 const fields:[string,number,number|undefined,(n:number)=>string][]=[
  ['Starting cash',row?.startCash??game.cash,prior?.startCash,cash],['Ending cash',row?.endCash??game.cash,prior?.endCash,cash],
  ['Revenue',row?.revenue??0,prior?.revenue,cash],['Expenses',(row?.cogs??0)+(row?.overhead??0)+(row?.marketing??0),prior&&prior.cogs+prior.overhead+prior.marketing,cash],
  ['Net profit or loss',row?.profit??0,prior?.profit,cash],['Units sold',row?.sold??0,prior?.sold,String],
  ['Customer satisfaction',run.satisfaction,previous?.satisfaction,n=>n+'%'],['Brand reputation',game.trust,previous?.trust,n=>n+'%'],
  ['Employee morale',game.morale,previous?.morale,n=>n+'%'],['Product quality',game.quality,previous?.quality,n=>n+'%'],
 ]
 const [showLaunch,setShowLaunch]=useState(false)
 const graph=game.history.slice(-8)
 const maximum=Math.max(1,...graph.flatMap(x=>[x.revenue,Math.abs(x.profit)]))
 const currentCase=run.cases[run.unit]
 const learned=wordItems.filter(w=>game.study?.[w.id]?.week===game.week&&game.study[w.id].lastCorrect)
 const missed=[...wordItems.map(w=>({id:w.id,entry:w})),...formulaItems.map(f=>({id:f.id,entry:f}))].filter(w=>game.study?.[w.id]?.week===game.week&&!game.study[w.id].lastCorrect)
 const study=studyProgress(game)
 const advice=[
  game.cash<overhead(game)*2?'Build a cash buffer before paying for more stock or equipment.':null,
  record?.unfilled?'Review production capacity and replenish in time to cover orders you could not fill.':null,
  row&&row.price>150?'Track repeat purchases before relying on a premium price.':null,
  run.demand<0?'Use a more focused offer to rebuild demand over the next few weeks.':null,
  rating&&rating!=='best'&&record?`Revise ${topics[scenarioFor(record.id).topic][0]} and try the follow-up practice.`:null,
 ].filter(Boolean)
 return <>
  <p className="muted">Week {game.week} · Unit {run.unit}{run.studyOnly?" · Study mode. No business transactions this week.":""}</p>
  {!run.studyOnly&&row?.launch&&row.product&&<details className="card" onToggle={event=>setShowLaunch(event.currentTarget.open)}>
   <summary>Replay launch day · {row.launchName??productName(officeOf(game),row.product)}</summary>
   {showLaunch&&<LaunchReplay row={row} name={row.launchName??productName(officeOf(game),row.product)} remaining={row.remainingStock??game.stock}/>}
  </details>}
  {!run.studyOnly&&<div className="weekly-metrics">{fields.map(([label,value,old,format])=><div className="metric" key={label}>
   <span>{label}</span><AnimatedNumber number={value} format={format}/>
   <small>{old===undefined?'First recorded comparison':`${value-old>=0?'+':'−'}${format(Math.abs(value-old))} vs previous week`}</small>
  </div>)}</div>}
  {!!graph.length&&<section className="card"><h3>Financial performance</h3><p className="muted">Revenue and net profit or loss</p>
   <div className="weekly-chart" aria-label="Revenue and net profit by trading week">{graph.map((x,i)=><div key={i}>
    <div className="weekly-bars"><i style={{height:`${x.revenue/maximum*100}%`}} title={`Revenue ${cash(x.revenue)}`}/><i className={x.profit<0?'loss':'profit'} style={{height:`${Math.abs(x.profit)/maximum*100}%`}} title={`Net profit ${cash(x.profit)}`}/></div><small>W{game.history.length-graph.length+i+1}</small>
   </div>)}</div><p className="muted">Gold · Revenue　Green · Profit　Red · Loss</p>
  </section>}
  <section className="card"><h3>Learning this week</h3>
   <p>{rating? `Best decisions: ${rating==='best'?1:0} · Reasonable: ${rating==='reasonable'?1:0} · Poor fit: ${rating==='poor'?1:0}`:'Decision ratings were unavailable for this older save.'}</p>
   {record&&scene&&<p>{scene.choices[record.choice].label} · Topic {scene.topic} · {lessons[record.id].terms.join(', ')}</p>}
   {scene&&<details><summary>Review this week’s key terms</summary><KeywordFeedback keywords={scenarioKeywords(scene.id)} business={game.name}/></details>}
   <p>{study.completion}% curriculum covered · {study.covered}/{study.words} keywords · {study.methodsCovered}/{study.methods} calculations</p>
   {learned.length?<details><summary>Keywords learned · {learned.length}</summary>
    <ul>{learned.map(entry=><li key={entry.id}><GlossaryReference entry={entry} business={game.name}/></li>)}</ul>
   </details>:<p>No newly correct terms.</p>}
   {!!missed.length&&<details><summary>Incorrect answers · {missed.length}</summary><ul>{missed.map(e=><li key={e.id}><GlossaryReference entry={e.entry} business={game.name}/><p>Your answer · {game.study?.[e.id].lastChoice}</p></li>)}</ul></details>}
   <p>{currentCase?`Case study complete${currentCase.score===undefined?' · rubric reviewed':` · ${currentCase.score}/${currentCase.format===2?assessmentTotal(run.unit):4} self-checked`}`:'Case study scheduled after the unit’s final topic.'}</p>
  </section>
  <section className="card"><h3>Advice for next week</h3>{advice.length?<ul>{advice.map(item=><li key={item}>{item}</li>)}</ul>:<p>Maintain the cash reserve and compare expected demand with your planned production before committing to a bigger run.</p>}</section>
  <button className="gold" onClick={onNext}>{(run.studyOnly?study.completion===100:unitCovered(run)||outcome(game)==='failed')?'View Business Ending':'Continue to Next Week'}</button>
 </>
}

export function FinalSummary({game,tab}:{game:Career;tab:'summary'|'decisions'|'weak'}){
 const run=game.run!
 const {rated,score}=assessment(game)
 const study=studyProgress(game)
 const profit=game.history.reduce((sum,row)=>sum+row.profit,0)
 const ending=outcome(game)
 const high=[...rated].sort((a,b)=>b.points-a.points||(game.history[b.row?.ledger??-1]?.profit??0)-(game.history[a.row?.ledger??-1]?.profit??0))
 const decision=(entry:typeof rated[number])=>entry.row?entry.scene.choices[entry.row.choice].label:'Choice detail unavailable in this older save'
 const weak=rated.filter(r=>r.points<1)
 if(tab==='weak')return <><h3>Revise Weak Topics</h3>{study.weak.map(entry=><article className="card" key={entry.id}><small>Topic {entry.topic} · {topics[entry.topic][0]}</small><GlossaryReference entry={entry} business={game.name}/></article>)}{weak.length?weak.map(({scene})=><article className="card" key={scene.id}><h3>{scene.topic} · {topics[scene.topic][0]}</h3><p>{topics[scene.topic][2]}</p><small>{lessons[scene.id].source}</small></article>):<p>No weak topics recorded among the topics assessed.</p>}</>
 if(tab==='decisions')return <><h3>Review My Decisions</h3>{run.cases[run.unit]&&<article className="card case-response"><h3>Saved case study response</h3><p>{run.cases[run.unit]?.response}</p></article>}{rated.map(entry=><article className="card" key={entry.scene.id}><h3>{entry.scene.title}</h3><p>{decision(entry)}</p>{entry.row&&<p>{ratingText[lessons[entry.scene.id].answers[entry.row.choice].rating]} · {lessons[entry.scene.id].answers[entry.row.choice].why}</p>}</article>)}</>
 return <>
  <div className="metrics"><div className="metric"><span>Academic score · Unit {run.unit}</span><strong>{score===null?'—':score+'%'}</strong><small>Best choices earn 1 point. Reasonable choices earn ½. Case self-checks are separate.</small></div>
   <div className="metric"><span>Final business valuation</span><strong>{cash(valuation(game))}</strong><small>Simulation estimate from cash, stock and recent earnings.</small></div>
   <div className="metric"><span>Lifetime profit or loss</span><strong>{cash(profit)}</strong></div></div>
  <article className="card"><h3>Curriculum results</h3>
   <p>{study.completion}% covered · {study.covered}/{study.words} keywords · {study.methodsCovered}/{study.methods} calculations · {study.accuracy??0}% answer accuracy</p>
   <details><summary>Mastered keywords · {study.mastered.length}</summary><p>{study.mastered.map(e=>e.term).join(', ')||'No correct keyword answers yet.'}</p></details>
   {run.cases[run.unit]?.score!==undefined&&<p>Written assessment · {run.cases[run.unit]?.score}/{run.cases[run.unit]?.format===2?assessmentTotal(run.unit):4} self-checked</p>}
   <ul>{rated.map(result=><li key={result.scene.id}>{result.scene.topic} · {topics[result.scene.topic][0]} · {Math.round(result.points*100)}%</li>)}</ul>
   {run.cases[run.unit]?.marked&&<details><summary>Written-response revision targets</summary>
    <p className="muted">{assessments[run.unit].source}</p>
    <ul>{assessments[run.unit].tasks.flatMap(task=>task.criteria).map((criterion,index)=>
     run.cases[run.unit]?.marked?.includes(index)?null:<li key={criterion.guide}>{criterion.guide}</li>)}</ul>
   </details>}
   <p>Keywords and methods requiring revision · {study.weak.length}</p>
  </article>
  <article className="card"><h3>{ending==='successful'?'Successful business':ending==='failed'?'Business closed':'Business survives'}</h3>
   <p>{unitCovered(run)?'All required topics covered.':'Trading ended before the unit was complete.'}</p>
   <p>Cash {cash(game.cash)} · Reputation {game.trust}% · Satisfaction {run.satisfaction}% · Weekly overhead {cash(overhead(game))}</p>
   {ending==='failed'&&<><p>Cash and recent trading performance could not support ongoing operations.</p>{[...run.results].sort((a,b)=>game.history[a.ledger].profit-game.history[b.ledger].profit).slice(0,3).map(r=><p key={r.id}>{scenarioFor(r.id).choices[r.choice].label} · {cash(game.history[r.ledger].profit)} weekly result. {lessons[r.id].answers[r.choice].why}</p>)}</>}
  </article>
  <div className="card"><h3>Concepts mastered</h3><p>{rated.filter(r=>r.points===1).map(r=>topics[r.scene.topic][0]).join(' · ')||'No best-choice applications recorded.'}</p><h3>Concepts requiring revision</h3><p>{weak.map(r=>topics[r.scene.topic][0]).join(' · ')||'None among the topics assessed.'}</p>
  {high.length>0&&<p>Best decision · {decision(high[0])}<br/>Weakest decision · {decision(high.at(-1)!)}</p>}</div>
 </>
}
