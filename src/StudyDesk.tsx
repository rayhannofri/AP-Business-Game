import { useEffect, useState } from 'react'
import { topics } from './curriculum'
import { KeywordFeedback } from './KeywordFeedback'
import { questionKeywords, type Question } from './study'

export function StudyDesk({questions,onRecord,business}:{questions:Question[];business?:string;onRecord:(q:Question,choice:number)=>void}){
 const [selected,setSelected]=useState<number|null>(null)
 const q=questions[0]
 useEffect(()=>{
  if(!q)return
  const key=(event:KeyboardEvent)=>{
   if(event.altKey||event.metaKey||event.ctrlKey||event.repeat)return
   const tag=(event.target as HTMLElement|null)?.tagName
   if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(event.target as HTMLElement|null)?.closest('.keyword-feedback'))return
   if(selected===null&&/^[1-4]$/.test(event.key)&&q.choices[Number(event.key)-1]){
    event.preventDefault();setSelected(Number(event.key)-1)
   }else if(selected!==null&&event.key==='Enter'){
    event.preventDefault();onRecord(q,selected);setSelected(null)
   }
  }
  window.addEventListener('keydown',key)
  return()=>window.removeEventListener('keydown',key)
 },[q,selected,onRecord])
 if(!q)return null
 const choice=selected===null?undefined:q.choices[selected]
 return <>
  <small>Topic {q.topic} · {topics[q.topic][0]} · {questions.length} remaining in this review · Keys 1–4 to answer, Enter to advance</small>
  <h3>{q.id.startsWith('case:')?'Weekly mini-case':q.id.startsWith('formula:')?'Calculation practice':'Keyword check'}</h3>
  <p>{q.prompt}</p>
  <div className="choices">{q.choices.map((c,i)=><button key={c.label} disabled={selected!==null} onClick={()=>setSelected(i)}><span>{String.fromCharCode(65+i)}</span>{c.label}</button>)}</div>
  {choice&&<section className="answer-breakdown" aria-label="Answer explanations">
   <p role="status">{choice.correct?'Correct':'Best answer'} · <strong>{q.choices.find(c=>c.correct)?.label}</strong></p>
   <KeywordFeedback key={q.id} keywords={questionKeywords(q)} business={business}/>
   {q.choices.map((c,i)=><article className={`card answer-card rating-${c.correct?'best':'poor'}`} key={c.label}><h3>{String.fromCharCode(65+i)}. {c.label}</h3><small>{c.correct?'Best answer':'Different concept or calculation'}{i===selected?' · Your choice':''}</small><p>{c.reason}</p></article>)}
   <small>{q.source}</small>
   <button className="gold" onClick={()=>{if(selected!==null)onRecord(q,selected);setSelected(null)}}>{questions.length>1?'Next Question':'Finish Review'}</button>
  </section>}
 </>
}
