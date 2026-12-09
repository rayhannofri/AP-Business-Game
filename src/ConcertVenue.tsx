import { useEffect, useRef, useState } from 'react'
import { crowdApplause, setInternalMusicPlaying, tone } from './audio'
import { canPerform, concertHistory, musicCareer, venue, type ConcertPlan } from './concert'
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

function VenueArt({phase,location,lighting,outfit,energy,cheers,beatClock}:{phase:Phase;location:number;lighting:string;outfit:Outfit;energy:()=>number;cheers:number;beatClock:()=>number}){
 const canvas=useRef<HTMLCanvasElement>(null)
 const meter=useRef(energy)
 meter.current=energy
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
   const t=reduced?0:(now-origin)/1000
   const beat=phase==='show'?meter.current():0
   box(0,0,480,244,'#171123')
   if(phase==='city'){
    box(0,0,480,121,'#24182f')
    box(0,120,480,124,'#332837')
    box(0,188,480,42,'#211e30')
    for(let i=0;i<9;i++){box(i*63,208,30,2,'#635468');box(i*63,175,53,2,'#564453')}
    for(const [x,sign,color] of [[42,'YEEZY STUDIO','#d8ad7b'],[304,'THE UNDERPASS','#ed8dc5']] as const){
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
    box(30,36,182,112,'#47364d');box(40,45,160,94,'#2a2034')
    box(54,58,65,49,'#986e85');box(59,63,55,39,'#573c60')
    for(let i=0;i<5;i++){box(55+i*14,53,4,5,'#ffce9c');box(55+i*14,109,4,5,'#ffce9c')}
    box(36,123,99,12,'#80505f');box(167,82,24,60,'#8f5974');box(169,84,20,3,'#daad87')
    box(323,102,109,34,'#603950');box(321,100,114,5,'#a86c85')
    for(let i=0;i<5;i++){box(331+i*19,87,12,13,['#af6984','#7876ab','#c0895a'][i%3]);box(333+i*19,90,8,2,'#efb390')}
    ctx!.font='bold 10px monospace';ctx!.fillStyle='#eea9c2';ctx!.fillText('MERCH',354,123)
    ctx!.fillText('BACKSTAGE',49,31)
    figure(phase==='lobby'?244:106,150,phase==='backstage'?t:0)
    if(phase==='lobby'){box(379,65,13,13,'#b77d53');box(376,61,17,5,'#4f282d');box(374,79,22,21,'#704989');ctx!.fillText('MIKA · VENUE MANAGER',312,148)}
    return
   }
   const stageX=phase==='walk'?Math.floor(Math.min(1,t/2.7)*24)-24:0
   ctx!.save();ctx!.translate(stageX,0)
   box(64,27,352,104,'#25172e');box(67,119,348,27,'#5b374e');box(71,120,343,4,lighting)
   for(const x of [76,383]){
    box(x,78,26,40,'#1b1623');box(x+4,83,18,14,'#403044');box(x+4,100,18,13,'#453446')
    box(x+8,87,10,6,'#231b2e');box(x+8,104,10,6,'#231b2e')
   }
   for(let i=0;i<6;i++){
    const x=93+i*59
    box(x,20,18,7,'#6c5270')
    if(phase==='show'&&ctx){
     ctx.save();ctx.globalAlpha=.09+beat*.29
     ctx.fillStyle=i%2?lighting:'#e898da'
     ctx.beginPath();ctx.moveTo(x,25);ctx.lineTo(x-55+Math.sin(t*1.6+i)*48,140);ctx.lineTo(x+60,140);ctx.closePath();ctx.fill();ctx.restore()
     box(x+4,26,10,4,lighting)
    }
   }
   box(252,91,2,26,'#b8a4b5');box(246,89,10,3,'#524764');box(248,116,10,2,'#a194aa')
   figure(phase==='walk'?74+Math.min(1,t/2.7)*159:233,102,phase==='walk'||phase==='show'?t:0)
   ctx!.restore()
   const skins=['#bd845f','#81523f','#d09a77','#a2614e']
   const shirts=['#795589','#ae506e','#61728e','#996a58','#3f6970']
   for(let row=0;row<10;row++)for(let col=0;col<20;col++){
    const i=row*20+col,x=10+col*24+(row%2)*7+(i*19)%5
    const dance=phase==='show'||phase==='applause'
    const jump=dance?Math.round((Math.sin(t*7+i*1.7)+1)*(1+beat*3)):0
    const y=139+row*10-jump
    box(x,y+5,13,7,shirts[(i*13)%5]);box(x+3,y,7,7,skins[(i*11)%4]);box(x+2,y,9,2,'#261c2a')
    if(dance&&(i+Math.floor(t*3)+cheers)%7<2){box(x-1,y-3,2,10,skins[i%4]);box(x+13,y-2,2,9,skins[i%4])}
   }
   if(phase==='show'){
    const pulse=Math.max(0,1-(clock.current()%0.5)*6)
    box(9,222,46,12,'#251930');box(13,226,38,4,'#6c4a6e');box(13,226,Math.round(38*pulse),4,'#f7b0cc')
   }
   if(phase==='walk')box(0,0,480,126,'#0a0913b8')
  }
  frame=requestAnimationFrame(draw)
  return ()=>cancelAnimationFrame(frame)
 },[phase,location,lighting,outfit,cheers])
 return <canvas className="concert-art" ref={canvas} width={480} height={244} role="img" aria-label={phase==='city'?'Animated street between the studio and The Underpass':phase==='lobby'||phase==='backstage'?'Venue dressing room and merchandise counter':'Stage, microphone, lighting, and a 200-person animated audience'}/>
}

export function ConcertHistory({game}:{game:Career}){
 const stats=musicCareer(game)
 const history=concertHistory(game)
 return <section aria-label="Music career">
  <div className="concert-stats">
   <span>Shows<strong>{stats.shows}</strong></span><span>Net earnings<strong>{money(stats.earnings)}</strong></span>
   <span>Fans gained<strong>{stats.fans}</strong></span><span>Artist reputation<strong>{stats.reputation}/100</strong></span>
   <span>Merchandise sold<strong>{stats.merchandise} items</strong></span>
  </div>
  {history.length?<ul className="concert-history">{[...history].reverse().map(show=><li key={show.week}>
   <strong>Week {show.week} · {venue.name}</strong><span>{money(show.netPay)} net · {show.fans} fans · {show.merchandise} merchandise items</span>
   <small>{show.tracks.map(track=>track.title).join(' / ')}</small>
  </li>)}</ul>:<p>Your completed shows will appear here.</p>}
 </section>
}

export function ConcertVenue({game,equipped,onFinish,onExit,initialPhase='city'}:{game:Career;equipped:Outfit;initialPhase?:'city'|'lobby';onFinish:(week:number,plan:ConcertPlan,engagement:number)=>void;onExit:()=>void}){
 const [phase,setPhase]=useState<Phase>(initialPhase)
 const [location,setLocation]=useState(0)
 const [manager,setManager]=useState(false)
 const [songs,setSongs]=useState<Song[]>(concertTracks)
 const [setlist,setSetlist]=useState<string[]>([(concertTracks.find(track=>track.id===openingId)??concertTracks[0])?.id].filter(Boolean))
 const [selected,setSelected]=useState('')
 const [outfit,setOutfit]=useState(equipped)
 const [lighting,setLighting]=useState('#eb71b2')
 const [song,setSong]=useState(0)
 const [crowd,setCrowd]=useState(0)
 const [rhythm,setRhythm]=useState(false)
 const [reaction,setReaction]=useState('')
 const [error,setError]=useState('')
 const [ready,setReady]=useState(false)
 const [lastTap,setLastTap]=useState(-1000)
 const player=useRef<HTMLAudioElement>(null)
 const audioGraph=useRef<{context:AudioContext;analyser:AnalyserNode;bins:Uint8Array<ArrayBuffer>}|null>(null)
 const performance=useRef<{week:number;plan:ConcertPlan;queue:Song[];engagement:number;performed:boolean}|null>(null)
 const inShow=showPhases.includes(phase)
 const finish=useRef(onFinish)
 finish.current=onFinish
 const activeSong=performance.current?.queue[song]
 const receipt=concertHistory(game).find(show=>show.week===performance.current?.week)
 const advance=()=>{
  if(song+1<(performance.current?.queue.length??0)){setSong(song+1);setError('')}
  else setPhase('applause')
 }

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
  if(phase==='backstage'||phase==='walk'){
   const timer=setTimeout(()=>setPhase(phase==='backstage'?'walk':'show'),phase==='backstage'?1850:3000)
   return ()=>clearTimeout(timer)
  }
  if(phase==='applause'){
   crowdApplause()
   const timer=setTimeout(()=>{
    const show=performance.current
    if(show?.performed)finish.current(show.week,show.plan,show.engagement)
    setPhase('receipt')
   },1500)
   return ()=>clearTimeout(timer)
  }
 },[phase])
 useEffect(()=>{
  const media=player.current
  if(phase!=='show'||!media||!activeSong)return
  media.src=activeSong.src
  media.volume=.65
  void media.play().catch(()=>setError('Tap Play track to start the music.'))
 },[phase,activeSong])

 const measure=()=>{
  const graph=audioGraph.current
  const media=player.current
  if(!graph||!media||media.paused)return 0
  graph.analyser.getByteFrequencyData(graph.bins)
  return graph.bins.slice(1,12).reduce((sum,value)=>sum+value,0)/(11*255)
 }

 function begin(){
  if(!canPerform(game)||!setlist.length)return
  const queue=setlist.flatMap(id=>songs.filter(item=>item.id===id))
  if(queue.length!==setlist.length)return
  const media=player.current
  if(media&&!audioGraph.current){
   try{
    const context=new AudioContext()
    const analyser=context.createAnalyser()
    analyser.fftSize=256
    context.createMediaElementSource(media).connect(analyser).connect(context.destination)
    audioGraph.current={context,analyser,bins:new Uint8Array(analyser.frequencyBinCount)}
    void context.resume().catch(()=>{})
   }catch{/* Normal media playback remains available when analysis is unsupported. */}
  }
  performance.current={week:game.week,plan:{tracks:queue.map(({id,title})=>({id,title:title.slice(0,200)})),outfit,lights:lighting},queue,engagement:0,performed:false}
  setLastTap(-1000);setSong(0);setCrowd(0);setReaction('');setError('');setPhase('backstage')
 }

 function reactToCrowd(tap:boolean){
  const show=performance.current
  const current=player.current
  if(!show||!current||current.paused)return
  const now=current.currentTime+song*10000
  if(now-lastTap<.36)return
  setLastTap(now)
  const beat=Math.abs(current.currentTime/.5-Math.round(current.currentTime/.5))<.26
  if(tap&&!beat){setReaction('A little off. Tap near the next pulse.');return}
  show.engagement=Math.min(20,show.engagement+(tap?2:1))
  setCrowd(show.engagement)
  setReaction(tap?'On the beat!':'The front row cheers back.')
  tone(tap?660:300,.035,.13)
 }

 return <div className="concert">
  <div className="concert-heading"><div><small>LIVE MUSIC · WEEK {game.week}</small><h3>{phase==='city'?'Entertainment district':venue.name}</h3></div><span>{phase==='city'?'Night street':`${venue.capacity} capacity`}</span></div>
  <VenueArt phase={phase} location={location} lighting={lighting} outfit={outfit} energy={measure} cheers={crowd} beatClock={()=>player.current?.currentTime??0}/>
  <audio ref={player} preload="none" onError={()=>setError('This track could not play. Try again or skip to the next track.')} onEnded={()=>{if(performance.current)performance.current.performed=true;advance()}}/>
  {phase==='city'&&<div className="concert-actions">
   {streets.map((label,i)=><button key={label} aria-pressed={location===i} onClick={()=>setLocation(i)}>Walk to {label}</button>)}
   <button className="gold" onClick={()=>location?setPhase('lobby'):onExit()}>{location?'Enter The Underpass':'Return to studio'}</button>
  </div>}
  {phase==='lobby'&&<>
   {!manager?<button className="gold" onClick={()=>setManager(true)}>Speak to Mika</button>:<>
    <p><strong>Mika</strong> · {canPerform(game)?'The room is yours tonight. Settle your setlist backstage. Net payout is $10,000 when the show ends.':'You have already played this week. Come back next week for another set.'}</p>
    {canPerform(game)&&!ready&&<button className="gold" onClick={()=>setReady(true)}>Schedule this week’s show</button>}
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
     <label className="field">Lighting color<input type="color" value={lighting} onChange={event=>setLighting(event.target.value)}/></label>
     <label className="field">Performance outfit<select value={outfit} onChange={event=>setOutfit(event.target.value as Outfit)}>{outfitIds.map(id=><option value={id} key={id}>{outfits[id].era}</option>)}</select></label>
     <p>{outfits[outfit].description}</p>
     <label><input type="checkbox" checked={rhythm} onChange={event=>setRhythm(event.target.checked)}/> Enable rhythm challenge</label>
    </div>
    <button className="gold" disabled={!setlist.length||!canPerform(game)} onClick={begin}>Go backstage</button>
   </div>}
   <button onClick={()=>setPhase('city')}>Back to the street</button>
  </>}
  {phase==='backstage'&&<p role="status">Backstage · The crowd is taking its places.</p>}
  {phase==='walk'&&<p role="status">Lights down. Walk to the mic.</p>}
  {phase==='show'&&<>
   <p>Now performing <strong>{activeSong?.title}</strong> · Track {song+1} of {performance.current?.queue.length}</p>
   <div className="concert-actions">
    <button onClick={()=>reactToCrowd(false)}>Hype the crowd</button>
    {rhythm&&<><button onClick={()=>reactToCrowd(true)}>Tap the beat</button></>}
    {error&&<><button onClick={()=>{void player.current?.play().then(()=>setError('')).catch(()=>setError('This track could not play. Try the next track.'))}}>Play track</button><button onClick={advance}>Skip track</button></>}
   </div>
   <p role="status">{reaction||'Crowd engagement earns extra fans and merchandise sales.'}</p>
  </>}
  {error&&<p className="warning" role="status">{error}</p>}
  {phase==='applause'&&<p role="status">Encore! The room is cheering while Mika closes the till.</p>}
  {phase==='receipt'&&<>
   <article className="card concert-receipt"><h4>{receipt?`${money(receipt.netPay)} net deposited`:'No payout recorded'}</h4>
    {receipt&&<p>+{receipt.fans} fans · {receipt.merchandise} merchandise items · Artist reputation {receipt.reputation}/100</p>}
    <p>The concert adds cash for the business. Sneaker sales and concert income have separate records.</p>
   </article>
   <KeywordFeedback business={game.name} keywords={[
    explainKeyword('Revenue','The venue settlement adds a separate source of income alongside product sales. The $10,000 shown is the net amount deposited.'),
    explainKeyword('Awareness','People who discover the artist at the show become familiar with the name. Awareness comes before interest or purchases.'),
   ]}/>
   <button className="gold" onClick={onExit}>Return to studio</button>
  </>}
 </div>
}
