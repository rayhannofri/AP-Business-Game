import { hasWardrobe } from './outfits.ts'
import { venues } from './concert.ts'
import { businessStage } from './business-story.ts'
import { branchOverhead, capacity, overhead, unitCost, type Career } from './engine.ts'
import { audiences, channels, inventoryCosts, officeOf, stockByProduct, type Ad } from './office.ts'

export const districts = [
 {id:'foundry', name:'Foundry Row', stage:1, skyline:'#5d546d'},
 {id:'music', name:'Music Quarter', stage:1, skyline:'#62547d'},
 {id:'market', name:'Market Square', stage:1, skyline:'#96745e'},
 {id:'expo', name:'Expo Quarter', stage:2, skyline:'#635986'},
 {id:'corporate', name:'Glass Mile', stage:3, skyline:'#4e7d85'},
] as const
export type District = typeof districts[number]['id']

export const locations = {
 studio:{name:'Your studio',district:'foundry',color:'#ca9674',sign:'STUDIO'},
 warehouse:{name:'Foundry Supply',district:'foundry',color:'#a79b6b',sign:'SUPPLY'},
 bank:{name:'First City Bank',district:'foundry',color:'#8bb5a3',sign:'BANK'},
 venue:{name:'The Underpass',district:'foundry',color:'#d383ac',sign:'LIVE MUSIC'},
 hall:{name:venues.hall.name,district:'music',color:'#d69a73',sign:venues.hall.sign},
 theater:{name:venues.theater.name,district:'music',color:'#ad8bc7',sign:venues.theater.sign},
 floating:{name:venues.floating.name,district:'music',color:'#da8351',sign:venues.floating.sign},
 globe:{name:venues.globe.name,district:'music',color:'#7da9d4',sign:venues.globe.sign},
 rival:{name:'Apex Outfitters',district:'market',color:'#d49f63',sign:'APEX'},
 shopping:{name:'Market Arcade',district:'market',color:'#bfa1d4',sign:'MARKET'},
 agency:{name:'Beacon Advertising',district:'market',color:'#f0a69d',sign:'BEACON'},
 properties:{name:'City Properties',district:'market',color:'#9fbc8d',sign:'PROPERTY'},
 convention:{name:'Exhibition Hall',district:'expo',color:'#b09ad4',sign:'EXHIBITION'},
 corporate:{name:'Glass Mile Offices',district:'corporate',color:'#99c6c9',sign:'HEAD OFFICE'},
} as const satisfies Record<string,{name:string;district:District;color:string;sign:string}>
export type Location = keyof typeof locations
type Transaction = {kind:CityAction['type'];week:number;cash:number;quantity?:number}
export type CitySave = {debt:number;branch:boolean;ownedAnnex?:true;invested?:true;transactions:Transaction[]}
export type CityAction =
 | {type:'borrow'|'repay'|'expand'|'exhibit'|'branch'|'benchmark'|'investment'|'purchase'}
 | {type:'stock';quantity:number}
 | {type:'campaign';ad:Ad}

const blank:CitySave={debt:0,branch:false,transactions:[]}
export const cityOf=(game:Career)=>game.city??blank
export const credit={cash:2400,repayment:2640} as const
export const cityPrices={expand:2800,exhibit:420,branch:5800} as const
export const unlocked=(game:Career,district:District)=>district==='music'?hasWardrobe(game):businessStage(game)>=(districts.find(item=>item.id===district)?.stage??Infinity)

export function cityAction(game:Career,action:CityAction):Career {
 const city=cityOf(game)
 if(game.run?.studyOnly||game.learning?.pending||game.run&&game.run.phase!=='decision'&&!game.expansion?.endless)return game
 const office=officeOf(game)
 const used=(type:Transaction['kind'])=>city.transactions.some(item=>item.kind===type&&item.week===game.week)
 const record=(cash:number, changes:Partial<Career>={}, changesToCity:Partial<CitySave>={},quantity?:number):Career=>{
  if(cash<0&&game.cash+cash<0)return game
  return {...game,...changes,cash:game.cash+cash,city:{...city,...changesToCity,transactions:[
   ...city.transactions,{kind:action.type,week:game.week,cash,...(quantity===undefined?{}:{quantity})},
  ]}}
 }
 switch(action.type){
  case 'borrow':
   return city.debt||used('borrow')?game:record(credit.cash,{}, {debt:credit.repayment})
  case 'repay': {
   const payment=Math.min(Math.max(0,game.cash),city.debt,1000)
   return payment?record(-payment,{}, {debt:city.debt-payment}):game
  }
  case 'stock': {
   const quantity=action.quantity
   if(!Number.isSafeInteger(quantity)||quantity<1||quantity>Math.min(30,capacity(game)-game.stock))return game
   const product=game.run?office.product:'runner'
   const inventory=stockByProduct(game)
   const costs=inventoryCosts(game,unitCost)
   return record(-quantity*unitCost,{stock:game.stock+quantity,office:{...office,inventory:{...inventory,[product]:inventory[product]+quantity},stockCosts:{...costs,[product]:costs[product]+quantity*unitCost}}},{},quantity)
  }
  case 'benchmark':
   return used('benchmark')?game:record(0,{pending:game.pending+4})
  case 'campaign': {
   const ad=action.ad
   if(!game.run&&game.mode!=='sandbox'||office.planned||!channels.includes(ad.channel)||!audiences.includes(ad.audience)||!office.launched.includes(ad.product)||!Number.isSafeInteger(ad.budget)||ad.budget<1||
      ad.budget>Math.min(2000,game.cash)||!ad.cta.trim()||ad.cta.length>70)return game
   return record(0,{office:{...office,planned:ad}})
  }
  case 'investment':
   return city.invested||city.debt||!unlocked(game,'corporate')?game:record(5000,{}, {debt:5500,invested:true})
  case 'purchase':
   return city.ownedAnnex||businessStage(game)<2?game:record(game.expanded?-2400:-5200,{expanded:true},{ownedAnnex:true})
  case 'expand':
   return game.expanded||businessStage(game)<2?game:record(-cityPrices.expand,{expanded:true})
  case 'exhibit':
   return !unlocked(game,'expo')||used('exhibit')?game:record(-cityPrices.exhibit,{pending:game.pending+15,trust:Math.min(100,game.trust+2)})
  case 'branch':
   return city.branch||!unlocked(game,'corporate')||game.cash<cityPrices.branch+overhead(game)+branchOverhead
    ?game:record(-cityPrices.branch,{}, {branch:true})
 }
}

const kinds=new Set(['borrow','repay','stock','benchmark','campaign','expand','exhibit','branch','purchase','investment'])
export function validCity(value:unknown):boolean{
 if(value===undefined)return true
 if(!value||typeof value!=='object')return false
 const city=value as CitySave
 return Number.isSafeInteger(city.debt)&&city.debt>=0&&city.debt<=(city.invested?5500:credit.repayment)
  &&(city.ownedAnnex===undefined||city.ownedAnnex===true)&&(city.invested===undefined||city.invested===true)&&typeof city.branch==='boolean'&&Array.isArray(city.transactions)
  &&city.transactions.every(tx=>tx&&kinds.has(tx.kind)&&Number.isSafeInteger(tx.week)&&tx.week>=1
   &&Number.isSafeInteger(tx.cash)&&(tx.quantity===undefined||Number.isSafeInteger(tx.quantity)&&tx.quantity>0&&tx.quantity<=30))
}
