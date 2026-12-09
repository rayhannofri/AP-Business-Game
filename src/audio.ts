export type SoundSettings = {music:number; effects:number; ambience:number}
let context:AudioContext|undefined
let soundtrackBus:GainNode|undefined
let internalMusicPlaying=false
export function setInternalMusicPlaying(playing:boolean){
 internalMusicPlaying=playing
 if(soundtrackBus&&context)soundtrackBus.gain.setValueAtTime(playing?0:1,context.currentTime)
}
const notes=[130.81,164.81,196,261.63,220,196,164.81,146.83]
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
export function soundtrack(s:SoundSettings,playing:boolean){
 let i=0
 const timer=window.setInterval(()=>{
  if(context?.state!=='running')return
  const n=notes[i++%notes.length]*(playing?1:.75)
  tone(n,s.music*.033,.77,'triangle',true)
  if(i%4===1)tone(n/2,s.ambience*.019,2.2,'sine',true)
 },560)
 return ()=>clearInterval(timer)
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
