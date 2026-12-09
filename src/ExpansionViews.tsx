import { marketProfile, rivals } from './market'
import { BusinessCinematic } from './Studio'
import { applicants, creators, employeeRequest, hireApplicant, payroll, people, publish, resolveEmployeeRequest, updateEmployee, type Applicant, type Creator, type Post, type Role } from './operations'
import { officeOf, productName, type Product } from './office'
import { useEffect, useState } from 'react'
import { CaseStudy } from './CampaignViews'
import { achievements, collectibleAwards, hasGraduated, type Achievement } from './expansion'
import { prepare, submitCase, type Unit } from './campaign'
import { newCareer, type Career } from './engine'
import { formulaItems, question, wordItems, type Study } from './study'
import { StudyDesk } from './StudyDesk'
import './expansion.css'

type StudySession={unit:Unit;ids:string[];answers:Record<string,boolean>;mode:'exam'|'revision';caseResponse:string;caseScore?:number}
const sessionKey=(mode:StudySession['mode'])=>'empire-study-room-v1:'+mode
function readSession(mode:StudySession['mode']):StudySession|undefined {
 try{return JSON.parse(localStorage.getItem(sessionKey(mode))??'null')??undefined}catch{return undefined}
}
export function StudyRoom({careers,mode}:{careers:Career[];mode:'exam'|'revision'}){
 const [unit,setUnit]=useState<Unit>('1')
 const [session,setSession]=useState(()=>{const saved=readSession(mode);return saved?.mode===mode?saved:undefined})
 const [notice,setNotice]=useState('')
 useEffect(()=>{if(session)try{localStorage.setItem(sessionKey(mode),JSON.stringify(session))}catch{setNotice('This browser could not save the study session.')}},[session,mode])
 function start(){
  const previous:Study={}
  for(const game of careers)for(const [id,result] of Object.entries({...game.expansion?.priorStudy,...game.study})){
   if(!previous[id]||result.lastCorrect)previous[id]=result
  }
  const available=[...wordItems,...formulaItems].filter(item=>item.topic[0]===unit)
  const targets=mode==='revision'?available.filter(item=>previous[item.id]&&!previous[item.id].lastCorrect):available
  if(!targets.length){
   setNotice('No missed keywords or calculations from this unit are saved in your careers. Try Exam Mode to practise the unit.')
   return
  }
  const ordered=mode==='revision'?targets:targets.filter((_,index)=>index%5===0||index===targets.length-1||targets[index+1].topic!==targets[index].topic||targets[index].id.startsWith('formula:'))
  setSession({unit,ids:ordered.map(item=>item.id),answers:{},mode,caseResponse:''})
  setNotice('')
 }
 const remaining=session?.ids.flatMap(id=>{
  if(Object.hasOwn(session.answers,id))return []
  const item=question(id,mode==='revision',1+Object.keys(session.answers).length)
  return item?[item]:[]
 })??[]
 const base=session&&prepare(newCareer(session.unit==='1'?'unit1':'unit2','Learning','Practice Studio'))
 const caseGame=base&&session?.caseResponse?submitCase(base,session.caseResponse):base
 const correct=Object.values(session?.answers??{}).filter(Boolean).length
 return <section className="expansion-view">
  <p>{mode==='exam'?'Practise every numbered topic in a unit and complete a written assessment. This session is separate from trading.':'Practise the keywords and calculations missed in your saved careers.'}</p>
  {(!session||(!remaining.length&&(mode==='revision'||session.caseScore!==undefined)))&&<div className="inline">
   <label>Unit <select aria-label="Study unit" value={unit} onChange={event=>setUnit(event.target.value as Unit)}><option value="1">Unit 1</option><option value="2">Unit 2</option></select></label>
   <button className="gold" onClick={start}>{session?'Start a new session':'Start practice'}</button>
  </div>}
  {notice&&<p role="status">{notice}</p>}
  {!!remaining.length&&<StudyDesk questions={remaining} onRecord={(q,i)=>setSession(state=>state&&({...state,answers:{...state.answers,[q.id]:q.choices[i].correct}}))}/>}
  {session&&!remaining.length&&<>
   <p><strong>Multiple-choice score</strong> · {correct}/{session.ids.length}</p>
   {mode==='exam'&&caseGame&&session.caseScore===undefined&&<CaseStudy key={session.unit} game={caseGame} unit={session.unit} required
    onSave={answer=>setSession(state=>state&&({...state,caseResponse:answer}))}
    onContinue={score=>setSession(state=>state&&({...state,caseScore:score??0}))}/>}
   {session.caseScore!==undefined&&<p><strong>Written assessment</strong> · {session.caseScore} self-marked points</p>}
  </>}
 </section>
}

const trophyPixels:Record<Achievement,string[]> = {
 sale:['00011100','00110110','01100011','11001110','11011000','01110000','00100000','00000000'],
 employee:['00111100','01111110','00111100','00011000','01111110','11011011','11011011','11111111'],
 profit:['00111100','01111110','11011011','11100111','11011011','11100111','01111110','00111100'],
 viral:['00010000','00011000','01011010','00111100','11111111','00111100','01011010','00001000'],
 recovery:['00001100','00011100','00111111','00011100','00001100','01101000','11010000','11100000'],
 stores:['11101110','10101010','11101110','00000000','11011011','10010010','11011011','11111111'],
 mogul:['00111100','01111110','11111111','01111110','00111100','00011000','00111100','01111110'],
 academic:['00011000','00111100','11111111','10011001','10011001','10111101','11111111','00000000'],
 pitch:['11000011','11000011','01111110','00111100','00011000','00011000','00111100','01111110'],
 graduation:['00011000','01111110','11111111','01111110','00111101','00111101','00000001','00000011'],
}
export function TrophyIcon({id}:{id:Achievement}){
 return <svg className="trophy-pixel" viewBox="0 0 8 8" width="32" height="32" aria-hidden="true" shapeRendering="crispEdges">
  {trophyPixels[id].flatMap((row,y)=>Array.from(row,(pixel,x)=>pixel==='1'?<rect key={y*8+x} x={x} y={y} width="1" height="1" fill="currentColor"/>:null))}
 </svg>
}

export function TrophyCabinet({game}:{game:Career}){
 const medals=new Set<Achievement>([...(game.expansion?.achievements??[]),...collectibleAwards(game)])
 return <section className="expansion-view">
  <p>{medals.size}/{Object.keys(achievements).length} trophies earned</p>
  <div className="trophy-grid">{(Object.entries(achievements) as [Achievement,typeof achievements[Achievement]][]).map(([id,[title,description]])=>
   <article key={id} className={medals.has(id)?'trophy trophy-earned':'trophy'}>
    <TrophyIcon id={id}/><strong>{title}</strong><p>{description}</p><small>{medals.has(id)?'Earned':'Locked'}</small>
   </article>)}</div>
  {!!game.expansion?.archive?.length&&<details><summary>Previous companies</summary><ul>{game.expansion.archive.map((record,index)=><li key={index}>{record.name} · Week {record.week} · ${record.valuation.toLocaleString()} valuation</li>)}</ul></details>}
  {hasGraduated(game)&&<p>Both units complete. New Game Plus is available from the career ending.</p>}
 </section>
}

export function TeamOffice({game,onUpdate}:{game:Career;onUpdate:(update:(game:Career)=>Career)=>void}){
 const [interview,setInterview]=useState<Applicant>()
 const team=people(game)
 return <section className="expansion-view">
  <p>{game.staff}/4 assistants · Weekly payroll ${payroll(game)} · Team morale {game.morale}%</p>
  <div className="city-destinations">{(Object.keys(applicants) as Applicant[]).filter(id=>!team.some(person=>person.id===id)).map(id=>
   <button key={id} onClick={()=>setInterview(id)}>Interview {applicants[id].name}</button>)}</div>
  {interview&&<article className="card"><h3>{applicants[interview].name} · {applicants[interview].strength}</h3><p>{applicants[interview].dialogue}</p>
   <button disabled={game.cash<600||game.staff>=4||team.some(person=>person.id===interview)} onClick={()=>{onUpdate(g=>hireApplicant(g,interview));setInterview(undefined)}}>Hire · $600</button></article>}
  {team.map(employee=><article className="card" key={employee.id}>
   <h3>{applicants[employee.id].name} {employee.lead?'· Team lead':''}</h3>
   <p>{game.morale<55?'“The team is stretched right now. We need a better plan for the next shift.”':employee.role===applicants[employee.id].strength?'“This assignment suits my strengths. I can help with the next run.”':'“I’m learning the new role. Training would help me settle in.”'}</p>
   <label>Assignment <select value={employee.role} onChange={event=>{const role=event.target.value as Role;onUpdate(g=>updateEmployee(g,employee.id,{role}))}}>
    <option>Production</option><option>Marketing</option><option>Service</option></select></label>
   <label> Weekly wage <select value={employee.wage} onChange={event=>{const wage=+event.target.value;onUpdate(g=>updateEmployee(g,employee.id,{wage}))}}>
    {[200,225,250,300,350,400,450,500].map(wage=><option key={wage}>{wage}</option>)}</select></label>
   <p>Training {employee.training}/3 · {employee.role==='Production'?'+ '+(4+employee.training)+' weekly production capacity':employee.role==='Marketing'?'+ '+(3+employee.training)+' campaign relevance':'+1 reputation per trading week'}</p>
   {(()=>{const request=employeeRequest(employee,game);return request&&<section className="card"><strong>Team request</strong><p>{request.text}</p>
    <button disabled={game.cash<request.cost} onClick={()=>onUpdate(g=>resolveEmployeeRequest(g,employee.id,true))}>Approve · ${request.cost}</button>
    <button onClick={()=>onUpdate(g=>resolveEmployeeRequest(g,employee.id,false))}>Decline for this week</button></section>})()}
   <div className="city-destinations">
    <button disabled={employee.training>=3||game.cash<180} onClick={()=>onUpdate(g=>updateEmployee(g,employee.id,'train'))}>Train · $180</button>
    <button disabled={employee.lead||employee.training<2} onClick={()=>onUpdate(g=>updateEmployee(g,employee.id,'promote'))}>Promote to team lead</button>
    <button onClick={()=>onUpdate(g=>({...g,staff:g.staff-1,morale:Math.max(0,g.morale-5),team:{employees:people(g).filter(person=>person.id!==employee.id)}}))}>Release employee</button>
   </div>
  </article>)}
  {game.staff>team.length&&<button onClick={()=>onUpdate(g=>({...g,staff:g.staff-1,morale:Math.max(0,g.morale-5)}))}>Release an unnamed assistant</button>}
 </section>
}

export function SocialFeed({game,onUpdate,onAds}:{game:Career;onUpdate:(update:(game:Career)=>Career)=>void;onAds?:()=>void}){
 const office=officeOf(game)
 const [product,setProduct]=useState(office.product)
 const [message,setMessage]=useState('')
 const [objective,setObjective]=useState<Post['objective']>('Awareness')
 const [audience,setAudience]=useState('Collectors')
 const [creator,setCreator]=useState<Creator|''>('')
 const sponsor=creator?creators[creator]:undefined
 const competitors=(Object.keys(rivals) as (keyof typeof rivals)[]).map(id=>({id,...marketProfile(game,id)}))
 const trending=[...competitors].sort((a,b)=>b.buyerInterest-a.buyerInterest)[0]
 const posts=game.posts??[]
 return <section className="expansion-view">
  <article className="card"><h3>{game.name} · Market Feed</h3><p>{posts.reduce((sum,post)=>sum+Math.floor(post.reactions/2),0)} followers from posts</p></article>
  <label className="field">Featured product<select value={product} onChange={event=>setProduct(event.target.value as Product)}>
   {office.launched.map(id=><option value={id} key={id}>{productName(office,id)}</option>)}</select></label>
  <label className="field">Post<textarea value={message} maxLength={160} onChange={event=>setMessage(event.target.value)}/></label>
  <div className="inline"><label>Objective <select value={objective} onChange={event=>setObjective(event.target.value as Post['objective'])}><option>Awareness</option><option>Conversion</option><option>Loyalty</option></select></label>
   <label>Audience <select value={audience} onChange={event=>setAudience(event.target.value)}><option>Collectors</option><option>Commuters</option><option>Existing buyers</option></select></label></div>
  <label className="field">Creator collaboration<select value={creator} onChange={event=>setCreator(event.target.value as Creator|'')}>
   <option value="">No collaboration</option>
   {Object.entries(creators).map(([id,item])=><option key={id} value={id}>{item.name} · {item.audience} · ${item.fee}</option>)}
  </select></label>
  {sponsor&&<p>{sponsor.audience===audience?'This creator reaches the audience you picked.':'This creator mostly reaches a different audience, so the post gets less sponsored reach.'} The fee is paid when you publish.</p>}
  <div className="city-destinations"><button className="gold" disabled={(sponsor?.fee??0)>game.cash||!message.trim()||posts.some(post=>post.week===game.week)} onClick={()=>{
   onUpdate(current=>publish(current,{message:message.trim(),product:productName(office,product),objective,audience,creator:creator||undefined}));setMessage('')
  }}>Publish update</button>{onAds&&<button onClick={onAds}>Manage paid advertising</button>}</div>
  <details><summary>Trending products and competitor profiles</summary>
   <p>Trending this week · {trending.product} by {trending.id}</p>
   <ul>{competitors.map(item=><li key={item.id}><strong>{item.id}</strong> · {item.product} · ${item.price} · Interest {item.buyerInterest}{item.campaign?' · Promoted':''}</li>)}</ul>
  </details>
  {[...posts].reverse().slice(0,12).map(post=><article className="card" key={post.week}><h3>{post.product} · Week {post.week}</h3><p>{post.message}</p><small>{post.objective} · {post.audience} · {post.reach} reach · {post.reactions} reactions{post.creator&&` · With ${creators[post.creator].name} · $${post.fee}`}</small><p>Customer comment · “{post.comment}”</p></article>)}
 </section>
}

export function StoryArchive({game}: {game:Career}){
 const [selected,setSelected]=useState('')
 const first=game.history.find(row=>row.sold>0)
 const launch=game.history.find(row=>row.launch)
 const story=[
  {title:'The keys to the studio',text:'Maya meets you outside the studio. Your first lease gives you room to test an idea and start trading.',available:true,type:'average' as const},
  {title:'First sale',text:first?`The first trading week sold ${first.sold} units. Check the cost of those units before committing the sales cash to another run.`:'',available:Boolean(first),type:'average' as const},
  {title:'First showcase',text:'Your custom product reached the sales floor. The weekly report records actual output, sales and revenue.',available:Boolean(launch),type:launch&&launch.sold>=25?'successful' as const:'average' as const},
  {title:'Meet the competition',text:'Dev puts his latest range in the window. Compare his prices with your own before funding the next run.',available:Boolean(game.city?.transactions.some(tx=>tx.kind==='benchmark')),type:'average' as const},
  {title:'A team lead steps up',text:'Your staff can share responsibility for the next trading week. Check assignments and wages before expanding production.',available:people(game).some(employee=>employee.lead),type:'average' as const},
  {title:'Growth financing',text:'The funding is in your account. Reserve enough cash to repay the balance before opening another location.',available:Boolean(game.city?.invested),type:'average' as const},
  {title:'A week in the red',text:'Cash is tight after a loss. Review spending and inventory before the next production run.',available:game.history.some(row=>row.profit<0),type:'failed' as const},
  {title:'Corporate headquarters',text:'The company now operates five stores. The team gathers at headquarters to review the cost of national expansion.',available:collectibleAwards(game).includes('stores'),type:'successful' as const},
  {title:'Graduation night',text:'Both units are complete. The team celebrates the work behind the business and the learning behind its decisions.',available:hasGraduated(game),type:'successful' as const},
  {title:'The second location',text:'Your Glass Mile branch is open. It expands audience reach and adds weekly overhead.',available:Boolean(game.city?.branch),type:'successful' as const},
  {title:'The recovery',text:'The team rebuilt the cash reserve and returned to profitable trading after a difficult week.',available:collectibleAwards(game).includes('recovery'),type:'successful' as const},
 ].filter(event=>event.available)
 const current=story.find(event=>event.title===selected)
 return <section className="expansion-view">
  <div className="city-destinations">{story.map(event=><button key={event.title} aria-pressed={selected===event.title} onClick={()=>setSelected(event.title)}>{event.title}</button>)}</div>
  {current&&<article className="card"><BusinessCinematic key={current.title} brand={game.name} opening={current.title===story[0].title} ending={current.type}/>
   <h3>{current.title}</h3><p>{current.text}</p><button onClick={()=>setSelected('')}>Close replay</button></article>}
 </section>
}
