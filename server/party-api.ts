import { addPlayer, change, connected, expired, makeRoom, PartyError, playerName, roomCode, snapshot, summary, tick, type Action, type Room, type Unit } from './party-game.ts'

export interface RoomStore {
 get(code:string):Promise<Room|undefined>
 list(now:number):Promise<Room[]>
 insert(room:Room):Promise<boolean>
 save(room:Room,expected:number):Promise<boolean>
}
export class MemoryRooms implements RoomStore {
 private rooms=new Map<string,Room>()
 async get(code:string){const room=this.rooms.get(code);return room&&structuredClone(room)}
 async list(now:number){return [...this.rooms.values()].filter(r=>!expired(r,now)).map(r=>structuredClone(r))}
 async insert(room:Room){
  for(const [code,stored] of this.rooms)if(expired(stored,Date.now()))this.rooms.delete(code)
  if(this.rooms.has(room.code))return false
  this.rooms.set(room.code,structuredClone(room))
  return true
 }
 async save(room:Room,expected:number){
  if(this.rooms.get(room.code)?.version!==expected)return false
  this.rooms.set(room.code,structuredClone(room))
  return true
 }
}

type Row={code:string;version:number;is_public_lobby:boolean;updated_at:string;state:Room}
export class SupabaseRooms implements RoomStore {
 private url:string
 private key:string
 constructor(url:string,key:string){this.url=url.replace(/\/$/,'');this.key=key}
 private async request(query:string,method='GET',body?:Row,prefer?:string){
  const r=await fetch(`${this.url}/rest/v1/puffer_rooms?${query}`,{
   method,headers:{apikey:this.key,Authorization:`Bearer ${this.key}`,'Content-Type':'application/json',...(prefer?{Prefer:prefer}:{})},
   body:body&&JSON.stringify(body),signal:AbortSignal.timeout(7000),
  })
  if(!r.ok)throw new Error(`Party database returned ${r.status}`)
  return await r.json() as Row[]
 }
 private row(r:Room):Row{
  return {code:r.code,version:r.version,is_public_lobby:r.visibility==='public'&&r.phase==='lobby',updated_at:new Date(r.updated).toISOString(),state:r}
 }
 async get(code:string){return (await this.request(`code=eq.${code}&select=state&limit=1`))[0]?.state}
 async list(now:number){
  const after=encodeURIComponent(new Date(now-120_000).toISOString())
  return (await this.request(`is_public_lobby=eq.true&updated_at=gte.${after}&select=state&order=updated_at.desc&limit=24`)).map(row=>row.state)
 }
 async insert(room:Room){
  return (await this.request('on_conflict=code&select=code','POST',this.row(room),'resolution=ignore-duplicates,return=representation')).length>0
 }
 async save(room:Room,expected:number){
  return (await this.request(`code=eq.${room.code}&version=eq.${expected}&select=code`,'PATCH',this.row(room),'return=representation')).length>0
 }
}

export function partyHandler(rooms:RoomStore){
 return async (request:Request)=>{
  const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
  try{
   if(request.method!=='POST')return reply({error:'Use POST.'},405)
   const body=await request.text()
   if(body.length>2048)throw new PartyError('This request is too large.',413)
   let action:Action
   try{action=JSON.parse(body)}catch{throw new PartyError('Invalid request.')}
   if(!action||typeof action.action!=='string')throw new PartyError('Invalid request.')
   const start=Date.now()
   if(action.action==='list'){
    const roomsFound=await rooms.list(start)
    return reply({rooms:roomsFound.filter(r=>r.visibility==='public'&&r.phase==='lobby'&&r.players.length<6&&r.players.some(p=>connected(p,start))).slice(0,20).map(summary)})
   }
   if(action.action==='create'){
    const name=playerName(action.name)
    const unit:Unit=action.unit==='1'||action.unit==='2'?action.unit:'both'
    for(let i=0;i<5;i++){
     const {room,player}=makeRoom(roomCode(),name,action.visibility==='public'?'public':'private',unit,start)
     if(await rooms.insert(room))return reply({room:snapshot(room,Date.now()),session:{code:room.code,id:player.id,token:player.token}})
    }
    throw new PartyError('Could not reserve a room code. Try again.',503)
   }
   const code=typeof action.code==='string'?action.code.trim().toUpperCase():''
   if(!/^[A-HJ-NP-Z2-9]{8}$/.test(code))throw new PartyError('Enter the eight-character room code.')
   for(let attempt=0;attempt<8;attempt++){
    const room=await rooms.get(code)
    const now=Date.now()
    if(!room||expired(room,now))throw new PartyError('That room is unavailable or has expired.',404)
    const expected=room.version
    const member=typeof action.token==='string'?room.players.find(p=>p.token===action.token):undefined
    if(action.action!=='join'&&!member)throw new PartyError('This browser no longer has a seat in the room.',401)
    // Refresh the member before purging seats so a reconnect can recover its lobby identity.
    const seen=member?.seen??0
    const heartbeat=!!member&&now-seen>=6_000
    if(member&&heartbeat)member.seen=now
    const timeChanged=tick(room,now)
    const player=member??addPlayer(room,playerName(action.name),now)
    const message=action.action==='join'?undefined:change(room,player,action,now)
    if(timeChanged||heartbeat||action.action!=='sync'){
     room.version++;room.updated=now
     if(!await rooms.save(room,expected))continue
    }
    const session=action.action==='join'?{code,id:player.id,token:player.token}:undefined
    return reply({room:snapshot(room,Date.now()),message,session})
   }
   throw new PartyError('The room is busy. Please try again.',409)
  }catch(error){
   if(error instanceof PartyError)return reply({error:error.message},error.status)
   console.error('Party service request failed',error instanceof Error?error.message:'Unknown failure')
   return reply({error:'The party server is temporarily unavailable.'},503)
  }
 }
}
