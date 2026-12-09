import type { Career } from './engine.ts'

const situations = [
 {title:'Higher input prices',detail:'Supplier costs rose. A smaller run reduces the cash tied up in new stock.',cost:5,reach:0},
 {title:'Festival shoppers',detail:'More shoppers are visiting the district. Check stock before paying for extra promotion.',cost:0,reach:24},
 {title:'Quiet shopping week',detail:'Foot traffic is weaker this week. A focused campaign can help reach likely buyers.',cost:0,reach:-14},
 {title:'Shipping capacity improves',detail:'Supplier capacity recovered, lowering the cost of new stock.',cost:-4,reach:0},
] as const
export function marketWeek(game:Career){
 if(!game.expansion?.path&&!game.expansion?.endless)return undefined
 if(game.week<2)return undefined
 return situations[(game.week-2)%situations.length]
}
export const rivals = {
 Nike:{owner:'Avery',product:'Performance Trainer',price:150,position:'Performance and sport identity',buyers:'Training-focused buyers'},
 Adidas:{owner:'Robin',product:'Retro Court',price:125,position:'Sport heritage and everyday style',buyers:'Casual wear and retro style buyers'},
 'New Balance':{owner:'Taylor',product:'Daily Comfort Runner',price:135,position:'Fit and everyday comfort',buyers:'Commuters and fit-focused buyers'},
} as const
export function rivalPressure(game:Career){
 return marketWeek(game)?rivalIds.reduce((total,id)=>total+(rivalMarketOf(game).firms[id].campaign?4:0),0):0
}

export type RivalId=keyof typeof rivals
export const rivalIds=Object.keys(rivals) as RivalId[]
type Firm={price:number;quality:number;stores:number;edition:number;campaign:boolean;cash:number;sold:number}
export type RivalMarket={week:number; playerSold:number; firms:Record<RivalId,Firm>}

function initialFirm(id:RivalId):Firm{
 return {price:rivals[id].price,quality:65+rivalIds.indexOf(id)*4,stores:1,edition:1,campaign:false,cash:4400,sold:0}
}

export function rivalMarketOf(game:Career){
 return game.rivalMarket??{week:0,playerSold:0,firms:{Nike:initialFirm('Nike'),Adidas:initialFirm('Adidas'),'New Balance':initialFirm('New Balance')}}
}

export function tradeMarket(game:Career,playerSold:number):RivalMarket{
 const old=rivalMarketOf(game)
 const event=marketWeek(game)
 const next=(id:RivalId):Firm=>{
  const firm=old.firms[id], index=rivalIds.indexOf(id)
  const weak=old.week>0&&firm.sold<28
  const campaign=firm.cash>=500&&(weak||game.week%4===index)
  const expand=firm.stores<5&&firm.cash>=12500&&firm.sold>=35*firm.stores
  const launch=firm.cash>=8000&&game.week%5===index
  const price=Math.max(75,Math.min(240,firm.price+(weak?-5:firm.sold>45*firm.stores?4:0)+(event?.cost??0)))
  const quality=Math.min(96,firm.quality+(launch?5:firm.cash>6000&&id==='Nike'?1:0))
  const stores=firm.stores+Number(expand)
  const sold=Math.max(0,Math.min(48*stores,Math.round((30+index*3+(quality-65)*.55+(campaign?12:0)-(price-125)*.28+(event?.reach??0)*.3)*stores)))
  const cash=Math.max(0,firm.cash+sold*(price-65-(event?.cost??0))-stores*650-(campaign?450:0)-(expand?9000:0)-(launch?1800:0))
  return {price,quality,stores,edition:firm.edition+Number(launch),campaign,cash,sold}
 }
 return {week:game.week,playerSold,firms:{Nike:next('Nike'),Adidas:next('Adidas'),'New Balance':next('New Balance')}}
}

export function marketProfile(game:Career,id:RivalId){
 const market=rivalMarketOf(game)
 const firm=market.firms[id]
 const total=market.playerSold+rivalIds.reduce((sum,name)=>sum+market.firms[name].sold,0)
 return {...rivals[id],...firm,product:rivals[id].product+(firm.edition>1?' '+firm.edition:''),
  buyerInterest:firm.sold,share:total?firm.sold/total*100:null,playerShare:total?market.playerSold/total*100:null}
}
export function validRivalMarket(value:unknown):boolean{
 if(value===undefined)return true
 if(!value||typeof value!=='object')return false
 const market=value as RivalMarket
 return Number.isSafeInteger(market.week)&&market.week>0&&Number.isSafeInteger(market.playerSold)&&market.playerSold>=0&&rivalIds.every(id=>{
  const firm=market.firms?.[id]
  return firm&&[firm.price,firm.quality,firm.stores,firm.edition,firm.cash,firm.sold].every(n=>Number.isSafeInteger(n)&&n>=0)
   &&firm.stores>=1&&firm.stores<=5&&firm.quality<=100&&firm.price>=75&&firm.price<=240&&typeof firm.campaign==='boolean'
 })
}
