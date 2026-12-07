import { matchTerm, questions, topicLabel, type Question } from './party-questions.ts'

export type Unit='1'|'2'|'both'
export type Player={id:string;name:string;token:string;seat:number;ready:boolean;hearts:number;seen:number;out?:number;lastTry?:number}
type Log={player:string;type:'correct'|'missed';topic:string;topicName:string;terms:{name:string;definition:string}[];ms?:number}
export type Room={
 code:string;channel:string;host:string;visibility:'public'|'private';unit:Unit;phase:'lobby'|'playing'|'finished';
 players:Player[];created:number;updated:number;version:number;turn:number;active?:string;deadline:number;started:number;
 current?:string;used:string[];deck:string[];log:Log[];pop?:{player:string;until:number};winner?:string
}
export const disconnectMs=22_000
const ttl=2*60*60*1000
export const expired=(room:Room,now:number)=>now-room.updated>ttl
export const connected=(player:Player,now:number)=>now-player.seen<disconnectMs
export class PartyError extends Error {
 readonly status:number
 constructor(message:string,status=400){super(message);this.status=status}
}
export function playerName(value:unknown){
 if(typeof value!=='string')throw new PartyError('Enter a nickname.')
 const name=value.trim().replace(/\s+/g,' ')
 if(!/^[\p{L}\p{N}_ -]{2,18}$/u.test(name))throw new PartyError('Use a nickname with 2–18 letters, numbers, spaces, or dashes.')
 return name
}
const secret=()=>crypto.randomUUID()
const codeCharacters='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const roomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>codeCharacters[n%codeCharacters.length]).join('')
export function addPlayer(room:Room,name:string,now:number){
 if(room.phase!=='lobby')throw new PartyError('This match has already started. Rejoin from your original browser if you have a seat.',409)
 if(room.players.length>=6)throw new PartyError('All six seats are occupied.',409)
 if(room.players.some(p=>p.name.toLowerCase()===name.toLowerCase()))throw new PartyError('That nickname is already in this room.',409)
 const seat=[0,1,2,3,4,5].find(i=>!room.players.some(p=>p.seat===i))!
 const p:Player={id:secret(),token:secret(),seat,name,ready:false,hearts:2,seen:now}
 room.players.push(p)
 return p
}
export function makeRoom(code:string,name:string,visibility:Room['visibility'],unit:Unit,now:number){
 const room:Room={code,channel:`puffer-${secret()}`,host:'',visibility,unit,phase:'lobby',players:[],created:now,updated:now,version:0,turn:0,deadline:0,started:0,used:[],deck:[],log:[]}
 const player=addPlayer(room,name,now)
 room.host=player.id
 return {room,player}
}
const alive=(r:Room)=>r.players.filter(p=>p.hearts>0).sort((a,b)=>a.seat-b.seat)
const getQuestion=(r:Room)=>questions.find(q=>q.id===r.current)
const matchesRoom=(r:Room,q:Question)=>r.unit==='both'||q.topic[0]===r.unit
function freshQuestion(r:Room){
 const count=alive(r).length
 const pool=questions.filter(q=>matchesRoom(r,q)&&(q.terms.length===1||q.terms.length>=count))
 const unused=pool.filter(q=>!r.deck.includes(q.id))
 if(!unused.length)r.deck=[]
 const candidates=unused.length?unused:pool.filter(q=>q.id!==r.current)
 const preferred=candidates.filter(q=>r.turn===1?q.terms.length>1:q.advanced===(r.turn>=6))
 const q=(preferred.length?preferred:candidates.length?candidates:pool)[0]
 r.current=q.id
 r.deck.push(q.id)
 r.used=[]
}
function startTurn(r:Room,now:number,after?:string){
 const remaining=alive(r)
 if(remaining.length<=1){
  r.phase='finished';r.winner=remaining[0]?.id;r.active=undefined;r.deadline=0;r.pop=undefined
  return
 }
 const seat=r.players.find(p=>p.id===after)?.seat??-1
 r.active=(remaining.find(p=>p.seat>seat)??remaining[0]).id
 r.turn++
 const q=getQuestion(r)
 if(!q||q.terms.length===1||r.used.length===q.terms.length)freshQuestion(r)
 r.started=now
 r.deadline=now+Math.max(6_000,15_000-1_000*Math.floor((r.turn-1)/3))
 r.pop=undefined
}
export function tick(r:Room,now:number){
 if(r.phase==='lobby'){
  const prior=r.players.length
  // Retain disconnected lobby seats for two minutes to allow refresh or network recovery.
  r.players=r.players.filter(p=>now-p.seen<120_000)
  const oldHost=r.host
  if(!r.players.some(p=>p.id===r.host&&connected(p,now))){
   r.host=(r.players.find(p=>connected(p,now))??r.players[0])?.id??''
  }
  return prior!==r.players.length||oldHost!==r.host
 }
 if(r.phase==='finished'&&!r.players.some(p=>p.id===r.host&&connected(p,now))){
  const next=r.players.find(p=>connected(p,now))
  if(next&&next.id!==r.host){r.host=next.id;return true}
 }
 if(r.phase!=='playing')return false
 if(r.pop){
  if(now<r.pop.until)return false
  startTurn(r,now,r.pop.player)
  return true
 }
 if(now<r.deadline)return false
 const player=r.players.find(p=>p.id===r.active)!
 player.hearts--
 if(!player.hearts)player.out=r.turn
 const q=getQuestion(r)!
 r.log.push({player:player.id,type:'missed',topic:q.topic,topicName:topicLabel(q.topic),
  terms:q.terms.filter(t=>!r.used.includes(t.name)).slice(0,12).map(({name,definition})=>({name,definition}))})
 r.pop={player:player.id,until:now+1_050}
 return true
}
export type Action={action:string;code?:unknown;token?:unknown;name?:unknown;visibility?:unknown;unit?:unknown;ready?:unknown;answer?:unknown;turn?:unknown}
export function change(r:Room,p:Player,a:Action,now:number){
 switch(a.action){
 case 'sync':return
 case 'ready':
  if(r.phase!=='lobby'||typeof a.ready!=='boolean')throw new PartyError('Ready is only available in the lobby.')
  p.ready=a.ready
  return
 case 'settings':
  if(r.phase!=='lobby'||r.host!==p.id)throw new PartyError('Only the lobby host can change settings.',403)
  if(a.unit==='1'||a.unit==='2'||a.unit==='both')r.unit=a.unit
  if(a.visibility==='public'||a.visibility==='private')r.visibility=a.visibility
  return
 case 'start':
  if(r.host!==p.id||r.phase!=='lobby')throw new PartyError('Only the lobby host can start the match.',403)
  if(r.players.length<2||r.players.some(member=>!connected(member,now)||(!member.ready&&member.id!==p.id)))throw new PartyError('At least two players must be present and all guests must be ready.')
  r.phase='playing';startTurn(r,now)
  return
 case 'answer':{
  if(r.phase!=='playing'||r.pop||r.active!==p.id||r.turn!==a.turn||now>=r.deadline)return 'This turn has ended or belongs to another player.'
  if(typeof a.answer!=='string'||a.answer.length>90||!a.answer.trim())throw new PartyError('Enter a business term.')
  if(now-(p.lastTry??0)<220)return 'Give the puffer a moment between guesses.'
  p.lastTry=now
  const q=getQuestion(r)!
  const term=matchTerm(q,a.answer)
  if(!term)return 'That term doesn’t fit. Try again.'
  if(r.used.includes(term.name))return 'That answer has already been used this round.'
  r.used.push(term.name)
  r.log.push({player:p.id,type:'correct',topic:q.topic,topicName:topicLabel(q.topic),terms:[{name:term.name,definition:term.definition}],ms:now-r.started})
  startTurn(r,now,p.id)
  return
 }
 case 'again':
  if(r.host!==p.id||r.phase!=='finished')throw new PartyError('The host can reopen the lobby after the match.',403)
  r.phase='lobby';r.turn=0;r.active=undefined;r.winner=undefined;r.current=undefined;r.log=[];r.deck=[];r.used=[];r.deadline=0;r.started=0
  for(const member of r.players){member.ready=false;member.hearts=2;member.out=undefined;member.lastTry=undefined}
  return
 case 'leave':
  if(r.phase==='playing'){
   if(p.hearts){p.hearts=0;p.out=r.turn}
   if(!r.pop&&(r.active===p.id||alive(r).length<=1))startTurn(r,now,p.id)
   p.seen=now-disconnectMs
  }else r.players=r.players.filter(member=>member.id!==p.id)
  if(r.host===p.id)r.host=(r.players.find(member=>member.id!==p.id&&connected(member,now))??r.players.find(member=>member.id!==p.id))?.id??''
  return
 default:throw new PartyError('Unknown room action.')
 }
}

export const summary=(r:Room)=>({code:r.code,unit:r.unit,count:r.players.length,host:r.players.find(p=>p.id===r.host)?.name??'Host'})
export function snapshot(r:Room,now:number){
 const q=getQuestion(r)
 const latest=r.log.at(-1)
 return {
  code:r.code,channel:r.channel,phase:r.phase,version:r.version,unit:r.unit,visibility:r.visibility,host:r.host,turn:r.turn,active:r.active,
  started:r.started,deadline:r.deadline,serverTime:now,used:r.used,pop:r.pop,winner:r.winner,
  players:r.players.map(({id,name,seat,ready,hearts,seen})=>({id,name,seat,ready,hearts,online:now-seen<disconnectMs})),
  latest:latest?.type==='correct'?{player:latest.player,term:latest.terms[0].name}:undefined,
  question:r.phase==='playing'&&q?{prompt:q.prompt,topic:q.topic,label:topicLabel(q.topic),category:q.terms.length>1}:undefined,
  result:r.phase==='finished'?{
   rankings:r.players.slice().sort((a,b)=>Number(b.id===r.winner)-Number(a.id===r.winner)||(b.out??0)-(a.out??0)||a.seat-b.seat)
    .map(p=>{const correct=r.log.filter(e=>e.player===p.id&&e.type==='correct');return {id:p.id,name:p.name,correct:correct.length,average:correct.length?correct.reduce((n,e)=>n+(e.ms??0),0)/correct.length:null}}),
   log:r.log,
  }:undefined,
 }
}
export type Snapshot=ReturnType<typeof snapshot>
export type RoomSummary=ReturnType<typeof summary>
