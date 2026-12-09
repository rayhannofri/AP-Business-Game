import type { Career } from './engine.ts'
import { hasWardrobe, isOutfit, type Outfit } from './outfits.ts'

export const venues={
 underpass:{name:'The Underpass',capacity:200,netPay:10000,threshold:0,manager:'Mika',color:'#eb71b2',sign:'LIVE MUSIC'},
 hall:{name:'Foundry Music Hall',capacity:750,netPay:15000,threshold:10000,manager:'Tess',color:'#f2bd70',sign:'MUSIC HALL'},
 theater:{name:'Metropolitan Theater',capacity:2500,netPay:25000,threshold:25000,manager:'Ren',color:'#bc8dff',sign:'THEATER'},
 floating:{name:'TLOP Floating Stage',capacity:15000,netPay:50000,threshold:50000,manager:'Sol',color:'#ff9a39',sign:'FLOAT STAGE'},
 globe:{name:'The Globe',capacity:60000,netPay:100000,threshold:100000,manager:'Inez',color:'#6aaffe',sign:'THE GLOBE'},
} as const
export type VenueId=keyof typeof venues
export const venueIds=Object.keys(venues) as VenueId[]
export const isVenue=(id:unknown):id is VenueId=>typeof id==='string'&&Object.hasOwn(venues,id)
export const remainingEarnings=(game:Career,id:VenueId)=>Math.max(0,venues[id].threshold-musicCareer(game).earnings)
export const venueUnlocked=(game:Career,id:VenueId)=>hasWardrobe(game)&&remainingEarnings(game,id)===0
export const concertExperiences={full:'Full Performance',highlights:'Highlights Only',instant:'Instant Completion'} as const
export type ConcertExperience=keyof typeof concertExperiences
export const isConcertExperience=(value:unknown):value is ConcertExperience=>typeof value==='string'&&Object.hasOwn(concertExperiences,value)
export const highlightsSeconds=30
export type ShowTrack = { id:string; title:string }
export type Concert = {
 venue:VenueId; week:number; unit:'1'|'2'; tracks:ShowTrack[]; lights:string; outfit:Outfit
 fans:number; merchandise:number; reputation:number; netPay:number
}
export type ConcertPlan = Pick<Concert,'tracks'|'lights'|'outfit'>&{venue?:VenueId;effect?:'standard'|'phones'|'fog'}
const unitFor=(game:Career)=>game.run?.unit??(game.mode==='unit2'?'2':'1')
const showKey=(show:Pick<Concert,'unit'|'week'>)=>show.unit+'/'+show.week
export const concertHistory=(game:Career)=>game.concerts??[]
export const canPerform=(game:Career,id:VenueId='underpass')=>venueUnlocked(game,id)&&!concertHistory(game).some(show=>show.week===game.week)
export function musicCareer(game:Career){
 const history=concertHistory(game)
 return {
  attendance:history.reduce((sum,show)=>sum+venues[show.venue].capacity,0),
  largest:venueIds.filter(id=>history.some(show=>show.venue===id)).at(-1),
  shows:history.length, earnings:history.reduce((sum,show)=>sum+show.netPay,0),
  fans:history.reduce((sum,show)=>sum+show.fans,0), merchandise:history.reduce((sum,show)=>sum+show.merchandise,0),
  reputation:history.at(-1)?.reputation??0,
 }
}

function validPlan(plan:ConcertPlan){
 return Array.isArray(plan.tracks)&&plan.tracks.length>0&&plan.tracks.length<=5
  &&plan.tracks.every(track=>track&&typeof track.id==='string'&&track.id.length<=200&&typeof track.title==='string'&&track.title.length<=200)
  &&(plan.effect===undefined||['standard','phones','fog'].includes(plan.effect))&&/^#[a-f0-9]{6}$/i.test(plan.lights)&&isOutfit(plan.outfit)
}
export function finishConcert(game:Career,week:number,plan:ConcertPlan):Career {
 const id=plan.venue??'underpass'
 if(!isVenue(id)||game.week!==week||!canPerform(game,id)||!validPlan(plan))return game
 const venue=venues[id]
 const stats=musicCareer(game)
 const show:Concert={...plan,venue:id,week,unit:unitFor(game),netPay:venue.netPay,
  fans:Math.round(venue.capacity*.3),merchandise:Math.round(venue.capacity*.06),reputation:Math.min(100,stats.reputation+5+venueIds.indexOf(id)*2)}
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
  &&game.concerts.every(show=>show&&isVenue(show.venue)&&['1','2'].includes(show.unit)
   &&Number.isSafeInteger(show.week)&&show.week>0&&show.netPay===venues[show.venue].netPay
   &&[show.fans,show.merchandise,show.reputation].every(value=>Number.isSafeInteger(value)&&value>=0)
   &&show.reputation<=100&&validPlan(show))
}
