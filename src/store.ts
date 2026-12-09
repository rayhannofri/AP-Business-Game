import { validRivalMarket } from './market.ts'
import { validPosts, validTeam } from './operations.ts'
import { recordAchievements, validExpansion } from './expansion.ts'
import { validCity } from './city.ts'
import { preserveConcerts, validConcerts } from './concert.ts'
import { validOffice } from './office.ts'
import { validStudy } from './study.ts'
import { validRun } from './campaign.ts'
import { create } from 'zustand'
import { hasLesson, scenarioFor, type Learning } from './lessons.ts'
import { topics } from './curriculum.ts'
import { furniture, newCareer, type Career, type Mode, type Difficulty } from './engine.ts'
import { hasWardrobe, isOutfit, type Outfit } from './outfits.ts'
export type Slot = { game:Career; undo:Career[]; outfit?:Outfit }
const key='business-empire-v1'
export const readSlots=(): (Slot|null)[] => {
 try { const parsed=JSON.parse(localStorage.getItem(key)??'null'); return Array.isArray(parsed)&&parsed.length===3?parsed.map(s=>s&&validCareer(s.game)?{game:s.game,undo:Array.isArray(s.undo)?s.undo.filter(validCareer):[],outfit:isOutfit(s.outfit)&&hasWardrobe(s.game)?s.outfit:undefined}:null):[null,null,null] } catch { return [null,null,null] }
}
function validLearning(value:unknown,game:Career){
 if(value===undefined)return true
 if(!value||typeof value!=='object')return false
 const learning=value as Learning
 const allowed=(id:unknown)=>hasLesson(id)&&game.mode!=='sandbox'&&(game.mode==='career'||scenarioFor(id).topic.startsWith(game.mode==='unit1'?'1':'2'))
 const isChoice=(n:unknown,limit:number)=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<limit
 return !!learning.reviews&&typeof learning.reviews==='object'&&!Array.isArray(learning.reviews)
  && (learning.pending===undefined||!!learning.pending&&allowed(learning.pending.id)&&isChoice(learning.pending.choice,4)&&game.history.length>0)
  && Object.entries(learning.reviews).every(([id,r])=>allowed(id)&&r&&Number.isSafeInteger(r.due)&&r.due>0&&['reasonable','poor'].includes(r.rating)
   && (r.response===undefined||isChoice(r.response,3))&&(r.done===undefined||typeof r.done==='boolean'))
}

export function validCareer(v:unknown):v is Career {
 if (!v || typeof v!=='object') return false
 const s=v as Career
 const fields=['week','index','cash','stock','trust','quality','pending','price','morale','nextId','staff'] as const
 const ledgerFields=['revenue','cogs','overhead','marketing','production','profit','sold','made','startCash','endCash','price','reach','consideration','loyal','acquired'] as const
 const color=(v:unknown)=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)
 return typeof s.name==='string'&&s.name.length<=40&&['career','unit1','unit2','sandbox'].includes(s.mode)
 && ['Learning','Standard','Expert'].includes(s.difficulty)&&fields.every(k=>Number.isSafeInteger(s[k]))
 && s.week>0 && s.index>=0 && s.stock>=0 && s.price>0 && s.staff>=0 && s.staff<=4 && s.nextId>0
 && Array.isArray(s.items)&&s.items.length<=100&&s.items.every(i=>i&&Object.hasOwn(furniture,i.kind)&&[i.id,i.x,i.z,i.turn].every(Number.isSafeInteger)&&i.x>=0&&i.x<9&&i.z>=0&&i.z<6)
 && Array.isArray(s.history)&&s.history.every(l=>l&&ledgerFields.every(k=>Number.isFinite(l[k])))
 && !!s.mastery && typeof s.mastery==='object' && Object.entries(s.mastery).every(([id,m])=>Object.hasOwn(topics,id)&&m&&Number.isSafeInteger(m.attempts)&&Number.isSafeInteger(m.applied))
 && typeof s.last==='string'&&color(s.floor)&&color(s.wall)&&typeof s.expanded==='boolean'&&(s.frq===undefined||typeof s.frq==='string')&&validLearning(s.learning,s)&&validRun(s.run,s)&&validStudy(s.study)&&validOffice(s.office)&&validConcerts(s)&&validCity(s.city)&&validExpansion(s.expansion,validStudy)&&validTeam(s)&&validPosts(s.posts)&&validRivalMarket(s.rivalMarket)
}
interface Store {
 slots:(Slot|null)[]; active:number|null; saveError:boolean
 open:(i:number)=>void; close:()=>void; start:(i:number,m:Mode,d:Difficulty,n:string)=>void
 update:(f:(s:Career)=>Career,recordUndo?:boolean)=>void; undo:()=>void; import:(i:number,s:Career,outfit?:Outfit)=>void; equip:(outfit:Outfit)=>void
}
export const useCareer=create<Store>((set,get)=>{
 const write=(i:number,slot:Slot,award=true)=>{
  const slots=get().slots.slice()
  slots[i]=award?{...slot,game:recordAchievements(slot.game)}:slot
  let saveError=false
  try { localStorage.setItem(key, JSON.stringify(slots)) } catch { saveError=true }
  set({slots,active:i,saveError})
 }
 return {
  slots:readSlots(),active:null,saveError:false,
  open:i=>set({active:i}),close:()=>set({active:null}),
  start:(i,m,d,n)=>write(i,{game:newCareer(m,d,n),undo:[]}),
  import:(i,s,outfit)=>write(i,{game:s,undo:[],outfit:hasWardrobe(s)&&isOutfit(outfit)?outfit:undefined},false),
  equip:outfit=>{
   const {active,slots}=get()
   if(active===null)return
   const slot=slots[active]
   if(slot&&hasWardrobe(slot.game)&&isOutfit(outfit)&&slot.outfit!==outfit)write(active,{...slot,outfit},false)
  },
  update:(f,recordUndo=true)=>{
   const {active,slots}=get()
   if(active===null)return
   const slot=slots[active]
   if(!slot)return
   const game=f(slot.game)
   if(game!==slot.game)write(active,{...slot,game,undo:!recordUndo?slot.undo:slot.game.difficulty==='Expert'?[]:slot.game.difficulty==='Standard'?[slot.game]:[...slot.undo,slot.game]})
  },
  undo:()=>{
   const {active,slots}=get()
   if(active===null)return
   const slot=slots[active]
   const game=slot?.undo.at(-1)
   if(slot&&game)write(active,{...slot,game:preserveConcerts(game,slot.game),undo:slot.undo.slice(0,-1)},false)
  },
 }
})
