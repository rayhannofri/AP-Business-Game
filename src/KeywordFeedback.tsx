import { useId, useState } from 'react'
import { KeywordDetails } from './glossary/KeywordDetails'
import { topics } from './curriculum'
import { GlossaryReference } from './glossary/Glossary'
import type { KeywordExplanation } from './question-keywords'

export function KeywordFeedback({keywords,business}:{keywords:KeywordExplanation[];business?:string}){
 const id=useId()
 const [open,setOpen]=useState<number|null>(null)
 return <section className="keyword-feedback" aria-label="Curriculum keywords">
  {keywords.map(({entry,application},index)=>{
   const term='term' in entry?entry.term:entry.name
   const target=`${id}-glossary-${index}`
   return <article key={term} className="card keyword-explanation">
    <small>KEYWORD TO REMEMBER</small>
    <h3>{term}</h3>
    <p className="muted">Unit {entry.topic[0]} · Topic {entry.topic} · {topics[entry.topic][0]}</p>
    <KeywordDetails entry={entry} application={application} business={business}/>
    <a href={`#${target}`} aria-controls={open===index?target:undefined} aria-expanded={open===index}
     onClick={event=>{event.preventDefault();setOpen(open===index?null:index)}}>View {term} in Keywords &amp; Definitions</a>
    {open===index&&<section id={target} className="revision-topic keyword-lookup" aria-label="Keywords & Definitions">
     <h4>Keywords &amp; Definitions</h4>
     <GlossaryReference entry={entry} business={business}/>
    </section>}
   </article>
  })}
 </section>
}
