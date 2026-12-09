import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { difficulties, emptyStats, judge, loadBeatmap, makeNotes, rhythmAccuracy, scoreHit, type Difficulty, type Grade, type Note, type RhythmStats } from './rhythm'
import { tone } from './audio'
import './rhythm.css'

export function RhythmResults({stats}:{stats:RhythmStats}){
 const accuracy=rhythmAccuracy(stats)
 const grade=accuracy>=95?'S':accuracy>=88?'A':accuracy>=75?'B':accuracy>=60?'C':'D'
 return <section className="card rhythm-results"><h4>Rhythm results · {grade}</h4>
  <p>{stats.score.toLocaleString()} score · {accuracy.toFixed(1)}% accuracy · {stats.maxCombo} max combo</p>
  <p>{Object.entries(stats.counts).map(([label,count])=>label+' '+count).join(' · ')}</p>
 </section>
}
export function ConcertRhythm({song,media,difficulty,offset,size,reduced,hitVolume,onStats}:{
 song:{id:string;src:string};media:React.RefObject<HTMLAudioElement|null>;difficulty:Difficulty;offset:number;
 size:number;reduced:boolean;hitVolume:number;onStats:(stats:RhythmStats)=>void
}){
 const [notes,setNotes]=useState<Note[]>([])
 const [status,setStatus]=useState('Analyzing this song…')
 const [now,setNow]=useState(0)
 const [index,setIndex]=useState(0)
 const [stats,setStats]=useState(emptyStats)
 const [feedback,setFeedback]=useState<Grade>()
 const cursor=useRef(0)
 const live=useRef(emptyStats())
 const host=useRef<HTMLDivElement>(null)
 const held=useRef<{pointer?:number;grade:Grade;x:number;y:number}|undefined>(undefined)
 const config=difficulties[difficulty]
 const note=notes[index]
 const active=note&&note.at-now<=config.approach&&now<=note.at+note.duration+.14
 const callback=useRef(onStats)
 callback.current=onStats

 useEffect(()=>{
  const controller=new AbortController()
  const key=song.src.startsWith('blob:')?song.id:song.src
  void loadBeatmap(song.src,key,controller.signal).then(beats=>{
   if(controller.signal.aborted)return
   const map=makeNotes(beats,difficulty)
   cursor.current=map.findIndex(item=>item.at>=(media.current?.currentTime??0)+.13)
   if(cursor.current<0)cursor.current=map.length
   setIndex(cursor.current);setNotes(map);setStatus(map.length?'':'No strong beats detected for this track.')
  }).catch(()=>{if(!controller.signal.aborted)setStatus('Beat analysis unavailable. The concert will continue.')})
  return ()=>controller.abort()
 },[song.id,song.src,difficulty,media])
 function hit(result:Grade){
  held.current=undefined
  setFeedback(result)
  live.current=scoreHit(live.current,result)
  setStats(live.current)
  callback.current(live.current)
  cursor.current++
  setIndex(cursor.current)
  if(result!=='MISS')tone(700,hitVolume*.07,.10)
 }
 const position=(target:Note,clock:number)=>{
  const progress=Math.max(0,Math.min(1,(clock-target.at)/target.duration||0))
  return [target.x+(target.kind==='slider'?18*progress*(target.x>50?-1:1):0),target.y]
 }
 useEffect(()=>{
  let frame=0
  const tick=()=>{
   const audio=media.current
   if(audio&&!audio.paused){
    const time=audio.currentTime+offset/1000
    const target=notes[cursor.current]
    setNow(time)
    if(target&&held.current&&time>=target.at+target.duration)hit(held.current.grade)
    else if(target&&!held.current&&time>target.at+config.window/1000)hit('MISS')
    else if(target?.kind==='slider'&&held.current?.pointer!==undefined){
     const [x,y]=position(target,time)
     if(Math.hypot(x-held.current.x,(y-held.current.y)*.55)>9)hit('MISS')
    }
   }
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return ()=>cancelAnimationFrame(frame)
 },[notes,offset,config.window,media,hitVolume])
 function press(pointer?:number){
  const audio=media.current
  const current=notes[cursor.current]
  if(!current||!audio||audio.paused||held.current)return
  const error=(audio.currentTime+offset/1000-current.at)*1000
  if(error < -config.window)return
  const grade=judge(error,config.window)
  if(grade==='MISS'||!current.duration)hit(grade)
  else held.current={pointer,grade,x:current.x,y:current.y}
 }
 function release(){if(held.current)hit('MISS')}
 useEffect(()=>{
  const key=(event:KeyboardEvent)=>{
   if(event.code!=='KeyJ'||event.repeat||event.altKey||event.ctrlKey||event.metaKey||
    (event.type==='keydown'&&event.target instanceof Element&&event.target.closest('input,textarea,select,[contenteditable]')))return
   event.preventDefault()
   if(event.type==='keydown')press()
   else release()
  }
  window.addEventListener('keydown',key);window.addEventListener('keyup',key)
  return ()=>{window.removeEventListener('keydown',key);window.removeEventListener('keyup',key)}
 })
 function move(event:PointerEvent){
  const bounds=host.current?.getBoundingClientRect()
  if(!bounds||!held.current)return
  held.current.x=100*(event.clientX-bounds.left)/bounds.width
  held.current.y=100*(event.clientY-bounds.top)/bounds.height
 }
 const [x,y]=note?position(note,now):[0,0]
 return <div ref={host} className={`rhythm-overlay${reduced?' rhythm-reduced':''}`}>
  <div className="rhythm-hud">{status||`${stats.score.toLocaleString()} pts · ${stats.combo}× combo · ${rhythmAccuracy(stats).toFixed(1)}%`} <small>J to hit</small></div>
  {feedback&&<output key={index} className={'rhythm-feedback rhythm-'+feedback.toLowerCase()}>{feedback}</output>}
  {active&&note.kind==='slider'&&<span className="rhythm-path" style={{left:`${Math.min(note.x,note.x+(note.x>50?-18:18))}%`,top:`${y}%`}}/>}
  {active&&<button className="rhythm-note" aria-label={`${note.kind} note ${index+1}`}
   style={{left:`${x}%`,top:`${y}%`,width:config.size*size,height:config.size*size,'--approach':1+Math.max(0,(note.at-now)/config.approach)*1.55} as React.CSSProperties}
   onPointerDown={event=>{event.preventDefault();event.currentTarget.setPointerCapture(event.pointerId);press(event.pointerId)}}
   onPointerMove={move} onPointerUp={release} onPointerCancel={release} onClick={event=>{if(event.detail===0)press()}}>
   <span>{index+1}</span><small>{note.kind==='tap'?'':note.kind.toUpperCase()}</small>
  </button>}
 </div>
}

export function saveRhythmHighScore(id:string,difficulty:Difficulty,stats:RhythmStats){
 try{
  const key=`empire-rhythm-best:${id}:${difficulty}`
  const previous=JSON.parse(localStorage.getItem(key)??'null')
  if(!previous||stats.score>previous.score)localStorage.setItem(key,JSON.stringify(stats))
 }catch{/* Scores can still be viewed in this session. */}
}
