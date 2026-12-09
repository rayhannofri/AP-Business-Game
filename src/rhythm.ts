export const difficulties={easy:{label:'Easy',spacing:.7,approach:1.3,size:58,window:140},normal:{label:'Normal',spacing:.42,approach:1.05,size:50,window:140},hard:{label:'Hard',spacing:.28,approach:.8,size:43,window:140},expert:{label:'Expert',spacing:.2,approach:.65,size:38,window:120}} as const
export type Difficulty=keyof typeof difficulties
export type Grade='PERFECT'|'GREAT'|'GOOD'|'MISS'
export type RhythmStats={score:number;combo:number;maxCombo:number;counts:Record<Grade,number>}
export const emptyStats=():RhythmStats=>({score:0,combo:0,maxCombo:0,counts:{PERFECT:0,GREAT:0,GOOD:0,MISS:0}})
export function judge(errorMs:number,window=140):Grade{
 const ms=Math.abs(errorMs)
 return ms<=45?'PERFECT':ms<=90?'GREAT':ms<=window?'GOOD':'MISS'
}
export function scoreHit(stats:RhythmStats,result:Grade):RhythmStats{
 const combo=result==='MISS'?0:stats.combo+1
 const value={PERFECT:300,GREAT:180,GOOD:75,MISS:0}[result]
 return {score:stats.score+Math.round(value*(1+Math.min(50,combo-1)*.02)),combo,maxCombo:Math.max(stats.maxCombo,combo),
  counts:{...stats.counts,[result]:stats.counts[result]+1}}
}
export function rhythmAccuracy(stats:RhythmStats){
 const c=stats.counts,total=Object.values(c).reduce((sum,value)=>sum+value,0)
 return total?100*(c.PERFECT+c.GREAT*.75+c.GOOD*.4)/total:0
}

// Compare short-window bass and transient energy with a moving baseline.
export function detectOnsets(samples:Float32Array,sampleRate:number){
 const hop=Math.max(1,Math.round(sampleRate*.01)),events:number[]=[]
 let bass=0,previous=0,average=0,previousFlux=0,candidate=0,last=-1
 for(let i=0;i+hop<=samples.length;i+=hop){
  let low=0,high=0
  for(let j=i;j<i+hop;j++){
   bass+=(samples[j]-bass)*Math.min(.65,2*Math.PI*125/sampleRate)
   low+=Math.abs(bass);high+=Math.abs(samples[j]-bass)
  }
  const energy=(low*1.6+high*.6)/hop
  const flux=Math.max(0,energy-previous)
  if(previousFlux>candidate&&previousFlux>=flux&&previousFlux>Math.max(.004,average*2.4)){
   const at=(i-hop)/sampleRate
   if(at-last>=.16){events.push(at);last=at}
  }
  average=average*.975+flux*.025
  candidate=previousFlux;previousFlux=flux;previous=energy
 }
 return events
}

export type Note={at:number;x:number;y:number;kind:'tap'|'hold'|'slider'|'double'|'rapid';duration:number}
const spots=[[15,28],[82,39],[26,72],[72,73],[18,49],[86,62]]
export function makeNotes(beats:number[],difficulty:Difficulty){
 const notes:Note[]=[]
 for(const at of beats){
  const previous=notes.at(-1)
  const quick=previous?.kind==='double'||previous?.kind==='rapid'
  if(at<.55||at-(previous?.at??-10)<(quick?.18:difficulties[difficulty].spacing)+(previous?.duration??0))continue
  const index=notes.length
  const kind=difficulty==='easy'||index<5?'tap':index%13===8?'hold':difficulty==='normal'?'tap':
   index%13===11?'slider':index%7===2?'double':difficulty==='expert'&&index%7>=4&&index%7<=5?'rapid':'tap'
  const [x,y]=spots[index%spots.length]
  notes.push({at,x,y,kind,duration:kind==='hold'?.42:kind==='slider'?.52:0})
 }
 return notes
}

export async function loadBeatmap(src:string,id:string,signal:AbortSignal):Promise<number[]>{
 const key='empire-onsets-v1:'+id
 try{
  const cached=JSON.parse(localStorage.getItem(key)??'null')
  if(Array.isArray(cached)&&cached.every(at=>Number.isFinite(at)&&at>=0))return cached
 }catch{/* Storage is optional. */}
 const bytes=await fetch(src,{signal}).then(response=>{if(!response.ok)throw new Error('Audio unavailable');return response.arrayBuffer()})
 // Decode at a lower sample rate to keep long songs practical.
 const decoder=new OfflineAudioContext(1,1,12000)
 const sound=await decoder.decodeAudioData(bytes)
 signal.throwIfAborted()
 const beats=detectOnsets(sound.getChannelData(0),sound.sampleRate)
 try{localStorage.setItem(key,JSON.stringify(beats))}catch{/* Playback can continue without a cache. */}
 return beats
}
