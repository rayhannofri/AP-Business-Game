import { useState } from 'react'
import { topics, type Topic } from '../curriculum'
import { entries, formulas, sources, topicOrder, type Unit, type Entry, type Formula } from './data'

const counts=Object.fromEntries((['1','2'] as const).map(unit=>[unit,entries.filter(entry=>entry.topic[0]===unit).length]))
const sorted=entries.slice().sort((a,b)=>a.term.localeCompare(b.term))
const clean=(value:string)=>value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()

export function GlossaryReference({entry}:{entry:Entry|Formula}){
 const page=entry.page.includes('–')||entry.page.includes(',')?'pp.':'p.'
 return <>
  {'term' in entry?<p><strong>{entry.term}</strong> {entry.review&&<span className="revision-review">Review needed</span>} {entry.definition}</p>:<>
   <p><strong>{entry.name}</strong> {entry.review&&<span className="revision-review">Review needed</span>}</p>
   {!entry.review&&<p className="revision-equation">{entry.expression}</p>}<p>{entry.variables}</p>
  </>}
  <small>{'expression' in entry?`Topic ${entry.topic} · `:''}{sources[entry.source]} · PDF {page} {entry.page}</small>
 </>
}

export function Glossary(){
 const [unit,setUnit]=useState<Unit|''>('')
 const [topic,setTopic]=useState<Topic|''>('')
 const [query,setQuery]=useState('')
 const [section,setSection]=useState<'words'|'formulas'>('words')
 const words=clean(query).split(' ').filter(Boolean)
 const matches=(...text:string[])=>{
  const haystack=clean(text.join(' '))
  return words.every(word=>haystack.includes(word))
 }
 const available=topicOrder.filter(id=>!unit||id[0]===unit)
 const group=available.filter(id=>!topic||id===topic)
 const visibleWords=sorted.filter(entry=>group.includes(entry.topic)&&matches(entry.term,entry.definition))
 const visibleFormulas=formulas.filter(entry=>group.includes(entry.topic)&&matches(entry.name,entry.expression,entry.variables))
 const total=section==='words'?visibleWords.length:visibleFormulas.length
 const title=section==='words'?'keywords':'formulas'

 return <div className="revision-glossary">
  <div className="revision-tools">
   <div className="revision-totals" aria-label="Total keywords by unit">
    <span>Unit 1 <strong>{counts['1']} keywords</strong></span>
    <span>Unit 2 <strong>{counts['2']} keywords</strong></span>
   </div>
   <nav className="revision-tabs" aria-label="Revision sections">
    <button aria-pressed={section==='words'} onClick={()=>setSection('words')}>Keywords</button>
    <button aria-pressed={section==='formulas'} onClick={()=>setSection('formulas')}>Formulas</button>
   </nav>
   <div className="revision-filters">
    <label>Search<input type="search" value={query} placeholder={section==='words'?'Search terms and definitions':'Search formulas'} onChange={e=>setQuery(e.target.value)}/></label>
    <label>Unit<select aria-label="Unit" value={unit} onChange={e=>{setUnit(e.target.value as Unit|'');setTopic('')}}>
     <option value="">All units</option><option value="1">Unit 1</option><option value="2">Unit 2</option>
    </select></label>
    <label>Topic<select aria-label="Topic" value={topic} onChange={e=>setTopic(e.target.value as Topic|'')}>
     <option value="">All topics</option>{available.map(id=><option key={id} value={id}>{id} · {topics[id][0]}</option>)}
    </select></label>
   </div>
   <p className="revision-count" role="status">{total} {title} shown</p>
  </div>
  {!total&&<p>No {title} match your search and filters.</p>}
  {section==='words'?group.map(id=>{
   const list=visibleWords.filter(e=>e.topic===id)
   return list.length>0&&<section key={id} className="revision-topic"><h3>Topic {id} · {topics[id][0]}</h3>
    <ul>{list.map(entry=><li key={entry.term}>
     <GlossaryReference entry={entry}/>
    </li>)}</ul>
   </section>
  }):<section className="revision-topic"><h3>Formulas</h3><ul>{visibleFormulas.map(entry=><li key={entry.name}>
   <GlossaryReference entry={entry}/>
  </li>)}</ul></section>}
 </div>
}
