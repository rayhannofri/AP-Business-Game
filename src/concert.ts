import type { Career } from './engine.ts'
import { hasWardrobe, isOutfit, type Outfit } from './outfits.ts'

export const venue = { id:'underpass', name:'The Underpass', capacity:200, netPay:10000 } as const
export type ShowTrack = { id:string; title:string }
export type Concert = {
 venue:typeof venue.id; week:number; unit:'1'|'2'; tracks:ShowTrack[]; lights:string; outfit:Outfit
 fans:number; merchandise:number; reputation:number; netPay:number
}
export type ConcertPlan = Pick<Concert,'tracks'|'lights'|'outfit'>
const unitFor=(game:Career)=>game.run?.unit??(game.mode==='unit2'?'2':'1')
const showKey=(show:Pick<Concert,'unit'|'week'>)=>show.unit+'/'+show.week
export const concertHistory=(game:Career)=>game.concerts??[]
export const canPerform=(game:Career)=>hasWardrobe(game)&&!concertHistory(game).some(show=>show.week===game.week)
export function musicCareer(game:Career){
 const history=concertHistory(game)
 return {
  shows:history.length, earnings:history.reduce((sum,show)=>sum+show.netPay,0),
  fans:history.reduce((sum,show)=>sum+show.fans,0), merchandise:history.reduce((sum,show)=>sum+show.merchandise,0),
  reputation:history.at(-1)?.reputation??0,
 }
}

function validPlan(plan:ConcertPlan){
 return Array.isArray(plan.tracks)&&plan.tracks.length>0&&plan.tracks.length<=5
  &&plan.tracks.every(track=>track&&typeof track.id==='string'&&track.id.length<=200&&typeof track.title==='string'&&track.title.length<=200)
  &&/^#[a-f0-9]{6}$/i.test(plan.lights)&&isOutfit(plan.outfit)
}
export function finishConcert(game:Career,week:number,plan:ConcertPlan,engagement:number):Career {
 if(game.week!==week||!canPerform(game)||!validPlan(plan))return game
 const reaction=Number.isFinite(engagement)?Math.min(20,Math.max(0,Math.floor(engagement))):0
 const stats=musicCareer(game)
 const show:Concert={...plan,venue:venue.id,week,unit:unitFor(game),netPay:venue.netPay,
  fans:60+reaction*6,merchandise:12+reaction*2,reputation:Math.min(100,stats.reputation+5+Math.floor(reaction/3))}
 return {...game,cash:game.cash+show.netPay,concerts:[...concertHistory(game),show]}
}

// Concert settlements survive undo of business actions. Replaying a trading week cannot pay for the show twice.
export function preserveConcerts(snapshot:Career,current:Career):Career {
 const concerts=current.concerts
 if(!concerts?.length)return snapshot
 const settled=new Set(concertHistory(snapshot).map(showKey))
 const missing=concerts.filter(show=>!settled.has(showKey(show)))
 return {...snapshot,concerts,cash:snapshot.cash+missing.reduce((sum,show)=>sum+show.netPay,0)}
}

export function validConcerts(game:Career){
 if(game.concerts===undefined)return true
 return hasWardrobe(game)&&Array.isArray(game.concerts)&&new Set(game.concerts.map(show=>show?.week)).size===game.concerts.length
  &&game.concerts.every(show=>show&&show.venue===venue.id&&['1','2'].includes(show.unit)
   &&Number.isSafeInteger(show.week)&&show.week>0&&show.netPay===venue.netPay
   &&[show.fans,show.merchandise,show.reputation].every(value=>Number.isSafeInteger(value)&&value>=0)
   &&show.reputation<=100&&validPlan(show))
}
