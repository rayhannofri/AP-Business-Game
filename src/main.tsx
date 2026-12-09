import { achievements, type Achievement } from './expansion'
import { TrophyIcon } from './ExpansionViews'
import { marketWeek } from './market'
import { SocialFeed, StoryArchive, StudyRoom, TeamOffice, TrophyCabinet } from './ExpansionViews'
import { buyBranch, hasGraduated, newGamePlus, pathNames, startEndless, startPath, type Path } from './expansion'
import { CityMap } from './CityMap'
import { inventoryCosts } from './office'
import { cityAction, cityOf } from './city'
import { ConcertVenue } from './ConcertVenue'
import { concertExperiences, finishConcert, isConcertExperience, type ConcertExperience, type ConcertPlan, type VenueId } from './concert'
import { businessStage, recovered, stageNames } from './business-story'
import { MusicDock, MusicPlayer } from './MusicPlayer'
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BusinessOS } from './BusinessOS'
import { StudyDesk } from './StudyDesk'
import { officeOf } from './office'
import { permute, studyProgress } from './study'
import { Studio, BusinessCinematic } from './Studio'
import { Glossary } from './glossary/Glossary'
import { Wardrobe } from './Wardrobe'
import { CaseStudy, FinalSummary, WeeklyReview } from './CampaignViews'
import { acknowledge, beginStudyOnly, currentStudy, studyChoice, decide, leaveCase, nextSituation, nextUnit, nextWeek, outcome, prepare, submitCase, unitCovered, unitScenes, valuation } from './campaign'
import { ConceptPractice, DecisionFeedback } from './DecisionFeedback'
import { afterDecision, answerPractice, completePractice, continueDecision, decisionIds, duePractice, hasLesson, lessons, scenarioFor } from './lessons'
import { defaultOutfit, hasWardrobe } from './outfits'
import { campaign, capacity, count, current, furniture, level, overhead, place, status, trade, unitCost, type Career, type Difficulty, type Item, type ItemKind, type Mode } from './engine'
import { topics, type Scenario, type Topic } from './curriculum'
import { useCareer, validCareer } from './store'
import { saveIdleMusic, setIdleMusicVolume, soundtrack, tone } from './audio'
import './style.css'

const icons:Record<string,string>={
 logo:'M2 19V9h5v10M9 19V3h5v16m2 0V6h5v13M1 21h22', play:'m8 5 12 7-12 7Z', book:'M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3Zm9 2v15', chart:'M3 3v18h18M7 15v3m5-7v7m5-12v12', settings:'M3 7h18M3 17h18M8 4v6m8 4v6', brief:'M3 8h18v12H3Zm5 0V4h8v4M3 13h18m-11 0v2h4v-2', cube:'m12 2 9 5v10l-9 5-9-5V7Zm0 10 9-5M3 7l9 5v10', users:'M16 20H3v-3l3-2h7l3 2Zm2 0h3v-3l-3-2M7 7l2-2h2l2 2v3l-2 2H9l-2-2Zm9-2h2l2 2v3l-2 2h-2', stack:'m12 3 9 5-9 5-9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5', undo:'M8 5 3 10l5 5M3 10h12l5 3v5', x:'m5 5 14 14M19 5 5 19', plus:'M12 4v16M4 12h16', minus:'M4 12h16', rotate:'M19 8a8 8 0 1 0 1 7M20 3v6h-6', sun:'M12 4V1m0 22v-3M4 12H1m22 0h-3M6 6 3 3m15 3 3-3M6 18l-3 3m15-3 3 3M8 8h8v8H8Z', expand:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6', target:'M3 3h18v18H3Zm4 4h10v10H7Zm4 4h2v2h-2Z', save:'M4 3h13l4 4v14H3V3Zm3 0v7h10V3M7 21v-7h10v7', cash:'M2 5h20v14H2Zm7 5 2-2h2l2 2v4l-2 2h-2l-2-2Z', menu:'M4 6h16M4 12h16M4 18h16', speaker:'M4 9h4l5-4v14l-5-4H4Zm12-1 3 2v4l-3 2', shirt:'m8 4-5 3 2 5 3-1v9h8v-9l3 1 2-5-5-3-4 3Z',
}
function Icon({name,size=19}:{name:string;size?:number}){return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter"><path d={icons[name]??icons.cube}/></svg>}
const money=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n)
const percent=(n:number)=>`${n.toFixed(1)}%`
const modeNames={career:'Full Career',unit1:'Unit 1 · Build a business',unit2:'Unit 2 · Grow a business',sandbox:'Custom Business'}
type Panel='objective'|'shop'|'inventory'|'finance'|'marketing'|'team'|'library'|'stats'|'settings'|'credits'|'saves'|'new'|'feedback'|'frq'|'wardrobe'|'practice'|'glossary'|'weekly'|'ending'|'study'|'computer'|'opening'|'concert'|'city'|'exam'|'revision'|'trophies'|'phone'|'archive'
type Placement={kind:ItemKind;turn:number;id?:number}
const defaults={quality:true,night:false,music:.33,effects:.55,ambience:.22,concertExperience:'full' as ConcertExperience,concertVolume:.65,concertCrowdVolume:.65}
function settings(){
 try{
  const saved={...defaults,...JSON.parse(localStorage.getItem('empire-settings')??'{}')} as typeof defaults
  return {...saved,concertExperience:isConcertExperience(saved.concertExperience)?saved.concertExperience:defaults.concertExperience,
   concertVolume:typeof saved.concertVolume==='number'&&Number.isFinite(saved.concertVolume)?Math.min(1,Math.max(0,saved.concertVolume)):defaults.concertVolume,
   concertCrowdVolume:typeof saved.concertCrowdVolume==='number'&&Number.isFinite(saved.concertCrowdVolume)?Math.min(1,Math.max(0,saved.concertCrowdVolume)):defaults.concertCrowdVolume}
 }catch{return defaults}
}
function Modal({title,tag,onClose,children,locked=false,wide=false}:{title:string;tag?:string;onClose:()=>void;children:ReactNode;locked?:boolean;wide?:boolean}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const dialog=ref.current;dialog?.showModal();return()=>dialog?.close()},[])
 return <dialog ref={ref} aria-label={title} className={wide?'modal revision-modal':'modal'} onCancel={e=>{e.preventDefault();if(!locked)onClose()}} onClick={e=>{if(!locked&&e.target===e.currentTarget)onClose()}}>
  <section><header className="modal-header"><div>{tag&&<small>{tag}</small>}<h2>{title}</h2></div>{!locked&&<button title="Close panel" aria-label="Close panel" className="icon-button" onClick={onClose}><Icon name="x"/></button>}<MusicDock/></header>
  <div className="modal-content">{children}</div></section>
 </dialog>
}
function Milestone({game}:{game:Career}){
 const scenes=game.run?unitScenes(game.run.unit):campaign(game.mode)
 const i=game.run?scenes.filter(s=>game.run!.covered.includes(s.id)).length:Math.min(game.index,scenes.length)
 return <><div className="meter"><span style={{width:`${i/scenes.length*100}%`}}/></div><span className="chapter-count">{i} / {scenes.length} topics</span></>
}
function Metric({label,value,detail,good}:{label:string;value:string;detail?:string;good?:boolean}){
 return <div className="metric"><span>{label}</span><strong className={good?'positive':''}>{value}</strong>{detail&&<small>{detail}</small>}</div>
}
function Library(){
 const [search,setSearch]=useState('')
 const [unit,setUnit]=useState('all')
 const entries=Object.entries(topics).filter(([n,t])=>(unit==='all'||n.startsWith(unit))&&[n,...t].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
 return <><div className="inline"><input aria-label="Search encyclopedia" placeholder="Search concepts" value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label="Filter by unit" value={unit} onChange={e=>setUnit(e.target.value)}><option value="all">All units</option><option value="1">Unit 1</option><option value="2">Unit 2</option></select></div>
 <div className="cards">{entries.map(([id,[name,source,definition,example]])=><article className="card" key={id}><small>TOPIC {id}</small><h3>{name}</h3><p>{definition}</p><p><strong>Business application</strong><br/>{example}</p><small>Source · {source}</small></article>)}{entries.length===0&&<p>No matching concepts.</p>}</div></>
}
function Reports({game}:{game:Career}){
 const last=game.history.at(-1)
 const city=cityOf(game)
 return <><div className="metrics"><Metric label="Cash on hand" value={money(game.cash)}/><Metric label="Inventory at cost" value={money(Object.values(inventoryCosts(game,unitCost)).reduce((sum,cost)=>sum+cost,0))}/><Metric label="Weekly overhead" value={money(overhead(game))}/>{city.debt>0&&<Metric label="Outstanding credit" value={money(city.debt)}/>}</div>
 {city.transactions.some(tx=>tx.cash!==0)&&<details><summary>City cash movements</summary><ul>{city.transactions.filter(tx=>tx.cash!==0).slice(-8).reverse().map((tx,i)=><li key={i}>Week {tx.week} · {tx.kind} · {money(tx.cash)}</li>)}</ul></details>}
 {last?<><div className="statement">{Object.entries({'Sales revenue':last.revenue,'Cost of goods sold':-last.cogs,'Gross profit':last.revenue-last.cogs,'Operating overhead':-last.overhead,'Decision expenses':-last.marketing,'Net profit':last.profit,'Cash spent producing stock':-last.production,'Cash movement':last.endCash-last.startCash}).map(([k,v])=><div key={k}><span>{k}</span><strong>{money(v)}</strong></div>)}</div>
 <div className="metrics"><Metric label="Gross margin" value={last.revenue?percent((last.revenue-last.cogs)/last.revenue*100):'—'}/><Metric label="Markup on cost" value={percent((last.price-(last.unitProductionCost??unitCost))/(last.unitProductionCost??unitCost)*100)}/></div>
 <h3>Revenue by week</h3><div className="sales-chart" aria-label="Recent weekly revenue">{game.history.slice(-9).map((l,i,a)=><div key={i} title={money(l.revenue)}><span style={{height:`${Math.max(2,l.revenue/Math.max(1,...a.map(x=>x.revenue))*100)}%`}}/><small>W{game.history.length-a.length+i+1}</small></div>)}</div></>:<p>The first statement will appear after you make a decision and trade for a week.</p>}</>
}
function Marketing({game}:{game:Career}){
 const l=game.history.at(-1)
 return l?<><div className="funnel">{Object.entries({Awareness:l.reach,Consideration:l.consideration,Conversion:l.sold,Loyalty:l.loyal}).map(([k,v])=><div key={k}><div style={{width:`${Math.max(3,v/l.reach*100)}%`}}/><span>{k}</span><strong>{v}</strong></div>)}</div>
 <div className="metrics"><Metric label="New buyers" value={String(l.acquired)}/><Metric label="Decision spend / new buyer" value={l.acquired?money(l.marketing/l.acquired):'—'}/></div><p>Reach estimates awareness. Consideration responds to audience relevance and research. Production, price, quality and trust limit completed orders.</p></>:<p>Run your first trading week to see how customers move through the funnel.</p>
}
function App({openParty}:{openParty:()=>void}){
 const store=useCareer()
 const slot=store.active===null?null:store.slots[store.active]
 const game=slot&&prepare(slot.game)
 const run=game?.run
 const endless=Boolean(game?.expansion?.endless)
 const scene=game&&(endless?current(game):run?nextSituation(game):current(game))
 const last=game?.history.at(-1)
 const market=game&&marketWeek(game)
 const earned=game?.expansion?.achievements
 const previousAwards=useRef<{slot:number|null;ids:readonly Achievement[]}>({slot:null,ids:[]})
 const [award,setAward]=useState<Achievement>()
 useEffect(()=>{
  const previous=previousAwards.current
  previousAwards.current={slot:store.active,ids:earned??[]}
  if(store.active===null||previous.slot!==store.active){setAward(undefined);return}
  const next=earned?.filter(id=>!previous.ids.includes(id)).at(-1)
  if(next)setAward(next)
 },[earned,store.active])
 useEffect(()=>{
  if(!award)return
  const timer=window.setTimeout(()=>setAward(undefined),3800)
  return ()=>window.clearTimeout(timer)
 },[award])
 const [concertVenue,setConcertVenue]=useState<VenueId>('underpass')
 const [menuPanel,setPanel]=useState<Panel|null>(null)
 const questions=game&&!endless?currentStudy(game):[]
 const decisionReview=game?.mode!=='sandbox'?game?.learning?.pending:undefined
 const practice=game&&duePractice(game,run&&unitCovered(run)?game.index:Infinity)
 const required:Panel|null=endless?null:decisionReview?'feedback':practice?'practice':questions.length?'study':run?.phase==='case'?'frq':run?.phase==='weekly'?'weekly':run?.phase==='ending'?'ending':null
 const panel=menuPanel==='new'&&required==='ending'?'new':menuPanel==='concert'&&(required===null||required==='ending')?'concert':required??menuPanel
 const [finalTab,setFinalTab]=useState<'summary'|'decisions'|'weak'>('summary')
 const [computerFocus,setComputerFocus]=useState(false)
 const [rackHover,setRackHover]=useState(false)
 const [placement,setPlacement]=useState<Placement|null>(null)
 const [picked,setPicked]=useState<Item|null>(null)
 const [zoom,setZoom]=useState(1)
 const [angle,setAngle]=useState(0)
 const [pan,setPan]=useState(0)
 const [config,setConfig]=useState(settings)
 const [path,setPath]=useState<Path>()
 const [mode,setMode]=useState<Mode>('career')
 const [difficulty,setDifficulty]=useState<Difficulty>('Learning')
 const [slotIndex,setSlotIndex]=useState(0)
 const [name,setName]=useState('')
 const [brand,setBrand]=useState('Yeezy')
 const [message,setMessage]=useState('')
 const [previous,setPrevious]=useState<Scenario|null>(null)
 const [hint,setHint]=useState(false)
 const [confirm,setConfirm]=useState(false)
 const play=()=>tone(390,config.effects*.08)
 const open=(next:Panel)=>{play();setPanel(next);setHint(false);setMessage('')}
 const close=()=>{setComputerFocus(false);setPanel(null);setPicked(null);setRackHover(false)}
 const goHome=()=>{close();setPlacement(null);store.close();resetView()}
 const resetView=()=>{setAngle(0);setZoom(1);setPan(0)}
 const start=(next:Mode,nextPath?:Path)=>{setMode(next);setPath(nextPath);setSlotIndex(Math.max(0,store.slots.findIndex(s=>!s)));setConfirm(false);setName('');setBrand('Yeezy');open('new')}
 const objective=()=>open(scene?'objective':'finance')
 const computer=()=>{setComputerFocus(true);tone(480,config.effects*.1,.24);open('computer')}
 useEffect(()=>{try{localStorage.setItem('empire-settings',JSON.stringify(config))}catch{/* Settings are still usable for the session. */}setIdleMusicVolume(config.music)},[config])
 useEffect(soundtrack,[])
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{
   if(e.key==='Escape'&&!panel){setPlacement(null);setPicked(null)}
   if(e.key.toLowerCase()==='r'&&!panel&&placement)setPlacement(p=>p&&({...p,turn:(p.turn+1)%4}))
  }
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)
 },[panel,placement])
 const choose=(i:number)=>{
  if(!game||!scene)return
  const next=endless?trade(game,i):run?decide(game,i):trade(game,i)
  if(next===game){setMessage('The studio cannot fund this option right now. Try an option with lower upfront expenses.');return}
  const assessed=endless||run?next:afterDecision(next,scene,i)
  store.update(()=>assessed)
  if(assessed.learning?.pending)close()
  else{setPrevious(scene);open('feedback')}
  tone(next.cash<0?160:620,config.effects*.13,.25)
 }
 const exportGame=()=>{
  if(!game)return
  const url=URL.createObjectURL(new Blob([JSON.stringify({version:2,career:game,outfit:slot?.outfit},null,2)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='business-empire-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 const importGame=async(file:File)=>{
  try{
   if(file.size>1_000_000)throw new Error()
   const data=JSON.parse(await file.text())
   if(![1,2].includes(data.version)||!validCareer(data.career))throw new Error()
   const available=store.slots.findIndex(s=>!s)
   if(available<0){setMessage('All slots are occupied. Export a career and start a new career in that slot to replace it.');return}
   store.import(available,data.career,data.outfit);resetView();close()
  }catch{setMessage('This file is not a valid Business Empire save.')}
 }
 const fit=(x:number,z:number)=>{
  if(!placement||!game)return
  const next=place(game,placement.kind,x,z,placement.turn,placement.id)
  if(next===game)return
  store.update(()=>next);setPlacement(null);play()
 }
 const titles:Record<Panel,string>={objective:scene?.title??'Studio decisions',feedback:decisionReview?'Decision breakdown':'The weekly report',shop:'Studio supply',inventory:'Inventory & layout',finance:'Financial report',marketing:'Marketing funnel',team:'Studio team',library:'Study Center',glossary:'Keywords & Definitions',stats:'Learning progress',settings:'Settings',credits:'Credits',saves:'Career slots',new:path?pathNames[path]:modeNames[mode],frq:run?.unit==='1'?'The first production run':'The retail offer',wardrobe:'Studio wardrobe',practice:'Concept practice',weekly:'Weekly Performance Report',ending:'Business Ending',study:'Curriculum Review',computer:'BusinessOS',opening:'Opening day',concert:'Entertainment district',city:'City streets',exam:'Exam Mode',revision:'Revision Mode',trophies:'Trophy cabinet',phone:'Market Feed',archive:'Cinematic archive'}
 const awardNotice=award&&<div className="achievement-toast" role="status"><TrophyIcon id={award}/><div><small>Achievement unlocked</small><strong>{achievements[award][0]}</strong></div></div>
 return <main className={game?'game':'game main-menu'}>
  <header className="topbar"><button className="brand" onClick={game?goHome:undefined} aria-label="Business Empire main menu"><span className="brand-icon"><Icon name="logo" size={22}/></span><span>BUSINESS<span className="brand-space"> EMPIRE</span></span></button>
  {game?<><div className="top-metrics"><Metric label="Week" value={String(game.week)} detail={config.night||game.week%2===0?'Evening':'Morning'}/><Metric label="Cash balance" value={money(game.cash)} good={game.cash>=0}/><Metric label="Revenue" value={money(last?.revenue??0)}/><Metric label="Net profit" value={money(last?.profit??0)}/><Metric label="Reputation" value={`${game.trust}/100`}/></div><button className="icon-button top-settings" title="Settings" aria-label="Settings" onClick={()=>open('settings')}><Icon name="settings"/></button></>:<span className="top-edition">AP BUSINESS WITH PERSONAL FINANCE</span>}
   <MusicDock/>
  </header>
  {!panel&&awardNotice}
  <div className="game-body">
  {!game?<aside className="menu">
   <div className="eyebrow"><span/> BUSINESS SIMULATION</div>
   <h1>BUSINESS<br/><em>EMPIRE</em></h1>
   <p>Build a company from the first sketch to the first sale.</p>
   <nav aria-label="Main menu">
    <button className="gold" onClick={()=>open('saves')}><Icon name="play"/> Continue Career</button>
    <button onClick={()=>start('career')}><Icon name="brief"/> New Career</button>
    <div className="menu-pair"><button onClick={()=>start('unit1')}>Unit 1</button><button onClick={()=>start('unit2')}>Unit 2</button></div>
    <button onClick={()=>start('career')}>Full Career</button><button onClick={()=>start('sandbox')}>Custom Business</button>
    <details className="card"><summary>More game modes</summary><div className="menu-pair">
     <button onClick={()=>start('career','story')}>Story Mode</button>
     <button onClick={()=>start('career','endless')}>Endless Mode</button>
     <button onClick={()=>start('career','recovery')}>Recovery Mode</button>
     <button onClick={()=>open('exam')}>Exam Mode</button>
     <button onClick={()=>open('revision')}>Revision Mode</button>
    </div></details>
    <button onClick={openParty}><Icon name="users"/> Business Puffer Party</button>
    <button onClick={()=>open('library')}><Icon name="book"/> Study Center</button>
    <button onClick={()=>open('glossary')}><Icon name="book"/> Keywords &amp; Definitions</button>
    <div className="menu-pair secondary"><button onClick={()=>open('stats')}>Statistics</button><button onClick={()=>open('settings')}>Settings</button><button onClick={()=>open('credits')}>Credits</button></div>
   </nav>
   <small className="unofficial">Unofficial educational simulation</small>
  </aside>:null}
  <section className="viewport" aria-label={game?'Interactive studio diorama':'Animated business district'}>
   <div className="scene"><Studio game={game??undefined} quality={config.quality} night={!game||config.night} zoom={game?zoom:1.18} angle={angle} pan={pan} goal={objective} placing={placement} onPlace={fit} onPick={setPicked} board={Boolean(panel)} outfit={slot?.outfit} rackHover={rackHover} onRackHover={setRackHover} onWardrobe={()=>{setRackHover(false);open('wardrobe')}} onComputer={game?computer:undefined} onManage={area=>{if(area==='music')window.dispatchEvent(new Event('empire-open-music-library'));else open(area)}} computerFocus={computerFocus}/></div>
   {game?<><div className="location"><span className="location-icon"><Icon name="shirt" size={22}/></span><div><small>LEVEL {level(game)} · {game.expanded?'EXPANDED STUDIO':'FOUNDER WORKSPACE'}</small><h1>{game.name} Design Studio</h1></div></div>
   <div className="camera" aria-label="Camera controls">
    <button title="Zoom in" aria-label="Zoom in" onClick={()=>setZoom(z=>Math.min(1.65,z+.16))}><Icon name="plus"/></button><button title="Zoom out" aria-label="Zoom out" onClick={()=>setZoom(z=>Math.max(.65,z-.16))}><Icon name="minus"/></button>
    <button title="Rotate camera" aria-label="Rotate camera" onClick={()=>setAngle(a=>a+1)}><Icon name="rotate"/></button>
    <button title="Switch lighting" aria-label="Switch lighting" onClick={()=>setConfig(c=>({...c,night:!c.night}))}><Icon name="sun"/></button>
    <button title="Reset camera" aria-label="Reset camera" onClick={resetView}><Icon name="expand"/></button>
   </div>
   {!placement&&<button className="computer-prompt" onClick={computer}>Open BusinessOS</button>}
   {hasWardrobe(game)&&!placement&&<button className={`rack-prompt${rackHover?' rack-prompt-lit':''}`} onMouseEnter={()=>setRackHover(true)} onMouseLeave={()=>setRackHover(false)} onFocus={()=>setRackHover(true)} onBlur={()=>setRackHover(false)} onClick={()=>{setRackHover(false);open('wardrobe')}}><Icon name="shirt" size={17}/> Change Outfit</button>}
   {placement&&<div className="placement"><strong>{furniture[placement.kind].name}</strong><span>Choose an open tile</span><button onClick={()=>setPlacement(p=>p&&({...p,turn:(p.turn+1)%4}))}>Rotate</button><button onClick={()=>setPlacement(null)}>Cancel</button></div>}
   {picked&&!placement&&<div className="placement"><strong>{furniture[picked.kind].name}</strong><button onClick={()=>{setPlacement({kind:picked.kind,turn:picked.turn,id:picked.id});setPicked(null)}}>Move</button><button onClick={()=>{store.update(s=>({...s,items:s.items.map(i=>i.id===picked.id?{...i,stored:true}:i)}));setPicked(null)}}>Store</button><button aria-label="Dismiss equipment controls" onClick={()=>setPicked(null)}><Icon name="x"/></button></div>}
   <div className="scene-status"><span>WEEK {String(game.week).padStart(2,'0')}</span><span className={store.saveError?'warning':''}><Icon name="save" size={14}/>{store.saveError?'Save unavailable':'Autosaved'}</span></div>
   </>:<div className="city-caption"><span/> MARKET DISTRICT <small>EVENING</small></div>}
  </section>
  {game&&<aside className="sidebar">
   <div className="objective-card"><div className="eyebrow"><Icon name="target" size={17}/> CURRENT OBJECTIVE</div>
   <h2>{status(game)==='failed'?'Studio closed':scene?.title??(game.mode==='sandbox'?'Open for business':'Career review')}</h2>
   <p>{status(game)==='failed'?'Cash and stock can no longer cover the studio’s obligations. Undo a week in Learning or Standard mode, or start another career.':scene?.objective??'Review your results and decide what to do with the studio next.'}</p>
   <button className="gold" onClick={objective} disabled={status(game)==='failed'}>{scene?`Talk to ${scene.speaker}`:game.mode==='sandbox'?'View finances':'Open case study'}</button>
   </div>
   <div className="side-section"><small>CAMPAIGN PROGRESS</small><Milestone game={game}/>{run&&<p className="chapter-count">Topic {scene?.topic??questions[0]?.topic??'—'} · {studyProgress(game).completion}% curriculum complete<br/>{studyProgress(game).covered} keywords covered · {studyProgress(game).words-studyProgress(game).covered} left</p>}</div>
   {market&&<article className="card"><strong>{market.title}</strong><p>{market.detail}</p></article>}
   <div className="side-section"><small>STUDIO STATUS</small><div className="stat-line"><span>Inventory</span><strong>{game.stock} / {capacity(game)}</strong></div><div className="stat-line"><span>Product quality</span><strong>{game.quality}%</strong></div><div className="stat-line"><span>Team morale</span><strong>{game.morale}%</strong></div></div>
   {status(game)==='at risk'&&<div className="risk"><p>Cash is below next week’s overhead.</p><button disabled={!game.stock} onClick={()=>store.update(s=>({...s,cash:s.cash+s.stock*40,stock:0}))}>Liquidate stock at $40 / pair</button></div>}
   {game.mode==='sandbox'&&<button onClick={()=>store.update(s=>trade(s,0))} disabled={status(game)==='failed'}>Take the default decision</button>}

   <button onClick={()=>open('city')}>Explore the city</button>
   <button onClick={()=>open('trophies')}>Trophy cabinet</button>
   <button onClick={()=>open('phone')}>Open phone</button>
   <button onClick={()=>open('archive')}>Cinematic archive</button>
   {endless&&game.city?.branch&&(game.expansion?.branches??0)<3&&<button onClick={()=>store.update(buyBranch)} disabled={game.cash<7000+2000*(game.expansion?.branches??0)}>Open another branch · {money(7000+2000*(game.expansion?.branches??0))}</button>}
   <button className="undo" disabled={!slot?.undo.length} onClick={()=>{store.undo();setPlacement(null);setPicked(null);play()}}><Icon name="undo"/> Undo last action</button>
  </aside>}
  </div>
  {game&&<nav className="dock" aria-label="Studio management">{([['shop','cube','Shop'],['inventory','stack','Inventory'],['finance','chart','Finances'],['marketing','target','Marketing'],['team','users','Team'],['library','book','Study Center'],['stats','brief','Progress']] as const).map(([id,icon,label])=><button key={id} onClick={()=>open(id)}><Icon name={icon}/>{label}</button>)}</nav>}
  {panel&&<Modal key={panel==='practice'?practice:panel} locked={Boolean(required&&panel===required)} wide={panel==='glossary'||panel==='weekly'||panel==='ending'||panel==='computer'||panel==='study'||panel==='concert'||panel==='city'||panel==='exam'||panel==='revision'||panel==='trophies'} title={titles[panel]} tag={panel==='objective'&&scene?`TOPIC ${scene.topic} · ${topics[scene.topic][0]}`:undefined} onClose={close}>
   {(panel==='exam'||panel==='revision')&&<StudyRoom mode={panel} careers={store.slots.flatMap(slot=>slot?[slot.game]:[])}/>}
   {awardNotice}
   {panel==='archive'&&game&&<StoryArchive game={game}/>}
   {panel==='trophies'&&game&&<TrophyCabinet game={game}/>}
   {panel==='city'&&game&&<CityMap game={game} night={config.night} onStudio={close}
    onConcert={id=>{setConcertVenue(id);open('concert')}} onShop={()=>open('shop')} onAction={action=>{
     const next=cityAction(game,action)
     if(next===game)return false
     store.update(current=>cityAction(prepare(current),action))
     return true
    }}/>}
   {panel==='concert'&&game&&hasWardrobe(game)&&<ConcertVenue key={concertVenue} venueId={concertVenue} game={game} initialPhase={required==='ending'?'city':'lobby'} equipped={slot?.outfit??defaultOutfit}
    experience={config.concertExperience} onExperience={value=>setConfig(c=>({...c,concertExperience:value}))}
    volume={config.concertVolume} onVolume={value=>setConfig(c=>({...c,concertVolume:value}))}
    crowdVolume={config.concertCrowdVolume} onCrowdVolume={value=>setConfig(c=>({...c,concertCrowdVolume:value}))}
    ambience={config.ambience} onAmbience={value=>setConfig(c=>({...c,ambience:value}))}
    onFinish={(week:number,plan:ConcertPlan)=>store.update(s=>{
     const paid=finishConcert(s,week,plan)
     const run=paid.run
     if(paid!==s&&run?.phase==='ending'&&!run.studyOnly&&!unitCovered(run)&&outcome(s)==='failed'&&outcome(paid)!=='failed'){
      return {...paid,run:{...run,phase:'decision'}}
     }
     return paid
    },false)} onExit={()=>required==='ending'?close():open('city')}/>}
   {panel==='wardrobe'&&game&&hasWardrobe(game)&&<Wardrobe equipped={slot?.outfit??defaultOutfit} onEquip={outfit=>{store.equip(outfit);play()}}/>}
   {panel==='new'&&<><div className="card company"><span className="location-icon"><Icon name="shirt" size={24}/></span><div><h3>{mode==='sandbox'?'Independent studio':brand}</h3><p>{mode==='sandbox'?'Name your footwear business and choose how to grow it.':'Footwear and apparel · Fictional alternative-history studio'}</p></div></div>
    {mode!=='sandbox'&&path!=='plus'&&<label className="field">Company<select value={brand} onChange={event=>setBrand(event.target.value)}>
     <option>Yeezy</option><option>Labubu</option><option>Pokémon Cards</option></select></label>}
    {path==='endless'&&<p>Finish both units, then keep trading and expand to five stores from the ending.</p>}
    {path==='recovery'&&<p>Start with $900 in cash, $2,200 in debt, limited stock and low morale.</p>}
    {(mode==='sandbox'||path==='plus')&&<label className="field">Company name<input value={name} maxLength={40} onChange={e=>setName(e.target.value)} placeholder="Your studio name"/></label>}
    <label className="field">Difficulty<select value={difficulty} onChange={e=>setDifficulty(e.target.value as Difficulty)}><option>Learning</option><option>Standard</option><option>Expert</option></select></label>
    <p className="muted">{difficulty==='Learning'?'Lower overhead, optional hints and unlimited undo.':difficulty==='Standard'?'Higher overhead and one action of undo.':'Stronger competition and no undo.'}</p>
    <label className="field">Save slot<select value={slotIndex} onChange={e=>{setSlotIndex(+e.target.value);setConfirm(false)}}>{store.slots.map((s,i)=><option key={i} value={i}>Slot {i+1} · {s?s.game.name:'Empty'}</option>)}</select></label>
    <button className="gold" onClick={()=>{if(store.slots[slotIndex]&&!confirm){setConfirm(true);return}if(path==='plus'&&game){store.import(slotIndex,newGamePlus(game,difficulty,name||game.name),slot?.outfit)}
    else if(path&&path!=='plus'){store.import(slotIndex,startPath(path,difficulty,brand))}
    else store.start(slotIndex,mode,difficulty,mode==='sandbox'?name:brand);resetView();if(mode==='sandbox')close();else open('opening')}}>{confirm?'Replace career in this slot':'Open the studio'}</button></>}
   {panel==='saves'&&<><div className="cards">{store.slots.map((s,i)=>s?<button key={i} className="save-row" onClick={()=>{store.open(i);resetView();close()}}><Icon name="save"/><span><strong>{s.game.name}</strong><small>Slot {i+1} · Week {s.game.week} · {s.game.difficulty}</small></span><b>{money(s.game.cash)}</b></button>:<div className="card muted" key={i}>Slot {i+1} · Empty</div>)}</div>
    <label className="field">Import a save into an empty slot<input type="file" accept=".json,application/json" onChange={e=>{const f=e.target.files?.[0];if(f)void importGame(f)}}/></label></>}
   {panel==='credits'&&<><p>Business Empire is an unofficial educational simulation. Brand names identify the playable scenario. The studio, characters, dialogue, artwork and financial data are fictional. No brand endorsement is implied.</p><p>Business concepts are adapted from the supplied classroom materials. The 3D models and synthesized soundtrack were created for this project.</p></>}
   {panel==='settings'&&<><label className="field">Graphics<select value={config.quality?'detail':'performance'} onChange={e=>setConfig(c=>({...c,quality:e.target.value==='detail'}))}><option value="detail">Detail · shadows enabled</option><option value="performance">Performance · reduced resolution</option></select></label>
    <label className="field">Concert experience<select value={config.concertExperience} onChange={event=>{
     const value=event.target.value
     if(isConcertExperience(value))setConfig(c=>({...c,concertExperience:value}))
    }}>{Object.entries(concertExperiences).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
    <label className="field">Idle music file<input type="file" accept="audio/*,.mp3,.m4a" onChange={event=>{
     const file=event.currentTarget.files?.[0]
     if(file)void saveIdleMusic(file).then(()=>setMessage('Idle music saved in this browser.')).catch(()=>setMessage('This browser could not save the idle track.'))
    }}/></label>
    {(['music','effects','ambience'] as const).map(k=><label className="field volume" key={k}>{k}<input type="range" min="0" max="1" step=".01" value={config[k]} onChange={e=>{const value=+e.target.value;setConfig(c=>({...c,[k]:value}));tone(260,value*.06)}}/><span>{Math.round(config[k]*100)}%</span></label>)}
    {game&&<label className="field">Camera vertical offset<input type="range" min="-.8" max=".8" step=".1" value={pan} onChange={e=>setPan(+e.target.value)}/></label>}
    <div className="inline settings-actions"><button onClick={()=>{const action=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();if(action)void action.catch(()=>setMessage('Fullscreen is unavailable in this browser.'));else setMessage('Fullscreen is unavailable in this browser.')}}>Toggle fullscreen</button>{game&&<><button onClick={exportGame}>Export save</button><button onClick={goHome}>Main menu</button></>}</div></>}
   {panel==='library'&&<><button className="gold" onClick={()=>open('glossary')}>Keywords &amp; Definitions</button><h3>Business Encyclopedia</h3><Library/></>}
   {panel==='glossary'&&<Glossary business={game?.name}/>}
   {panel==='stats'&&(game?<><div className="metrics"><Metric label="Topics encountered" value={String(Object.keys(game.mastery).length)}/><Metric label="Recorded applications" value={String(Object.values(game.mastery).reduce((n,m)=>n+m.applied,0))}/><Metric label="Case study" value={run?.cases[run.unit]||game.frq?'Submitted':'Open'}/></div>
    <p>Application records track choices with evidence of the targeted concept. Use the case study to explain your reasoning in your own words.</p>
    <div className="statement">{Object.entries(game.mastery).map(([id,m])=><div key={id}><span>{id} · {topics[id as Topic][0]}</span><strong>{m.applied} / {m.attempts} applied</strong></div>)}</div>{game.learning&&<section className="card"><h3>Concepts to reinforce</h3>
     <div className="statement">{decisionIds.filter(id=>game.learning?.reviews[id]).map(id=>{
      const review=game.learning!.reviews[id]!
      const {topic}=scenarioFor(id)
      return <div key={id}><span>{topic} · {topics[topic][0]}</span><strong>{!review.done?'Practice queued':review.response===lessons[id].practice.answer?'Applied on follow-up':'Needs more review'}</strong></div>
     })}</div>
    </section>}<button onClick={()=>open('frq')}>Open practice case</button></>:<p>{store.slots.filter(Boolean).length} saved careers · {store.slots.reduce((sum,s)=>sum+(s?.game.history.length??0),0)} trading weeks completed.</p>)}
   {game&&panel==='objective'&&scene&&<><div className="speaker"><span><Icon name="users"/></span><div><strong>{scene.speaker}</strong><small>{scene.role}</small></div></div><p>{scene.prompt}</p>
    {game.mode!=='sandbox'&&hasLesson(scene.id)&&<p className="decision-priority">{lessons[scene.id].priority}</p>}
    {game.office?.competitor&&<p className="card">Simulation benchmark · {game.office.competitor} · {({Nike:'$150',Adidas:'$125','New Balance':'$135'} as Record<string,string>)[game.office.competitor]} reference price.</p>}
    {game.office?.research?.week===game.week&&<p className="card">Research brief · {game.office.research.method} with {game.office.research.sample.toLowerCase()}. {game.office.research.sample==='Existing followers'?'Consider selection bias before generalizing.':'Treat this small target sample as directional evidence.'}</p>}
    <div className="choices">{(run?permute([0,1,2,3],scene.id+game.week):[0,1,2,3]).map((i,position)=><button key={scene.choices[i].label} onClick={()=>choose(i)}><span>{String.fromCharCode(65+position)}</span>{scene.choices[i].label}</button>)}</div>
    {game.difficulty==='Learning'&&<><button className="text-button" onClick={()=>setHint(h=>!h)}>{hint?'Hide concept hint':'Show concept hint'}</button>{hint&&<p>{topics[scene.topic][2]}</p>}</>}</>}
   {game&&panel==='feedback'&&last&&decisionReview&&<DecisionFeedback id={decisionReview.id} choice={decisionReview.choice} game={game} row={last} order={run?permute([0,1,2,3],decisionReview.id+game.week):undefined} canUndo={Boolean(slot?.undo.length)}
    onContinue={()=>store.update(run?acknowledge:continueDecision,false)}
    onUndo={()=>{store.undo();open('objective')}}/>}
   {game&&panel==='practice'&&practice&&<ConceptPractice business={game.name} id={practice} response={game.learning?.reviews[practice]?.response}
    onAnswer={answer=>store.update(s=>answerPractice(s,practice,answer),false)}
    onContinue={()=>store.update(s=>completePractice(s,practice),false)}/>}
   {game&&panel==='feedback'&&last&&!decisionReview&&<><div className="metrics"><Metric label="Pairs sold" value={String(last.sold)}/><Metric label="Net profit" value={money(last.profit)} good={last.profit>=0}/><Metric label="Cash change" value={money(last.endCash-last.startCash)}/></div>
    <p>{game.last} The studio made {last.made} pairs and has {game.stock} in stock. {game.pending>0&&`This decision adds ${game.pending} points of campaign relevance next week.`}</p>
    {previous&&<><article className="card"><h3>{topics[previous.topic][0]}</h3><p>{topics[previous.topic][2]}</p></article><details><summary>Compare the four strategies</summary>{previous.choices.map(c=><p key={c.label}><strong>{c.label}</strong> · {c.note}</p>)}</details></>}
    <div className="inline settings-actions"><button className="gold" onClick={close}>Back to the studio</button><button onClick={()=>{store.undo();open('objective')}} disabled={!slot?.undo.length||!previous}>Try another choice</button></div></>}
   {game&&panel==='shop'&&<><p>Choose an item, then select an open tile in the studio. Payment happens when you place it.</p><div className="cards">{(Object.keys(furniture) as ItemKind[]).map(kind=>{const f=furniture[kind];return <button className="shop-row" key={kind} disabled={game.cash<f.cost} onClick={()=>{setPlacement({kind,turn:0});close()}}><span className="item-icon" style={{color:f.color}}><Icon name={kind==='plant'?'sun':kind==='shelf'?'stack':'cube'}/></span><span><strong>{f.name}</strong><small>{f.benefit}</small></span><b>{money(f.cost)}</b></button>})}</div></>}
   {game&&panel==='inventory'&&<><div className="metrics"><Metric label="Pairs in stock" value={`${game.stock} / ${capacity(game)}`}/><Metric label="Inventory value" value={money(Object.values(inventoryCosts(game,unitCost)).reduce((sum,cost)=>sum+cost,0))}/></div>
    <div className="inline finishes"><label>Wall paint <input type="color" value={game.wall} onChange={e=>{const wall=e.target.value;store.update(s=>({...s,wall}))}}/></label><label>Floor finish <input type="color" value={game.floor} onChange={e=>{const floor=e.target.value;store.update(s=>({...s,floor}))}}/></label></div>
    <h3>Equipment</h3><div className="cards">{game.items.map(i=><button key={i.id} className="shop-row" onClick={()=>{setPlacement({kind:i.kind,id:i.id,turn:i.turn});close()}}><Icon name="cube"/><span>{furniture[i.kind].name}</span><b>{i.stored?'Place':'Move'}</b></button>)}{!game.items.length&&<p>Equipment you buy will appear here.</p>}</div>
    {!game.expanded&&<button disabled={level(game)<2||game.cash<2800} onClick={()=>store.update(s=>({...s,expanded:true,cash:s.cash-2800}))}>Expand studio · $2,800 · Level 2</button>}</>}
   {game&&panel==='finance'&&<Reports game={game}/>}
   {game&&panel==='marketing'&&<Marketing game={game}/>}
   {game&&panel==='team'&&<TeamOffice game={game} onUpdate={update=>store.update(update)}/>}
   {game&&panel==='phone'&&<SocialFeed game={game} onUpdate={update=>store.update(update)} onAds={()=>open('computer')}/>}
   {game&&panel==='frq'&&<CaseStudy key={run?.unit??'sandbox'} game={game} unit={run?.unit??'2'} required={run?.phase==='case'}
    onSave={answer=>store.update(s=>run?submitCase(s,answer):{...s,frq:answer},false)}
    onContinue={(score,marked)=>store.update(s=>leaveCase(s,score,marked),false)}/>}
   {game&&panel==='study'&&questions.length>0&&<StudyDesk business={game.name} questions={questions} onRecord={(q,i)=>store.update(s=>studyChoice(s,q,i),false)}/>}
   {game&&panel==='opening'&&<>
    <BusinessCinematic ending="average" brand={game.name} opening/>
    <article className="card"><h3>Your first shop</h3><p>Your starting capital is {money(game.cash)}. The lease gives you room for an opening run of {game.stock} units.</p>
    <p><strong>Maya</strong> · “Let’s see what customers will actually buy. I left your first brief on the office computer.”</p></article>
    <button className="gold" onClick={close}>Open for business</button>
   </>}
   {game&&panel==='computer'&&<BusinessOS game={game} scene={scene??undefined} onUpdate={f=>store.update(s=>({...s,office:f(officeOf(s))}))} onBusinessUpdate={update=>store.update(update)} onBrief={()=>{setComputerFocus(false);objective()}} onSound={play}/>}
   {game&&run&&panel==='weekly'&&<WeeklyReview game={game} onNext={()=>{setFinalTab('summary');store.update(nextWeek,false);close()}}/>}
   {game&&run&&panel==='ending'&&<>
    {finalTab==='summary'&&<><BusinessCinematic ending={outcome(game)} brand={game.name} showcase={businessStage(game)>=5}/><div className="cinematic-caption"><strong>{game.name} · {businessStage(game)>=5?'Exceptional growth':recovered(game)?'Recovered business':stageNames[businessStage(game)-1]}</strong><span>{money(valuation(game))} valuation</span></div></>}
    <FinalSummary game={game} tab={finalTab}/>
    <div className="inline settings-actions">
     {game.mode==='career'&&run.unit==='1'&&(outcome(game)!=='failed'||run.studyOnly)&&<button className="gold" onClick={()=>{store.update(nextUnit,false);setFinalTab('summary');close()}}>Continue to Next Unit</button>}
     {outcome(game)==='failed'&&!run.studyOnly&&(studyProgress(game).completion<100||game.mode==='career'&&run.unit==='1')&&<button className="gold" onClick={()=>{store.update(beginStudyOnly,false);close()}}>Continue in Study Mode</button>}
     {run.unit==='2'&&hasGraduated(game)&&<>
      {outcome(game)!=='failed'&&<button className="gold" onClick={()=>{store.update(startEndless,false);close()}}>Continue in Endless Mode</button>}
      <button onClick={()=>start('career','plus')}>Start New Game Plus</button>
     </>}
     {hasWardrobe(game)&&outcome(game)==='failed'&&<button onClick={()=>{setConcertVenue('underpass');open('concert')}}>Visit The Underpass</button>}
     {finalTab!=='summary'&&<button onClick={()=>setFinalTab('summary')}>Business Summary</button>}
     <button onClick={()=>setFinalTab('decisions')}>Review My Decisions</button><button onClick={()=>setFinalTab('weak')}>Revise Weak Topics</button>
     <button onClick={()=>start(run.unit==='1'?'unit1':'unit2')}>Replay Unit</button><button onClick={goHome}>Return to Main Menu</button>
    </div>
   </>}
   {message&&<p role="status" className="warning">{message}</p>}
  </Modal>}
 </main>
}
const Party=lazy(()=>import('./party/Party'))
function Root(){
 const [party,setParty]=useState(()=>new URLSearchParams(location.search).has('party'))
 return <>{party?<Suspense fallback={<header className="music-loading">Opening Business Puffer Party…<MusicDock/></header>}><Party exit={()=>setParty(false)}/></Suspense>:<App openParty={()=>setParty(true)}/>}<MusicPlayer/></>
}
createRoot(document.getElementById('root')!).render(<Root/>)
