import { MusicDock } from '../MusicPlayer'
import { createClient } from '@supabase/supabase-js'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import type { Action, RoomSummary, Snapshot, Unit } from '../../server/party-game'
import { tone } from '../audio'
import { Arena, seats } from './Arena'
import './party.css'

type Session={code:string;id:string;token:string}
type Reply={room?:Snapshot;rooms?:RoomSummary[];session?:Session;message?:string;error?:string}
const secretSlot='business-puffer-party-seat-v1'
const invited=()=>new URLSearchParams(location.search).get('party')
const unitLabels:Record<Unit,string>={'1':'Unit 1','2':'Unit 2',both:'Units 1 + 2'}
const env=(import.meta as ImportMeta&{env:Record<string,string|undefined>}).env
const liveClient=env.VITE_SUPABASE_URL&&env.VITE_SUPABASE_PUBLISHABLE_KEY?createClient(env.VITE_SUPABASE_URL,env.VITE_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}}):null
function resume():Session|null{
 try{
  const saved=JSON.parse(sessionStorage.getItem(secretSlot)??'null') as Session|null
  return saved&&(!invited()||invited()===saved.code)?saved:null
 }catch{return null}
}
function saveSeat(seat:Session|null){
 try{if(seat)sessionStorage.setItem(secretSlot,JSON.stringify(seat));else sessionStorage.removeItem(secretSlot)}catch{/* In-memory seat still works. */}
}
async function request(action:Action){
 let response:Response
 try{
  response=await fetch('/api/party',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(action),signal:AbortSignal.timeout(8500)})
 }catch{
  throw new Error('Could not reach the party server. Try again in a moment.')
 }
 let data:Reply
 try{data=await response.json()}catch{throw new Error('The party server is unavailable. Try again in a moment.',{cause:response.status})}
 if(!response.ok)throw new Error(data.error??'The party server did not respond.',{cause:response.status})
 return data
}
function updateAddress(code?:string){
 const url=new URL(location.href)
 if(code)url.searchParams.set('party',code)
 else url.searchParams.delete('party')
 history.replaceState(null,'',url)
}

function Results({room,session,onAgain}:{room:Snapshot;session:Session;onAgain:()=>void}){
 const [selected,setSelected]=useState(session.id)
 const results=room.result
 if(!results)return null
 const entries=results.log.filter(entry=>entry.player===selected)
 const winner=results.rankings.find(p=>p.id===room.winner)
 return <section className="puffer-results">
  <div className="puffer-kicker">MATCH COMPLETE</div><h2>{winner?`${winner.name} wins!`:'Match complete'}</h2>
  <ol className="puffer-ranking">{results.rankings.map((p,i)=><li key={p.id}><strong>{i+1}. {p.name}</strong><span>{p.correct} correct · {p.average===null?'—':`${(p.average/1000).toFixed(1)} s avg`}</span></li>)}</ol>
  <label className="puffer-field">Answer review <select value={selected} onChange={e=>setSelected(e.target.value)}>{results.rankings.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
  {!entries.length&&<p>There are no recorded turns for this player.</p>}
  <div className="puffer-review">{entries.map((entry,i)=><article key={i}>
   <small>{entry.type==='correct'?'Correct answer':'Missed term candidates'} · Topic {entry.topic} · {entry.topicName}</small>
   <ul>{entry.terms.map(term=><li key={term.name}><strong>{term.name}</strong> {term.definition}</li>)}</ul>
  </article>)}</div>
  <button className="puffer-primary" onClick={onAgain} disabled={room.host!==session.id}>Play Again</button>
  {room.host!==session.id&&<p className="puffer-muted">Waiting for the host to reopen the lobby.</p>}
 </section>
}
export default function Party({exit}:{exit:()=>void}){
 const [session,setSession]=useState(resume)
 const [room,setRoom]=useState<Snapshot|null>(null)
 const [publicRooms,setPublicRooms]=useState<RoomSummary[]>([])
 const [roomListStatus,setRoomListStatus]=useState<'loading'|'ready'|'unavailable'>('loading')
 const [name,setName]=useState('')
 const [code,setCode]=useState(invited()??'')
 const [unit,setUnit]=useState<Unit>('both')
 const [visibility,setVisibility]=useState<'public'|'private'>('private')
 const [answer,setAnswer]=useState('')
 const [notice,setNotice]=useState('')
 const [failure,setFailure]=useState('')
 const [working,setWorking]=useState(false)
 const [help,setHelp]=useState(false)
 const [sound,setSound]=useState(false)
 const [crt,setCrt]=useState(false)
 const [offset,setOffset]=useState(0)
 const [clock,setClock]=useState(Date.now())
 const currentSession=useRef(session)
 const currentVersion=useRef(-1)
 const input=useRef<HTMLInputElement>(null)
 const apply=useCallback((r:Snapshot,started:number)=>{
  if(r.version<currentVersion.current)return
  currentVersion.current=r.version
  const arrived=Date.now()
  setOffset(r.serverTime-(started+arrived)/2);setClock(arrived);setRoom(r)
 },[])
 function remember(seat:Session|null){
  currentVersion.current=-1;currentSession.current=seat;setSession(seat);saveSeat(seat)
  updateAddress(seat?.code)
 }
 const sync=useCallback(async(seat:Session)=>{
  const started=Date.now()
  try{
   const result=await request({...seat,action:'sync'})
   if(currentSession.current!==seat)return
   if(result.room)apply(result.room,started)
   setFailure('')
  }catch(error){
   if(currentSession.current!==seat)return
   if(error instanceof Error&&[401,404].includes(Number(error.cause))){
    currentVersion.current=-1;currentSession.current=null;setSession(null);setRoom(null);saveSeat(null)
    setFailure(error.message)
   }else setFailure('Connection interrupted. Reconnecting to your seat…')
  }
 },[apply])
 const channel=room?.channel
 useEffect(()=>{
  if(!session)return
  let pending=false
  const pull=async()=>{
   if(pending)return
   pending=true
   try{await sync(session)}finally{pending=false}
  }
  void pull()
  // Poll also advances an expired turn when the authoritative service has no open request.
  const gap=room?.phase==='playing'?(liveClient?950:375):1400
  const timer=window.setInterval(pull,gap)
  const subscription=liveClient&&channel?liveClient.channel(channel).on('broadcast',{event:'room'},()=>void pull()).subscribe():null
  return()=>{clearInterval(timer);if(subscription)void liveClient?.removeChannel(subscription)}
 },[session,channel,room?.phase,sync])
 useEffect(()=>{
  if(session)return
  let active=true
  let pending=false
  const refresh=async()=>{
   if(pending)return
   pending=true
   try{
    const data=await request({action:'list'})
    if(active){setPublicRooms(data.rooms??[]);setRoomListStatus('ready')}
   }catch{
    if(active){setPublicRooms([]);setRoomListStatus('unavailable')}
   }finally{pending=false}
  }
  void refresh()
  const timer=window.setInterval(refresh,5500)
  return()=>{active=false;clearInterval(timer)}
 },[session])
 useEffect(()=>{
  if(room?.phase!=='playing')return
  const id=setInterval(()=>setClock(Date.now()),100)
  return()=>clearInterval(id)
 },[room?.phase])
 const myTurn=room?.phase==='playing'&&room.active===session?.id&&!room.pop
 useEffect(()=>{setAnswer('');setNotice('');if(myTurn)input.current?.focus()},[room?.turn,myTurn])
 const popMark=room?.pop?.until
 useEffect(()=>{if(popMark&&sound){tone(108,.15,.2,'square');tone(31,.13,.45,'sine')}},[popMark,sound])
 useEffect(()=>{
  if(!sound)return
  const bass=[65.41,73.42,58.27,55,65.41,58.27]
  let step=0
  const id=setInterval(()=>{
   const n=bass[step++%bass.length]
   tone(n,.047,.95,'sine',true)
   if(step%3===0)tone(n*2.01,.023,1.36,'triangle',true)
  },620)
  return()=>clearInterval(id)
 },[sound])
 const seconds=room?.deadline?Math.max(0,(room.deadline-clock-offset)/1000):0
 const tense=room?.phase==='playing'&&!room.pop&&seconds<=4
 useEffect(()=>{
  if(!tense||!sound)return
  const id=setInterval(()=>tone(48,.12,.19,'triangle',true),285)
  return()=>clearInterval(id)
 },[tense,sound])
 async function send(action:Action){
  if(working)return
  const seat=currentSession.current
  setWorking(true);setNotice('');setFailure('')
  const started=Date.now()
  try{
   const result=await request({...seat,...action})
   if(action.action==='leave'){remember(null);setRoom(null);setCode('');return}
   if(result.session)remember(result.session)
   if(result.room)apply(result.room,started)
   if(result.message)setNotice(result.message)
   else if(action.action==='answer'&&sound)tone(420,.075,.15)
  }catch(error){setFailure(error instanceof Error?error.message:'The room could not update.')}
  finally{setWorking(false)}
 }
 function leave(){
  setHelp(false)
  if(session)void send({action:'leave'})
  else{updateAddress();exit()}
 }
 async function invite(){
  if(!room)return
  const url=new URL(location.href);url.searchParams.set('party',room.code)
  try{await navigator.clipboard.writeText(url.toString());setNotice('Invite link copied.')}
  catch{setNotice(url.toString())}
 }
 const me=room?.players.find(p=>p.id===session?.id)
 const host=room?.host===session?.id
 const active=room?.players.find(p=>p.id===room.active)
 const canStart=!!room&&room.players.length>=2&&room.players.every(p=>p.online&&(p.ready||p.id===room.host))
 const turnSubmit=(e:FormEvent)=>{
  e.preventDefault()
  if(!room||!myTurn||seconds<=0||!answer.trim())return
  void send({action:'answer',answer,turn:room.turn});setAnswer('')
 }
 return <main className="puffer">
  <header className="puffer-header">
   <button className="puffer-back" onClick={leave}>{session?'Leave room':'Business Empire'}</button>
   <span className="puffer-top-label">BUSINESS PUFFER PARTY</span>
   <div className="puffer-tools">
    <button onClick={()=>setHelp(h=>!h)} aria-expanded={help}>How to Play</button>
    <button aria-pressed={sound} onClick={()=>{if(!sound)tone(113,.06,.32);setSound(v=>!v)}}>Sound {sound?'on':'off'}</button>
   </div>
   <MusicDock/>
  </header>
  {help&&<section className="puffer-how" aria-label="How to Play">
   <div><h2>How to Play</h2><button onClick={()=>setHelp(false)} aria-label="Close instructions">×</button></div>
   <p>Join 2–6 players and ready up. When the puffer swims to your seat, type a business term before the timer runs out. You can retry a wrong answer while the clock runs. Each answer can be used once per category.</p>
   <p>When the puffer pops, the active player loses a heart. After two pops, that player watches from their seat. The last player with a heart wins.</p>
   <label><input type="checkbox" checked={crt} onChange={e=>setCrt(e.target.checked)}/> CRT scanlines</label>
  </section>}
  <div className={`puffer-layout${!room?' puffer-landing':''}`}>
   <section className="puffer-viewport" aria-label="Underwater arena">
    <div className="puffer-stage">
     <Arena room={room} offset={offset} crt={crt}/>
     {room?.players.map(p=>{
      const [x,y]=seats[p.seat]
      return <div className={`puffer-seat${room.active===p.id?' current':''}${!p.hearts?' eliminated':''}`} style={{left:`${x*100}%`,top:`${y*100}%`}} key={p.id} data-seat={p.seat}>
       <strong>{p.name}{p.id===session?.id?' · You':''}</strong>
       <span className="puffer-hearts" aria-label={`${p.hearts} of 2 hearts`}><i className={p.hearts>=1?'':'empty'}/><i className={p.hearts>=2?'':'empty'}/></span>
       <small>{!p.hearts?'Spectating':!p.online?'Reconnecting':room.phase==='lobby'?(p.id===room.host?'Host':p.ready?'Ready':'Not ready'):room.active===p.id?(p.id===session?.id?'Your turn':'On turn'):' '}</small>
      </div>
     })}
     {!room&&<div className="puffer-title"><small>REAL-TIME MULTIPLAYER</small><h1>Business<br/>Puffer Party</h1></div>}
     {room&&<div className="puffer-roomplate"><span>{room.visibility==='private'?'PRIVATE':'PUBLIC'} ROOM</span><strong>{room.code}</strong></div>}
    </div>
    {room?.phase==='playing'&&<section className={`puffer-question${tense?' urgent':''}`}>
     <div className="puffer-question-meta"><small>TURN {room.turn} · TOPIC {room.question?.topic}</small><strong className="puffer-timer">{room.pop?'POP!':`${seconds.toFixed(1)} s`}</strong></div>
     <h2>{room.question?.prompt}</h2>
     <div className="puffer-meter" aria-hidden="true"><span style={{width:`${Math.min(100,seconds*1000/Math.max(1,room.deadline-room.started)*100)}%`}}/></div>
     {room.latest&&<p className="puffer-used">Last correct · {room.players.find(p=>p.id===room.latest?.player)?.name} · {room.latest.term}</p>}
     {room.question?.category&&room.used.length>0&&<p className="puffer-used">Already used · {room.used.join(' · ')}</p>}
     {myTurn?<form className="puffer-answer" onSubmit={turnSubmit}><input ref={input} aria-label="Your answer" value={answer} maxLength={90} onChange={e=>setAnswer(e.target.value)} placeholder="Type a business term" autoComplete="off" spellCheck={false}/><button className="puffer-primary" disabled={working||!answer.trim()||seconds<=0}>Submit</button></form>
      :<p className="puffer-muted">{room.pop?`${active?.name??'A player'} lost a heart.`:me?.hearts===0?`Spectating · ${active?.name??'Next player'} is answering.`:`${active?.name??'Next player'} is answering.`}</p>}
    </section>}
   </section>
   <aside className="puffer-side">
    {!room&&!session&&<>
     <h2>Find a room</h2>
     <label className="puffer-field">Nickname<input value={name} maxLength={18} onChange={e=>setName(e.target.value)} placeholder="Your nickname" autoComplete="off"/></label>
     <form className="puffer-field" onSubmit={e=>{e.preventDefault();void send({action:'join',code,name})}}><label htmlFor="puffer-code">Room code</label><div className="puffer-row"><input id="puffer-code" maxLength={8} value={code} placeholder="8-character code" onChange={e=>setCode(e.target.value.toUpperCase())}/><button disabled={working}>Join</button></div></form>
     <h3>Public rooms</h3>
     <div className="puffer-room-list">{publicRooms.length?publicRooms.map(r=><button key={r.code} disabled={working} onClick={()=>void send({action:'join',code:r.code,name})}><span>{r.host} · {unitLabels[r.unit]}</span><strong>{r.count}/6</strong></button>):<p className="puffer-muted" role="status">{roomListStatus==='loading'?'Checking for public rooms…':roomListStatus==='unavailable'?'Public rooms are unavailable. Retrying…':'No open public rooms.'}</p>}</div>
     <h3>Host a room</h3>
     <div className="puffer-row">
      <label className="puffer-field">Visibility<select value={visibility} onChange={e=>setVisibility(e.target.value as typeof visibility)}><option value="private">Private</option><option value="public">Public</option></select></label>
      <label className="puffer-field">Curriculum<select value={unit} onChange={e=>setUnit(e.target.value as Unit)}>{Object.entries(unitLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
     </div>
     <button className="puffer-primary" disabled={working} onClick={()=>void send({action:'create',name,visibility,unit})}>Create room</button>
    </>}
    {session&&!room&&<><h2>Rejoining the room</h2><p>Recovering your seat…</p><button onClick={()=>{remember(null);setFailure('')}}>Return to room finder</button></>}
    {room?.phase==='lobby'&&<>
     <div className="puffer-kicker">UNDERWATER LOBBY</div><h2>Gather the krill</h2>
     <div className="puffer-row puffer-code"><strong>{room.code}</strong><button onClick={()=>void invite()}>Copy invite</button></div>
     <div className="puffer-roster"><h3>Seats · {room.players.length}/6</h3>{room.players.map(p=><p key={p.id}><strong>{p.name}</strong><span>{p.id===room.host?'Host':!p.online?'Reconnecting':p.ready?'Ready':'Not ready'}</span></p>)}</div>
     <div className="puffer-row">
      <label className="puffer-field">Visibility<select disabled={!host||working} value={room.visibility} onChange={e=>void send({action:'settings',visibility:e.target.value})}><option value="private">Private</option><option value="public">Public</option></select></label>
      <label className="puffer-field">Curriculum<select disabled={!host||working} value={room.unit} onChange={e=>void send({action:'settings',unit:e.target.value})}>{Object.entries(unitLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
     </div>
     {host?<><button className="puffer-primary puffer-wake" disabled={working||!canStart} onClick={()=>void send({action:'start'})}>Wake the Puffer</button>{!canStart&&<p className="puffer-muted">Waiting for at least one guest and all guests to be ready.</p>}</>
      :<button className="puffer-primary" aria-pressed={!!me?.ready} disabled={working} onClick={()=>void send({action:'ready',ready:!me?.ready})}>{me?.ready?'Unready':'Ready up'}</button>}
    </>}
    {room?.phase==='playing'&&<>
     <div className="puffer-kicker">{unitLabels[room.unit].toUpperCase()}</div><h2>{room.pop?'Puffer pop!':'Stay afloat'}</h2>
     <p>{me?.hearts===0?'You’re spectating. The match continues until one player survives.':myTurn?'Type an answer before the puffer bursts.':`The puffer is with ${active?.name??'the next player'}.`}</p>
     <div className="puffer-roster">{room.players.map(p=><p key={p.id}><strong>{p.name}</strong><span>{p.hearts===0?'Out':`${p.hearts} / 2 hearts`}</span></p>)}</div>
    </>}
    {room?.phase==='finished'&&session&&<Results room={room} session={session} onAgain={()=>void send({action:'again'})}/>}
    {notice&&<p className="puffer-notice" role="status">{notice}</p>}
    {failure&&<p className="puffer-error" role="alert">{failure}</p>}
   </aside>
  </div>
 </main>
}
