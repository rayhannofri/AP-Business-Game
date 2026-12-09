import { sources, type Entry, type Formula } from './data'
import { keywordGuidance } from './guidance'

export function KeywordDetails({entry, application, business}: {
 entry:Entry|Formula; application?:string; business?:string
}){
 const guidance=keywordGuidance(entry,application,business)
 const definition='definition' in entry?entry.definition:entry.variables
 return <>
  <p><strong>{entry.review?'Source note':'Definition'}</strong><br/>{definition}</p>
  {'expression' in entry&&!entry.review&&<p className="revision-equation">{entry.expression}</p>}
  {guidance&&<dl className="keyword-guide">
   <div><dt>In simple terms</dt><dd>{guidance.simple}</dd></div>
   <div><dt>Business application</dt><dd>{guidance.application}</dd></div>
   <div><dt>Exam tip</dt><dd>{guidance.tip}</dd></div>
  </dl>}
  <small>{sources[entry.source]} · PDF {/[–,]/.test(entry.page)?'pp.':'p.'} {entry.page}</small>
 </>
}
