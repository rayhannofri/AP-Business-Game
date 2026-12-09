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
export function competitorSnapshot(id:keyof typeof rivals,week:number){
 const firm=rivals[id]
 const index=Object.keys(rivals).indexOf(id)
 const cycle=(week+index*2)%6
 const campaign=cycle===0||cycle===1
 const launched=cycle===2
 return {...firm,price:firm.price+(cycle-2)*4,product:firm.product+(launched?' II':''),
  quality:Math.min(94,65+index*4+Math.floor(week/3)*2),stores:1+Math.floor((week+index)/5),campaign,
  buyerInterest:36+index*5+(campaign?15:0)+(launched?12:0)}
}
export function rivalPressure(game:Career){
 return marketWeek(game)?Math.round(Object.keys(rivals).reduce((total,id)=>total+(competitorSnapshot(id as keyof typeof rivals,game.week).campaign?4:0),0)):0
}
