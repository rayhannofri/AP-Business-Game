import { pianoDuet } from './underpass-art'
import { ConcertRhythm, RhythmResults, saveRhythmHighScore } from './ConcertRhythm'
import { difficulties, type Difficulty as RhythmDifficulty, type RhythmStats } from './rhythm'
import { stadiumArt } from './stadium-art'
import { useEffect, useRef, useState } from 'react'
import { crowdApplause, setInternalMusicPlaying, tone } from './audio'
import { canPerform, concertExperiences, concertHistory, highlightsSeconds, musicCareer, remainingEarnings, venueIds, venueUnlocked, venues, type VenueId, type ConcertExperience, type ConcertPlan } from './concert'
import type { Career } from './engine'
import { KeywordFeedback } from './KeywordFeedback'
import { builtInTracks, loadImports } from './music-library'
import { outfitIds, outfits, type Outfit } from './outfits'
import { explainKeyword } from './question-keywords'
import './concert.css'

type Phase='city'|'lobby'|'backstage'|'walk'|'show'|'applause'|'receipt'
type Song={id:string;title:string;artist:string;src:string}
const streets=['Studio','The Underpass']
const openingId='heard-em-say-live'
const concertTracks=builtInTracks.map(track=>track.id===openingId
 ? {...track,title:"Heard ’Em Say (Live at Abbey Road)",artist:'Kanye West and John Legend'}
 : track)
const showPhases: Phase[]=['backstage','walk','show','applause']
const money=(value:number)=>value.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
const looks:Record<Outfit,[string,string,string]> = {
 college:['#ed873b','#294f97','#354970'],registration:['#ec70a6','#ad4775','#f0ece0'],
 heartbreak:['#85808c','#c4bdc9','#4f4a55'],donda:['#d43948','#8d1d36','#af293e'],
}

function VenueArt({phase,location,lighting,outfit,energy,cheers,beatClock,phaseTime,venueId,effect='standard'}:{venueId:VenueId;effect?:string;phase:Phase;location:number;lighting:string;outfit:Outfit;energy:()=>number;cheers:number;beatClock:()=>number;phaseTime?:()=>number}){
 const venue=venues[venueId]
 const canvas=useRef<HTMLCanvasElement>(null)
 const meter=useRef(energy)
 meter.current=energy
 const animationClock=useRef(phaseTime)
 animationClock.current=phaseTime
 const clock=useRef(beatClock)
 clock.current=beatClock
 useEffect(()=>{
  const ctx=canvas.current?.getContext('2d')
  if(!ctx)return
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  let frame=0, origin=window.performance.now(), last=0, walkX=41
  const box=(x:number,y:number,w:number,h:number,color:string)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
  const figure=(x:number,y:number,time:number)=>{
   const [coat,trim,pants]=looks[outfit]
   const pace=time?Math.round(Math.sin(time*13)*3):0
   box(x-9,y+15,20,3,'#110c19');box(x-5,y+6,5,10+pace,pants);box(x+2,y+6,5,10-pace,pants)
   box(x-7,y-7,16,15,coat);box(x-5,y-5,12,3,trim);box(x-9,y-4,3,9,coat);box(x+9,y-4,3,9,coat)
   box(x-5,y-17,12,11,outfit==='donda'?'#30242e':'#95583f');box(x-6,y-19,13,4,'#211820')
   if(outfit==='heartbreak'){box(x-5,y-14,12,3,'#20151d');box(x+4,y-4,3,3,'#ee5467')}
   if(outfit==='college')box(x-7,y-1,16,3,trim)
  }
  function draw(now:number){
   frame=requestAnimationFrame(draw)
   if(now-last<33)return
   last=now
   const t=reduced?0:animationClock.current?.()??(now-origin)/1000
   const beat=phase==='show'?meter.current():0
   box(0,0,480,244,'#171123')
   if((venueId==='globe'||venueId==='floating')&&['walk','show','applause'].includes(phase)){
    stadiumArt(ctx!,venueId,t,beat,lighting,effect)
    return
   }
   if(phase==='city'){
    box(0,0,480,121,'#24182f')
    box(0,120,480,124,'#332837')
    box(0,188,480,42,'#211e30')
    for(let i=0;i<9;i++){box(i*63,208,30,2,'#635468');box(i*63,175,53,2,'#564453')}
    for(const [x,sign,color] of [[42,'YEEZY STUDIO','#d8ad7b'],[304,venue.sign,venue.color]] as const){
     box(x,48,126,114,'#35293b');box(x-5,46,136,8,'#5c4159')
     for(let y=58;y<154;y+=9)for(let col=x+4+y%3*4;col<x+118;col+=17)box(col,y,12,1,'#64435c')
     box(x+48,103,36,60,'#1b1523');box(x+52,109,28,51,'#643550');box(x+14,65,97,19,'#24162d')
     ctx!.font='bold 9px monospace';ctx!.fillStyle=color;ctx!.fillText(sign,x+21,78)
     box(x+10,90,25,27,'#bb7664');box(x+94,90,22,27,'#bb7664')
    }
    const car=(t*46)%570-55
    box(car,201,50,13,'#62466d');box(car+9,195,23,7,'#987788');box(car+47,205,6,4,'#e8bb85')
    walkX+=( (location?365:102)-walkX)*.16
    figure(walkX,150,Math.abs((location?365:102)-walkX)>4?t:0)
    return
   }
   for(let y=0;y<163;y+=12)for(let x=(y%24===0?0:-13);x<480;x+=26)box(x,y,24,10,(x+y)%3?'#2e2136':'#38273f')
   box(0,147,480,97,'#211826')
   if(phase==='lobby'||phase==='backstage'){
    box(30,36,182,112,venue.color)
    if(venueId!=='underpass'){
     box(224,34,105,70,'#272239')
     box(229,40,95,57,venue.color)
     ctx!.font='bold 8px monospace';ctx!.fillStyle='#231c31';ctx!.fillText(venue.sign,238,72)
    };box(40,45,160,94,'#2a2034')
    box(54,58,65,49,'#986e85');box(59,63,55,39,'#573c60')
    for(let i=0;i<5;i++){box(55+i*14,53,4,5,'#ffce9c');box(55+i*14,109,4,5,'#ffce9c')}
    box(36,123,99,12,'#80505f');box(167,82,24,60,'#8f5974');box(169,84,20,3,'#daad87')
    box(323,102,109,34,'#603950');box(321,100,114,5,'#a86c85')
    for(let i=0;i<5;i++){box(331+i*19,87,12,13,['#af6984','#7876ab','#c0895a'][i%3]);box(333+i*19,90,8,2,'#efb390')}
    ctx!.font='bold 10px monospace';ctx!.fillStyle='#eea9c2';ctx!.fillText('MERCH',354,123)
    ctx!.fillText('BACKSTAGE',49,31)
    figure(phase==='lobby'?244:106,150,phase==='backstage'?t:0)
    if(phase==='lobby'){box(379,65,13,13,'#b77d53');box(376,61,17,5,'#4f282d');box(374,79,22,21,'#704989');ctx!.fillText(venue.manager.toUpperCase()+' · VENUE MANAGER',312,148)}
    return
   }
   const stageX=phase==='walk'?Math.floor(Math.min(1,t/2.7)*24)-24:0
   ctx!.save();ctx!.translate(stageX,0)
   if(venueId==='underpass'&&phase==='walk'&&!reduced){
    const focus=Math.min(1,Math.max(0,(t-1.45)/2.1))
    const zoom=1.17-.17*focus
    ctx!.translate(373-137*focus,81);ctx!.scale(zoom,zoom);ctx!.translate(-373+137*focus,-81)
   }
   if(venueId==='underpass'){
    box(0,10,480,112,'#4d1b28')
    for(let x=0;x<480;x+=15){box(x,10,4,111,'#2c141d');box(x+4,10,2,110,'#662332')}
    box(28,119,424,27,'#58342d');box(33,119,414,4,'#dd9a62')
   }else box(64,27,352,104,'#25172e');
box(67,119,348,27,'#5b374e');box(71,120,343,4,lighting)
   if(venueId==='theater'){
    for(const x of [25,357]){box(x,44,101,39,'#141426');box(x+4,48,93,31,lighting)}
    for(let level=0;level<3;level++)for(let i=0;i<28;i++)box(i*18,10+level*8,3,2,'#af95c4')
   }
   for(const x of venueId==='underpass'?[76,383]:[40,76,383,420]){
    box(x,78,26,40,'#1b1623');box(x+4,83,18,14,'#403044');box(x+4,100,18,13,'#453446')
    box(x+8,87,10,6,'#231b2e');box(x+8,104,10,6,'#231b2e')
   }
   for(let i=0;i<6;i++){
    const x=93+i*59
    box(x,20,18,7,'#6c5270')
    if(phase==='show'&&ctx){
     ctx.save();ctx.globalAlpha=.09+beat*.29
     ctx.fillStyle=venueId==='underpass'?(i%2?'#ffc47c':lighting):i%2?lighting:'#e898da'
     ctx.beginPath();ctx.moveTo(x,25);ctx.lineTo(x-55+Math.sin(t*1.6+i)*48,140);ctx.lineTo(x+60,140);ctx.closePath();ctx.fill();ctx.restore()
     box(x+4,26,10,4,lighting)
    }
   }
   box(252,91,2,26,'#b8a4b5');box(246,89,10,3,'#524764');box(248,116,10,2,'#a194aa')
   if(venueId==='underpass'){
    if(phase==='walk'&&t>=1.15){
     ctx!.fillStyle='#ffc77c44';ctx!.beginPath();ctx!.moveTo(376,13);ctx!.lineTo(336,121);ctx!.lineTo(440,121);ctx!.closePath();ctx!.fill()
    }
    pianoDuet(ctx!,t,beat,phase==='walk')
    if(phase!=='walk'||t>=1.65)figure(phase==='walk'?78+Math.min(1,(t-1.65)/2)*155:233+Math.sin(t*.8)*28,102,phase==='walk'||phase==='show'?t:0)
    box(189,125,25,7,'#221b22');box(306,125,25,7,'#221b22')
   }else figure(phase==='walk'?74+Math.min(1,t/2.7)*159:233,102,phase==='walk'||phase==='show'?t:0)
   ctx!.restore()
   const skins=['#bd845f','#81523f','#d09a77','#a2614e']
   const shirts=['#795589','#ae506e','#61728e','#996a58','#3f6970']
   for(let row=0;row<(venueId==='underpass'?10:14);row++)for(let col=0;col<(venueId==='theater'?30:20);col++){
    const i=row*20+col,x=10+col*(venueId==='theater'?16:24)+(row%2)*7+(i*19)%5
    const dance=phase==='show'||phase==='applause'
    const jump=dance?Math.round((Math.sin(t*7+i*1.7)+1)*(1+beat*3)):0
    const y=139+row*(venueId==='underpass'?10:7)-jump
    box(x,y+5,13,7,shirts[(i*13)%5]);box(x+3,y,7,7,skins[(i*11)%4]);box(x+2,y,9,2,'#261c2a')
    if(effect==='phones'&&(i+Math.floor(t*7))%13===0)box(x+10,y-2,2,2,'#d9eeff')
    if(dance&&(i+Math.floor(t*3)+cheers)%7<2){box(x-1,y-3,2,10,skins[i%4]);box(x+13,y-2,2,9,skins[i%4])}
   }
   if(phase==='show'){
    const pulse=Math.max(0,1-(clock.current()%0.5)*6)
    box(9,222,46,12,'#251930');box(13,226,38,4,'#6c4a6e');box(13,226,Math.round(38*pulse),4,'#f7b0cc')
   }
   if(effect==='fog'&&phase==='show'){
    for(let i=0;i<5;i++)box((i*119+t*16)%540-60,118+i*19,110,6,'#bda5dd42')
   }
   if(phase==='walk'&&(venueId!=='underpass'||t<1.15))box(0,0,480,126,'#0a0913b8')
  }
  frame=requestAnimationFrame(draw)
  return ()=>cancelAnimationFrame(frame)
 },[phase,location,lighting,outfit,cheers,venue,venueId,effect])
 return <canvas className="concert-art" ref={canvas} width={480} height={244} role="img" aria-label={phase==='city'?`Animated exterior of ${venue.name}`:phase==='lobby'||phase==='backstage'?'Venue dressing room and merchandise counter':`Stage and animated crowd at ${venue.name}`}/>
}

export function ConcertHistory({game}:{game:Career}){
 const stats=musicCareer(game)
 const [montage,setMontage]=useState(false)
 const [frame,setFrame]=useState(0)
 const history=concertHistory(game)
 const played=venueIds.filter(id=>history.some(show=>show.venue===id))
 const preview=played[frame]
 const upcoming=venueIds.find(id=>!venueUnlocked(game,id))
 useEffect(()=>{
  if(!montage||frame>=played.length-1)return
  const timer=window.setTimeout(()=>setFrame(value=>value+1),3500)
  return ()=>window.clearTimeout(timer)
 },[montage,frame,played.length])
 return <section aria-label="Music career">
  <div className="concert-stats">
   <span>Total attendance<strong>{stats.attendance.toLocaleString()}</strong></span><span>Largest venue<strong>{stats.largest?venues[stats.largest].name:'—'}</strong></span>
   <span>Shows<strong>{stats.shows}</strong></span><span>Net earnings<strong>{money(stats.earnings)}</strong></span>
   <span>Fans gained<strong>{stats.fans}</strong></span><span>Artist reputation<strong>{stats.reputation}/100</strong></span>
   <span>Merchandise sold<strong>{stats.merchandise} items</strong></span>
  </div>
  {upcoming&&<p>Next venue · {venues[upcoming].name} · {money(remainingEarnings(game,upcoming))} remaining</p>}
  {!!played.length&&<button onClick={()=>{setFrame(0);setMontage(value=>!value)}}>{montage?'Close career montage':'Play career montage'}</button>}
  {montage&&preview&&<section className="concert-milestone"><h4>{venues[preview].name}</h4>
   <VenueArt key={preview} venueId={preview} phase="show" location={1} lighting={venues[preview].color} outfit={history.find(show=>show.venue===preview)!.outfit} energy={()=>.5} cheers={0} beatClock={()=>0}/>
   {frame<played.length-1&&<button onClick={()=>setFrame(value=>value+1)}>Next venue</button>}
  </section>}
  <details><summary>Venue progress</summary><ul>{venueIds.map(id=><li key={id}>{venues[id].name} · {venueUnlocked(game,id)?'Unlocked':money(remainingEarnings(game,id))+' remaining'}</li>)}</ul></details>
  {history.length?<ul className="concert-history">{[...history].reverse().map(show=><li key={show.week}>
   <strong>Week {show.week} · {venues[show.venue].name}</strong><span>{money(show.netPay)} net · {show.fans} fans · {show.merchandise} merchandise items</span>
   <small>{show.tracks.map(track=>track.title).join(' / ')}</small>
  </li>)}</ul>:<p>Your completed shows will appear here.</p>}
 </section>
}

export function ConcertVenue({venueId,game,equipped,onFinish,onExit,experience,onExperience,volume,onVolume,effects,initialPhase='city'}:{venueId:VenueId;game:Career;equipped:Outfit;initialPhase?:'city'|'lobby';onFinish:(week:number,plan:ConcertPlan)=>void;onExit:()=>void;experience:ConcertExperience;onExperience:(value:ConcertExperience)=>void;volume:number;onVolume:(value:number)=>void;effects:number}){
 const venue=venues[venueId]
 const [effect,setEffect]=useState<ConcertPlan['effect']>('standard')
 const [milestone,setMilestone]=useState<VenueId>()
 const [previewStage,setPreviewStage]=useState(false)
 const [phase,setPhase]=useState<Phase>(initialPhase)
 const [location,setLocation]=useState(0)
 const [manager,setManager]=useState(false)
 const [songs,setSongs]=useState<Song[]>(concertTracks)
 const [setlist,setSetlist]=useState<string[]>([(concertTracks.find(track=>track.id===openingId)??concertTracks[0])?.id].filter(Boolean))
 const [selected,setSelected]=useState('')
 const [outfit,setOutfit]=useState(equipped)
 const [lighting,setLighting]=useState<string>(venueId==='underpass'?'#ffb86f':venue.color)
 const [song,setSong]=useState(0)
 const [rhythmPass,setRhythmPass]=useState(0)
 const [crowd,setCrowd]=useState(0)
 const [rhythm,setRhythm]=useState<RhythmDifficulty|'watch'>('watch')
 const [offset,setOffset]=useState(()=>Number(localStorage.getItem('empire-rhythm-offset')??0)||0)
 const [targetSize,setTargetSize]=useState(1)
 const [reduceRhythm,setReduceRhythm]=useState(false)
 const [hitVolume,setHitVolume]=useState(.4)
 const [rhythmResults,setRhythmResults]=useState<Record<number,RhythmStats>>({})
 const latestRhythm=useRef<RhythmStats|null>(null)
 const between=useRef(false)
 const [error,setError]=useState('')
 const [ready,setReady]=useState(false)
 const [paused,setPaused]=useState(false)
 const [speed,setSpeed]=useState(1)
 const elapsed=useRef(0)
 const montage=useRef(0)
 const controls=useRef<HTMLDivElement>(null)
 const player=useRef<HTMLAudioElement>(null)
 const audioGraph=useRef<{context:AudioContext;analyser:AnalyserNode;bins:Uint8Array<ArrayBuffer>}|null>(null)
 const performance=useRef<{week:number;plan:ConcertPlan;queue:Song[];settled:boolean}|null>(null)
 const inShow=showPhases.includes(phase)
 const finish=useRef(onFinish)
 finish.current=onFinish
 const activeSong=performance.current?.queue[song]
 const receipt=concertHistory(game).find(show=>show.week===performance.current?.week)
 const moveTo=(next:Phase)=>{elapsed.current=0;setPhase(next)}
 const archiveRhythm=(saveBest:boolean)=>{
  const stats=latestRhythm.current
  if(!stats||!activeSong||rhythm==='watch')return
  setRhythmResults(results=>({...results,[song]:stats}))
  if(saveBest)saveRhythmHighScore(activeSong.id,rhythm,stats)
  latestRhythm.current=null
 }
 const settle=()=>{
  const show=performance.current
  if(!show||show.settled)return
  show.settled=true
  archiveRhythm(false)
  player.current?.pause()
  setError('')
  const next=venueIds.find(id=>remainingEarnings(game,id)>0&&remainingEarnings(game,id)<=venue.netPay)
  setMilestone(next)
  finish.current(show.week,show.plan)
  moveTo('receipt')
 }
 const advance=(skip=false)=>{
  if(performance.current?.settled)return
  if(experience==='highlights'&&!skip&&song+1===(performance.current?.queue.length??0)){
   const media=player.current
   if(media){media.currentTime=0;setRhythmPass(value=>value+1);void media.play().catch(()=>setError('Tap Play track to resume the music.'))}
   return
  }
  archiveRhythm(!skip&&experience==='full')
  if(song+1<(performance.current?.queue.length??0)&&!skip){
   between.current=true
   moveTo('applause')
   return
  }
  if(song+1<(performance.current?.queue.length??0)){
   if(player.current)player.current.currentTime=0
   setSong(song+1);setError('')
  }
  else{
   player.current?.pause()
   moveTo('applause')
  }
 }

 useEffect(()=>{
  if(!milestone||experience==='instant')return
  const timeout=window.setTimeout(()=>setPreviewStage(true),1800)
  return ()=>window.clearTimeout(timeout)
 },[milestone,experience])

 useEffect(()=>{
  let active=true
  const urls:string[]=[]
  void loadImports().then(imports=>{
   if(!active)return
   setSongs([...concertTracks,...imports.map(track=>{
    const src=URL.createObjectURL(track.file);urls.push(src)
    return {id:track.id,title:track.title,artist:track.artist,src}
   })])
  }).catch(()=>{if(active)setError('Personal tracks could not be read. The built-in soundtrack is available.')})
  return ()=>{active=false;urls.forEach(url=>URL.revokeObjectURL(url))}
 },[])
 useEffect(()=>{
  if(phase!=='city')return
  const walk=(event:KeyboardEvent)=>{
   if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();setLocation(event.key==='ArrowRight'?1:0)}
  }
  window.addEventListener('keydown',walk)
  return ()=>window.removeEventListener('keydown',walk)
 },[phase])
 useEffect(()=>{
  if(!inShow)return
  window.dispatchEvent(new CustomEvent('empire-concert-audio',{detail:true}))
  setInternalMusicPlaying(true)
  return ()=>{
   setInternalMusicPlaying(false)
   window.dispatchEvent(new CustomEvent('empire-concert-audio',{detail:false}))
  }
 },[inShow])
 useEffect(()=>()=>{void audioGraph.current?.context.close()},[])
 useEffect(()=>{
  if(inShow)controls.current?.scrollIntoView({block:'nearest'})
 },[inShow])
 useEffect(()=>{
  if(!inShow||paused)return
  let frame=0, previous=window.performance.now()
  function tick(now:number){
   const seconds=(now-previous)*speed/1000
   previous=now
   elapsed.current+=seconds
   montage.current+=seconds
   if(phase==='backstage'&&elapsed.current>=1.85)moveTo('walk')
   else if(phase==='walk'&&elapsed.current>=(venueId==='underpass'?4:3))moveTo('show')
   else if(phase==='show'&&experience==='highlights'&&montage.current>=highlightsSeconds-1.5){
    player.current?.pause()
    moveTo('applause')
   }else if(phase==='applause'&&elapsed.current>=1.5){
    if(between.current){between.current=false;if(player.current)player.current.currentTime=0;setSong(value=>value+1);moveTo('show')}
    else settle()
   }
   else frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return ()=>cancelAnimationFrame(frame)
 },[phase,inShow,paused,speed,experience])
 useEffect(()=>{
  if(phase==='applause'&&!paused&&effects>0)return crowdApplause()
 },[phase,paused,effects])
 useEffect(()=>{
  const media=player.current
  if(!media)return
  if(phase!=='show'||paused||!activeSong){media.pause();return}
  if(media.getAttribute('src')!==activeSong.src)media.src=activeSong.src
  void media.play().catch(error=>{if(error.name!=='AbortError')setError('Tap Play track to start the music.')})
  return ()=>media.pause()
 },[phase,paused,activeSong,song])
 useEffect(()=>{
  const media=player.current
  if(media){media.volume=volume;media.defaultPlaybackRate=speed;media.playbackRate=speed}
 },[speed,volume,activeSong,phase])

 const measure=()=>{
  const graph=audioGraph.current
  const media=player.current
  if(!graph||!media||media.paused)return 0
  graph.analyser.getByteFrequencyData(graph.bins)
  return graph.bins.slice(1,12).reduce((sum,value)=>sum+value,0)/(11*255)
 }

 function begin(instant=false){
  if(!canPerform(game,venueId)||!setlist.length)return
  const queue=setlist.flatMap(id=>songs.filter(item=>item.id===id))
  if(queue.length!==setlist.length)return
  const media=player.current
  if(!instant&&experience!=='instant'&&media&&!audioGraph.current){
   try{
    const context=new AudioContext()
    const analyser=context.createAnalyser()
    analyser.fftSize=256
    context.createMediaElementSource(media).connect(analyser).connect(context.destination)
    audioGraph.current={context,analyser,bins:new Uint8Array(analyser.frequencyBinCount)}
    void context.resume().catch(()=>{})
   }catch{/* Normal media playback remains available when analysis is unsupported. */}
  }
  performance.current={week:game.week,plan:{tracks:queue.map(({id,title})=>({id,title:title.slice(0,200)})),outfit,lights:lighting,venue:venueId,effect},queue,settled:false}
  between.current=false;latestRhythm.current=null;setRhythmResults({});setSong(0);setCrowd(0);setError('');setPaused(false);setSpeed(1);montage.current=0
  if(instant||experience==='instant')settle()
  else moveTo('backstage')
 }

 return <div className="concert">
  <div className="concert-heading"><div><small>LIVE MUSIC · WEEK {game.week}</small><h3>{phase==='city'?'Entertainment district':venue.name}</h3></div><span>{phase==='city'?'Night street':`${venue.capacity} capacity`}</span></div>
  {inShow&&<div ref={controls} className="concert-actions concert-controls" role="group" aria-label="Concert playback">
   <button className="gold" onClick={settle}>Skip Concert</button>
   <button disabled={phase!=='show'} onClick={()=>advance(true)}>Skip Song</button>
   <button aria-pressed={speed>1} onClick={()=>setSpeed(value=>value===1?2:1)}>{speed>1?'Fast Forward · 2×':'Fast Forward'}</button>
   <button onClick={()=>setPaused(value=>!value)}>{paused?'Resume':'Pause'}</button>
   <label>Concert volume <input type="range" min="0" max="1" step=".01" value={volume} onChange={event=>onVolume(+event.target.value)}/></label>
  </div>}
  {phase!=='receipt'&&<div className="concert-stage"><VenueArt venueId={venueId} effect={effect} phase={phase} location={location} lighting={lighting} outfit={outfit} energy={()=>Math.min(1,measure()+(latestRhythm.current?.combo??0)*.012)} cheers={crowd} beatClock={()=>player.current?.currentTime??0} phaseTime={inShow?()=>elapsed.current:undefined}/>
   {phase==='show'&&rhythm!=='watch'&&activeSong&&<ConcertRhythm key={song+':'+rhythmPass} song={activeSong} media={player} difficulty={rhythm}
    offset={offset} size={targetSize} reduced={reduceRhythm} hitVolume={hitVolume}
    onStats={stats=>{latestRhythm.current=stats;if(stats.combo>0&&stats.combo%5===0)setCrowd(value=>value+1)}}/>}
  </div>}
  <audio ref={player} preload="none" onError={()=>setError('This track could not play. Try again or skip to the next track.')} onEnded={()=>{if(phase==='show'&&!paused)advance()}}/>
  {phase==='city'&&<div className="concert-actions">
   {streets.map((label,i)=><button key={label} aria-pressed={location===i} onClick={()=>setLocation(i)}>Walk to {label}</button>)}
   <button className="gold" onClick={()=>location?setPhase('lobby'):onExit()}>{location?'Enter The Underpass':'Return to studio'}</button>
  </div>}
  {phase==='lobby'&&<>
   {!manager?<button className="gold" onClick={()=>setManager(true)}>Speak to {venue.manager}</button>:<>
    <p><strong>{venue.manager}</strong> · {canPerform(game,venueId)?`The room is yours tonight. Settle your setlist backstage. Net payout is ${money(venue.netPay)}.`:'You have already played this week. Come back next week for another set.'}</p>
    {canPerform(game,venueId)&&!ready&&<button className="gold" onClick={()=>setReady(true)}>Schedule this week’s show</button>}
   </>}
   {ready&&<div className="concert-plan">
    <div><h4>Setlist</h4><ol>{setlist.map((id,i)=>{
     const track=songs.find(item=>item.id===id)
     return <li key={id+i}>{track?.title??id}<button aria-label={`Remove ${track?.title??id}`} onClick={()=>setSetlist(list=>list.filter((_,index)=>index!==i))}>Remove</button></li>
    })}</ol>
    <label className="field">Choose a track<select value={selected} onChange={event=>setSelected(event.target.value)}><option value="">Pick a song</option>{songs.map(track=><option key={track.id} value={track.id}>{track.title} · {track.id.startsWith('local-')?'Personal library':track.artist}</option>)}</select></label>
    <button disabled={!selected||setlist.length>=5} onClick={()=>setSetlist(list=>[...list,selected])}>Add to setlist</button>
    <small>Import personal MP3s in the vinyl widget before entering the venue.</small></div>
    <div><h4>Stage setup</h4>
     <label className="field">Concert experience<select value={experience} onChange={event=>onExperience(event.target.value as ConcertExperience)}>
      {Object.entries(concertExperiences).map(([id,label])=><option key={id} value={id}>{label}</option>)}
     </select></label>
     <label className="field">Stage effects<select value={effect} onChange={event=>setEffect(event.target.value as ConcertPlan['effect'])}>
      <option value="standard">Venue production</option><option value="phones">Audience phone lights</option><option value="fog">Atmospheric fog</option>
     </select></label>
     <label className="field">Lighting color<input type="color" value={lighting} onChange={event=>setLighting(event.target.value)}/></label>
     <label className="field">Performance outfit<select value={outfit} onChange={event=>setOutfit(event.target.value as Outfit)}>{outfitIds.map(id=><option value={id} key={id}>{outfits[id].era}</option>)}</select></label>
     <p>{outfits[outfit].description}</p>
     <label className="field">Rhythm difficulty<select value={rhythm} onChange={event=>setRhythm(event.target.value as RhythmDifficulty|'watch')}>
      <option value="watch">Watch Only</option>{Object.entries(difficulties).map(([id,item])=><option value={id} key={id}>{item.label}</option>)}
     </select></label>
     {rhythm!=='watch'&&<>
      <label className="field">Audio latency offset ({offset} ms)<input type="range" min="-300" max="300" step="5" value={offset} onChange={event=>{
       const value=+event.target.value;setOffset(value);try{localStorage.setItem('empire-rhythm-offset',String(value))}catch{}
      }}/></label>
      <label className="field">Target size<input type="range" min=".8" max="1.4" step=".1" value={targetSize} onChange={event=>setTargetSize(+event.target.value)}/></label>
      <label className="field">Hit sound volume<input type="range" min="0" max="1" step=".1" value={hitVolume} onChange={event=>setHitVolume(+event.target.value)}/></label>
      <label><input type="checkbox" checked={reduceRhythm} onChange={event=>setReduceRhythm(event.target.checked)}/> Reduce rhythm effects</label>
     </>}
    </div>
    <button className="gold" disabled={!setlist.length||!canPerform(game,venueId)} onClick={()=>begin()}>{experience==='instant'?'Complete concert':experience==='highlights'?'Play highlights':'Go backstage'}</button>
    {experience!=='instant'&&<button disabled={!setlist.length||!canPerform(game,venueId)} onClick={()=>begin(true)}>Skip Concert and Collect Earnings</button>}
   </div>}
   <button onClick={()=>setPhase('city')}>Back to the street</button>
  </>}
  {phase==='backstage'&&<p role="status">Backstage · The crowd is taking its places.</p>}
  {phase==='walk'&&<p role="status">{venueId==='underpass'?'John Legend takes his seat at the piano. Ye heads to the mic.':'Lights down. Walk to the mic.'}</p>}
  {phase==='show'&&<>
   <p>Now performing <strong>{activeSong?.title}</strong> · Track {song+1} of {performance.current?.queue.length}</p>
   <div className="concert-actions">
    <button onClick={()=>setCrowd(value=>value+1)}>Hype the crowd</button>
    {error&&!paused&&<><button onClick={()=>{void player.current?.play().then(()=>setError('')).catch(()=>setError('This track could not play. Try the next track.'))}}>Play track</button></>}
   </div>

  </>}
  {error&&<p className="warning" role="status">{error}</p>}
  {phase==='applause'&&<p role="status">Encore! The room is cheering while {venue.manager} closes the till.</p>}
  {phase==='receipt'&&<>
   {receipt&&milestone&&<section className="card concert-milestone" aria-label="New venue unlocked">
    <p><strong>Message from {venues[milestone].manager}</strong> · We have a bigger stage waiting for you.</p>
    <h4>{venues[milestone].name} unlocked</h4>
    <p>{venues[milestone].capacity.toLocaleString()} capacity · {money(venues[milestone].netPay)} net per show</p>
    {experience!=='instant'&&<VenueArt venueId={milestone} phase={previewStage?'show':'city'} location={1} lighting={venues[milestone].color} outfit={outfit} energy={()=>.5} cheers={0} beatClock={()=>0}/>}
    <button onClick={()=>setMilestone(undefined)}>Close preview</button>
   </section>}
   <article className="card concert-receipt"><h4>{receipt?`${money(receipt.netPay)} net deposited`:'No payout recorded'}</h4>
    {receipt&&<p>+{receipt.fans} fans · {receipt.merchandise} merchandise items · Artist reputation {receipt.reputation}/100</p>}
    <p>The concert adds cash for the business. Sneaker sales and concert income have separate records.</p>
   </article>
   {Object.entries(rhythmResults).map(([track,stats])=><div key={track}><strong>{performance.current?.queue[Number(track)]?.title}</strong><RhythmResults stats={stats}/></div>)}
   <KeywordFeedback business={game.name} keywords={[
    explainKeyword('Revenue','The venue settlement adds a separate source of income alongside product sales. The amount shown is the net deposit.'),
    explainKeyword('Awareness','People who discover the artist at the show become familiar with the name. Awareness comes before interest or purchases.'),
   ]}/>
   <button className="gold" onClick={onExit}>Return to studio</button>
  </>}
 </div>
}
