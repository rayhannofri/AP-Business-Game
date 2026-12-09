export type SoundSettings = {music:number; effects:number; ambience:number}
let context:AudioContext|undefined
let soundtrackBus:GainNode|undefined
let internalMusicPlaying=false
let syncIdle: (()=>void)|undefined
let idleVolume=0
let idlePosition=0
let idleUnlocked=false
let localIdleUrl:string|undefined
let idlePlayer:HTMLAudioElement|undefined
export function setInternalMusicPlaying(playing:boolean){
 internalMusicPlaying=playing
 syncIdle?.()
 if(soundtrackBus&&context)soundtrackBus.gain.setValueAtTime(playing?0:1,context.currentTime)
}
export function tone(freq:number,volume:number,seconds=.16,type:OscillatorType='triangle',backgroundMusic=false){
 if(volume<=0)return
 try{
  context??=new AudioContext()
  if(context.state==='suspended')void context.resume().catch(()=>{})
  const osc=context.createOscillator(),amp=context.createGain(),now=context.currentTime
  osc.type=type;osc.frequency.value=freq
  amp.gain.setValueAtTime(.0001,now)
  amp.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),now+.024)
  amp.gain.exponentialRampToValueAtTime(.0001,now+seconds)
  const destination=backgroundMusic?musicDestination(context):context.destination
  osc.connect(amp).connect(destination);osc.start(now);osc.stop(now+seconds+.015)
 }catch{/* Audio support varies by browser. */}
}
function musicDestination(audioContext:AudioContext){
 if(!soundtrackBus){
  soundtrackBus=audioContext.createGain()
  soundtrackBus.gain.value=internalMusicPlaying?0:1
  soundtrackBus.connect(audioContext.destination)
 }
 return soundtrackBus
}
export function setIdleMusicVolume(volume:number){
 idleVolume=Number.isFinite(volume)?Math.max(0,Math.min(1,volume)):0
 syncIdle?.()
}

function idleStorage(){
 return new Promise<IDBDatabase>((resolve,reject)=>{
  const request=indexedDB.open('empire-idle-music',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('audio')
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
 })
}

function useIdleFile(file:Blob){
 if(localIdleUrl)URL.revokeObjectURL(localIdleUrl)
 localIdleUrl=URL.createObjectURL(file)
 idlePosition=0
 if(idlePlayer)idlePlayer.src=localIdleUrl
 syncIdle?.()
}

export async function saveIdleMusic(file:File){
 const db=await idleStorage()
 try{
  await new Promise<void>((resolve,reject)=>{
   const tx=db.transaction('audio','readwrite')
   tx.objectStore('audio').put(file,'idle')
   tx.oncomplete=()=>resolve()
   tx.onabort=()=>reject(tx.error)
  })
  idleUnlocked=true
  useIdleFile(file)
 }finally{db.close()}
}

export function soundtrack(){
 const track=new Audio(localIdleUrl)
 idlePlayer=track
 if(!localIdleUrl)void idleStorage().then(db=>{
  const request=db.transaction('audio').objectStore('audio').get('idle')
  request.onsuccess=()=>{
   if(idlePlayer===track&&!localIdleUrl&&request.result instanceof Blob)useIdleFile(request.result)
   db.close()
  }
  request.onerror=()=>db.close()
 }).catch(()=>{})
 track.loop=true
 track.preload='none'
 track.dataset.soundtrack='idle'
 const sync=()=>{
  track.volume=idleVolume
  if(internalMusicPlaying||idleVolume===0||!idleUnlocked||!localIdleUrl){track.pause();return}
  if(track.paused)void track.play().catch(()=>{/* Retry on the next user interaction. */})
 }
 const unlock=()=>{idleUnlocked=true;sync()}
 const restore=()=>{
  if(Number.isFinite(track.duration)&&idlePosition<track.duration)track.currentTime=idlePosition
 }
 track.addEventListener('loadedmetadata',restore,{once:true})
 window.addEventListener('click',unlock)
 window.addEventListener('keydown',unlock)
 syncIdle=sync
 sync()
 return ()=>{
  idlePosition=track.currentTime||idlePosition
  idlePlayer=undefined
  syncIdle=undefined
  window.removeEventListener('click',unlock)
  window.removeEventListener('keydown',unlock)
  track.pause()
  track.removeAttribute('src')
  track.load()
 }
}

export function crowdApplause(){
 try{
  context??=new AudioContext()
  if(context.state==='suspended')void context.resume().catch(()=>{})
  const buffer=context.createBuffer(1,Math.floor(context.sampleRate*1.35),context.sampleRate)
  const samples=buffer.getChannelData(0)
  let prior=0
  for(let i=0;i<samples.length;i++){
   const position=i/samples.length
   const time=i/context.sampleRate
   const clap=Math.max(0,Math.sin(time*48)+Math.sin(time*71)*.75)*.24
   const noise=Math.random()*2-1
   samples[i]=(noise-prior*.5)*clap*(1-position)**1.4
   prior=noise
  }
  const source=context.createBufferSource(),volume=context.createGain()
  source.buffer=buffer
  volume.gain.value=.22
  source.connect(volume).connect(context.destination)
  source.start()
  return ()=>{try{source.stop()}catch{/* The sound has already ended. */}}
 }catch{/* The stage remains playable in browsers without Web Audio. */}
}
