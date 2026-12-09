import type { VenueId } from './concert'

export const crowdActions = {
 hype: {label:'Hype the Crowd', key:'Space', code:'Space', boost:20, duration:2.6, response:'The crowd cheers.'},
 hands: {label:'Hands Up', key:'H', code:'KeyH', boost:15, duration:2.8, response:'Hands go up across the venue.'},
 phones: {label:'Flashlights', key:'F', code:'KeyF', boost:12, duration:5, response:'Phone lights fill the venue.'},
 thanks: {label:'Thank the Crowd', key:'T', code:'KeyT', boost:16, duration:2.8, response:'The audience applauds.'},
} as const
export type CrowdAction = keyof typeof crowdActions
export type CrowdVisual = {action?:CrowdAction; strength:number; peak:boolean; hands?:boolean; phones?:boolean}
export type CrowdCue = CrowdAction|'peak'
export const crowdCooldown = 1.8
export const peakDuration = 4

// Room size controls the texture of the crowd as well as its acoustic decay.
const rooms = {
 underpass: {voices:9, claps:23, tail:.2, spread:.35, level:.55, echo:.055, whistle:2},
 hall: {voices:19, claps:44, tail:.48, spread:.56, level:.68, echo:.095, whistle:1},
 theater: {voices:34, claps:66, tail:.85, spread:.7, level:.76, echo:.12, whistle:0},
 floating: {voices:57, claps:82, tail:1.25, spread:.93, level:.91, echo:.2, whistle:1},
 globe: {voices:80, claps:110, tail:1.75, spread:1, level:1, echo:.31, whistle:0},
} as const

function crowdBuffer(context:AudioContext, venue:VenueId, cue:CrowdCue){
 const room = rooms[venue]
 const rate = context.sampleRate
 const length = cue==='peak'?3.8:2.15
 const buffer = context.createBuffer(2,Math.ceil((length+room.tail)*rate),rate)
 const left = buffer.getChannelData(0), right = buffer.getChannelData(1)
 const add = (offset:number,duration:number,level:number,shape:(time:number,position:number)=>number) => {
  const start = Math.floor(offset*rate)
  const count = Math.floor(duration*rate)
  const pan = (Math.random()*2-1)*room.spread
  for(let i=0;i<count&&start+i<left.length;i++){
   const position = i/count
   const sample = shape(i/rate,position)*level*Math.min(1,position*32)*(1-position)**1.8
   left[start+i] += sample*(1-pan)*.5
   right[start+i] += sample*(1+pan)*.5
  }
 }
 const applause = cue==='thanks'
 for(let i=0;i<room.claps;i++){
  const start = venue==='hall' ? Math.floor(Math.random()*6)*.28+Math.random()*.09 : Math.random()**1.65*(length-.25)
  let noise = 0
  add(start,.047+Math.random()*.06,room.level*(applause?.31:.23),(_,position)=>{
   const previous = noise
   noise = Math.random()*2-1
   return (noise-.52*previous)*Math.exp(-position*4)
  })
 }
 for(let i=0;i<room.voices;i++){
  const pitch = 150+Math.random()*340
  let breath = 0
  add(Math.random()**1.6*(length-.6),.38+Math.random()*.65,room.level*(applause?.04:.10)/Math.sqrt(room.voices/9),(time,position)=>{
   breath = breath*.73+(Math.random()*2-1)*.27
   const phase = 2*Math.PI*pitch*time*(.96+.19*position-.1*position**2)+2*Math.sin(time*45)
   return .23*Math.sin(phase)+.19*Math.sin(phase*2)+.12*Math.sin(phase*3)+breath
  })
 }
 if(!applause)for(let i=0;i<room.whistle;i++){
  add(.16+i*.38,.48,.10,(time,position)=>Math.sin(2*Math.PI*time*(1500+220*position)+1.7*Math.sin(time*31)))
 }
 for(const [channel,opposite] of [[left,right.slice()],[right,left.slice()]]){
  // Work backwards so each echo is derived from the original sound.
  const spacing = Math.round(room.echo*rate)
  for(let i=channel.length-1;i>=spacing;i--){
   for(let tap=1;tap<=4&&i>=spacing*tap;tap++){
    channel[i] += (tap%2?opposite:channel)[i-spacing*tap]*Math.exp(-room.echo*tap/room.tail)*.19
   }
  }
  for(let i=0;i<channel.length;i++)channel[i] = Math.tanh(channel[i])*(cue==='peak'?.96:.74)
 }
 return buffer
}

export function createCrowdAudio(context:AudioContext, venue:VenueId){
 const crowd = context.createGain(), environment = context.createGain()
 crowd.connect(context.destination);environment.connect(context.destination)
 const buffers = new Map<CrowdCue,AudioBuffer>()
 type Voice = {source:AudioBufferSourceNode; gain:GainNode}
 const voices = new Set<Voice>()
 let roomTone:Voice|undefined
 function play(buffer:AudioBuffer,destination:GainNode,loop=false){
  const source = context.createBufferSource(), gain = context.createGain()
  const voice = {source,gain}
  source.buffer=buffer;source.loop=loop
  gain.gain.setValueAtTime(0,context.currentTime)
  gain.gain.linearRampToValueAtTime(1,context.currentTime+.035)
  source.connect(gain).connect(destination)
  voices.add(voice)
  source.onended=()=>{voices.delete(voice);source.disconnect();gain.disconnect()}
  source.start()
  return voice
 }
 function fade(voice:Voice,seconds:number){
  const now=context.currentTime
  const volume=voice.gain.gain
  if(typeof volume.cancelAndHoldAtTime==='function')volume.cancelAndHoldAtTime(now)
  else volume.setValueAtTime(volume.cancelScheduledValues(now).value,now)
  voice.gain.gain.linearRampToValueAtTime(0,now+seconds)
  voice.source.stop(now+seconds+.015)
 }
 return {
  volumes(reactions:number, ambience:number){
   crowd.gain.setTargetAtTime(reactions,context.currentTime,.025)
   environment.gain.setTargetAtTime(ambience,context.currentTime,.025)
  },
  react(cue:CrowdCue){
   let buffer=buffers.get(cue)
   if(!buffer){buffer=crowdBuffer(context,venue,cue);buffers.set(cue,buffer)}
   for(const voice of voices)if(voice!==roomTone){fade(voice,.16);voices.delete(voice)}
   play(buffer,crowd)
  },
  startAmbience(){
   if(roomTone)return
   const room=rooms[venue]
   const buffer=context.createBuffer(1,context.sampleRate*2,context.sampleRate)
   const samples=buffer.getChannelData(0)
   let noise=0
   for(let i=0;i<samples.length;i++){
    noise=.985*noise+.015*(Math.random()*2-1)
    samples[i]=noise*room.level*.36*Math.min(1,i/256,(samples.length-1-i)/256)
   }
   roomTone=play(buffer,environment,true)
  },
  stop(){
   for(const voice of voices)fade(voice,.09)
   voices.clear()
   roomTone=undefined
  },
 }
}
