import assert from 'node:assert/strict'
import test from 'node:test'
import { addPlayer, change, disconnectMs, makeRoom, snapshot, tick } from '../server/party-game.ts'
import { matchTerm, questions } from '../server/party-questions.ts'
import { MemoryRooms, partyHandler } from '../server/party-api.ts'

const time=50_000
test('validates synonyms, plural variants and minor typos without giving credit to unrelated guesses',()=>{
 const pestel=questions.find(q=>q.id==='pestel')!
 assert.equal(matchTerm(pestel,' POLITCIAL ')?.name,'Political')
 assert.equal(matchTerm(pestel,'Technology')?.name,'Technological')
 assert.equal(matchTerm(pestel,'my pricing idea'),undefined)
 const research=questions.find(q=>q.id==='research')!
 assert.equal(matchTerm(research,'focus groups')?.name,'Focus group')
 assert.equal(matchTerm(research,'A/B test')?.name,'A/B testing')
})

test('all initial unit categories can seat six and the timer gets shorter',()=>{
 for(const unit of ['1','2','both'] as const){
  const {room,player}=makeRoom('BCDFGHJK','Host','private',unit,time)
  for(let n=1;n<6;n++)addPlayer(room,`Guest ${n}`,time).ready=true
  change(room,player,{action:'start'},time)
  assert.equal(room.deadline-time,15000)
  const q=questions.find(q=>q.id===room.current)!
  assert.ok(q.terms.length>=6)
  for(let n=0;n<q.terms.length;n++){
   const active=room.players.find(p=>p.id===room.active)!
   const now=time+1000+n*300
   change(room,active,{action:'answer',answer:q.terms[n].name,turn:room.turn},now)
  }
  assert.notEqual(room.current,q.id)
  assert.ok(room.deadline-room.started<15000)
 }
})

test('incorrect and repeated submissions leave the timer and hearts intact',()=>{
 const {room,player}=makeRoom('BCDFGHJK','Host','private','1',time)
 const guest=addPlayer(room,'Guest',time);guest.ready=true
 change(room,player,{action:'start'},time)
 const deadline=room.deadline
 assert.match(change(room,player,{action:'answer',answer:'wrong',turn:1},time+500)??'',/try again/i)
 assert.equal(room.deadline,deadline)
 assert.equal(player.hearts,2)
 change(room,player,{action:'answer',answer:'political',turn:1},time+1000)
 assert.equal(room.active,guest.id)
 assert.match(change(room,guest,{action:'answer',answer:'politics',turn:2},time+1200)??'',/already been used/)
 assert.equal(room.turn,2)
 assert.match(change(room,guest,{action:'answer',answer:'legal',turn:1},time+1500)??'',/ended/)
})

test('timeout pops exactly once and the last survivor wins',()=>{
 const {room,player}=makeRoom('BCDFGHJK','Host','private','1',time)
 const guest=addPlayer(room,'Guest',time);guest.ready=true
 change(room,player,{action:'start'},time)
 const first=room.deadline
 tick(room,first);tick(room,first+500)
 assert.equal(player.hearts,1)
 tick(room,first+1050)
 change(room,guest,{action:'answer',answer:'legal',turn:room.turn},first+2000)
 const second=room.deadline
 tick(room,second);tick(room,second+1050)
 assert.equal(player.hearts,0)
 assert.equal(room.winner,guest.id)
 assert.equal(snapshot(room,second+1050).result?.rankings[0].name,'Guest')
 assert.equal(room.log.filter(e=>e.type==='missed').length,2)
})

test('private room membership and concurrent submissions are server-authoritative',async()=>{
 const handle=partyHandler(new MemoryRooms())
 const send=async(body:object)=>{
  const response=await handle(new Request('http://localhost/api/party',{method:'POST',body:JSON.stringify(body)}))
  return {status:response.status,data:await response.json()}
 }
 const created=(await send({action:'create',name:'Host',unit:'1',visibility:'private'})).data
 const host=created.session
 assert.equal(JSON.stringify(created.room).includes(host.token),false)
 assert.equal((await send({action:'list'})).data.rooms.length,0)
 assert.equal((await send({action:'sync',code:host.code,token:'wrong'})).status,401)
 const guest=(await send({action:'join',name:'Guest',code:host.code})).data.session
 assert.equal((await send({...guest,action:'settings',unit:'2'})).status,403)
 await send({...guest,action:'ready',ready:true})
 await send({...host,action:'start'})
 const body={...host,action:'answer',answer:'Political',turn:1}
 await Promise.all([send(body),send(body)])
 const restored=(await send({...host,action:'sync'})).data.room
 assert.equal(restored.turn,2)
 assert.equal(restored.active,guest.id)
 assert.deepEqual(restored.used,['Political'])
 assert.equal(restored.result,undefined)
})

test('a disconnected host can be replaced and reconnects to the same seat',()=>{
 const {room,player}=makeRoom('BCDFGHJK','Host','private','1',time)
 const guest=addPlayer(room,'Guest',time+disconnectMs)
 const seat=player.seat
 tick(room,time+disconnectMs)
 assert.equal(room.host,guest.id)
 player.seen=time+disconnectMs+1
 const view=snapshot(room,player.seen)
 assert.equal(view.players.find(p=>p.id===player.id)?.seat,seat)
 assert.equal(view.players.find(p=>p.id===player.id)?.online,true)
})
