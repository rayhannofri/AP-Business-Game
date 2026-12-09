import { marketWeek, rivalPressure, tradeMarket, type RivalMarket } from './market.ts'
import { payroll, teamFit, teamOutput, teamService, type Team, type Post } from './operations.ts'
import type { Expansion } from './expansion.ts'
import { designCost, materials, packaging, productReady } from './design.ts'
import type { CitySave } from './city.ts'
import type { Concert } from './concert.ts'
import { scenarios, type Topic, type Scenario } from './curriculum.ts'

import { inventoryCosts, stockByProduct, type Office } from './office.ts'
import type { Study } from './study.ts'
import type { Run } from './campaign.ts'
import type { Learning } from './lessons.ts'

export type Mode = 'career' | 'unit1' | 'unit2' | 'sandbox'
export type Difficulty = 'Learning' | 'Standard' | 'Expert'
export type ItemKind = 'shelf' | 'machine' | 'plant' | 'lamp' | 'research' | 'register' | 'sign' | 'workbench' | 'storage'
export const furniture = {
 shelf:{ name:'Stock shelf', cost:480, benefit:'+40 storage', color:'#dc9d64' },
 machine:{ name:'Stitch station', cost:780, benefit:'+20 production per week', color:'#e19b68' },
 plant:{ name:'Rubber plant', cost:125, benefit:'+2 team morale', color:'#739a66' },
 lamp:{ name:'Studio lamp', cost:220, benefit:'Warm task lighting', color:'#f1c56e' },
 register:{name:'Checkout register',cost:420,benefit:'+3 campaign relevance',color:'#baa98d'},
 sign:{name:'Store sign',cost:375,benefit:'+12 weekly reach',color:'#e7b16d'},
 workbench:{name:'Employee workstation',cost:560,benefit:'+8 weekly production',color:'#82a593'},
 storage:{name:'Stockroom cabinet',cost:620,benefit:'+55 storage',color:'#af916f'},
 research:{ name:'Research desk', cost:650, benefit:'+8 campaign relevance', color:'#78a8aa' },
}
export type Item = { id:number; kind:ItemKind; x:number; z:number; turn:number; stored?:boolean }
export type Ledger = { revenue:number; cogs:number; overhead:number; marketing:number; production:number; profit:number; sold:number; made:number; startCash:number; endCash:number; price:number; reach:number; consideration:number; loyal:number; acquired:number; unfilled?:number; unitProductionCost?:number; product?:import('./office.ts').Product; launch?:boolean; launchName?:string; remainingStock?:number }
export interface Career {
 name:string; mode:Mode; difficulty:Difficulty; week:number; index:number; cash:number; stock:number; trust:number; quality:number; pending:number; price:number; morale:number;
 items:Item[]; nextId:number; history:Ledger[]; mastery:Partial<Record<Topic,{ applied:number; attempts:number }>>; last:string; expanded:boolean; staff:number; wall:string; floor:string; frq?:string; learning?:Learning; run?:Run; study?:Study; office?:Office; concerts?:Concert[]; city?:CitySave; expansion?:Expansion; team?:Team; posts?:Post[]; rivalMarket?:RivalMarket
}
export const unitCost = 65
export const newCareer = (mode:Mode, difficulty:Difficulty, name:string):Career => ({
 name:name.trim() || 'Yeezy',mode,difficulty,week:1,index:0,cash:mode==='unit2'?10400:8400,stock:mode==='unit2'?28:16,trust:68,quality:66,pending:0,price:140,morale:75,
 items:[],nextId:1,history:[],mastery:{},last:'',expanded:false,staff:0,wall:'#566d63',floor:'#a87853'
})
export const campaign = (mode:Mode) => scenarios.filter(s => mode==='unit1' ? s.topic.startsWith('1') : mode==='unit2' ? s.topic.startsWith('2') : true)
export const current = (s:Career) => campaign(s.mode)[s.mode==='sandbox'||s.expansion?.endless?s.index%scenarios.length:s.index]
export const count = (s:Career, kind:ItemKind) => s.items.filter(i=>i.kind===kind&&!i.stored).length
export const capacity = (s:Career) => (s.expanded?170:100)+40*count(s,'shelf')+55*count(s,'storage')
export const level = (s:Career) => Math.min(5, 1+Math.floor(s.history.reduce((sum,l)=>sum+Math.max(0,l.profit),0)/2200))
export const branchOverhead=450
export const branchReach=26
export const overhead = (s:Career) => ({Learning:360, Standard:520, Expert:620}[s.difficulty])+payroll(s)+(s.expanded&&!s.city?.ownedAnnex?240:0)+(s.city?.branch?branchOverhead:0)+(s.expansion?.branches??0)*branchOverhead
export const status = (s:Career) => s.cash<0 && s.cash+s.stock*40<overhead(s) ? 'failed' : s.cash<overhead(s) ? 'at risk' : 'open'
const clamp = (n:number) => Math.max(0,Math.min(100,n))
export function trade(s:Career, option:number, scene=current(s) as Scenario|undefined):Career {
 const pick=scene?.choices[option]
 if (status(s)==='failed' || (scene && !pick)) return s
 const c=pick?.change ?? {batch:38}
 const office=s.run||s.mode==='sandbox'?s.office:undefined
 const product=office?(productReady(office,office.product,s.week)?office.product:office.launched.find(id=>productReady(office,id,s.week))??'runner'):'runner'
 const plannedProduct=office?.product===product
 const design=office?.designs?.[product]
 const market=marketWeek(s)
 const cost=designCost(unitCost,design)+(market?.cost??0)
 const stockCosts=inventoryCosts(s,unitCost)
 const launch=Boolean(design&&!office?.sales.some(row=>row.product===product&&(row.made>0||row.sold>0)))
 const stock=stockByProduct(s)
 const currentStock=office?stock[product]:s.stock
 const price=c.price ?? (plannedProduct?office?.price:undefined) ?? s.price
 const baseSpend=s.run?Math.min(c.spend??0,Math.max(0,s.cash)):c.spend??0
 const ad=office?.planned?.product===product?office.planned:undefined
 const adSpend=ad?Math.min(ad.budget,Math.max(0,s.cash-baseSpend-overhead(s))):0
 const marketing=baseSpend+adSpend
 const channelRate=ad?.channel==='Social video'?.47:ad?.channel==='Email'?.27:.34
 const extraReach=Math.floor(adSpend*channelRate)
 const audienceFit=ad?(ad.audience==='Existing buyers'&&ad.channel==='Email'||ad.audience==='Collectors'&&ad.channel==='Social video'||ad.audience==='Commuters'&&ad.channel==='Retail display'?12:4):0
 const researchFit=office?.research?.week===s.week?(office.research.sample==='Target buyers'?6:1):0
 const productionBudget=Math.max(0,s.cash-overhead(s)-marketing)
 const made=Math.max(0,Math.min((plannedProduct?office?.quantity:undefined)??c.batch??0, 64+s.staff*14+teamOutput(s)+20*count(s,'machine')+8*count(s,'workbench'),capacity(s)-s.stock,Math.floor(productionBudget/cost)))
 if(marketing>Math.max(0,s.cash))return s
 const quality=clamp(s.quality+(c.quality??0))
 const productQuality=clamp(quality+(design?materials[design.material].quality:0))
 const trust=clamp(s.trust+(c.trust??0)+teamService(s)+(launch&&design?packaging[design.packaging].trust:0))
 const reach=140+Math.floor(trust/3)+(c.reach??0)+(s.run?.demand??0)+extraReach+(s.city?.branch?branchReach:0)+(s.expansion?.branches??0)*branchReach+(market?.reach??0)+12*count(s,'sign')-rivalPressure(s)
 const designFit=design?(design.audience===(ad?.audience??(product==='trail'?'Commuters':product==='court'?'Collectors':'Existing buyers'))?9:2):0
 const fit=clamp(25+designFit+teamFit(s)+(c.fit??0)+s.pending+count(s,'research')*8+audienceFit+researchFit+3*count(s,'register'))
 const consideration=Math.round(reach*(.20+fit/135))
 const appeal=Math.max(.12,.57+(productQuality+trust-130)/340-(price-140)/245-(s.difficulty==='Expert'?.09:0))
 const orders=Math.max(0,Math.round(consideration*appeal))
 const sold=Math.min(currentStock+made,orders)
 const loyal=Math.floor(sold*(quality+trust)/240 * (s.run?Math.max(.64,1-Math.max(0,price-145)/180):1))
 const acquired=sold-Math.min(sold,s.history.at(-1)?.loyal??0)
 const revenue=sold*price
 const production=made*cost
 const stockValue=stockCosts[product]+production
 const cogs=sold?Math.round(stockValue*sold/(currentStock+made)):0
 const fixed=overhead(s)
 const cash=s.cash+revenue-production-fixed-marketing
 const ledger={revenue,cogs,overhead:fixed,marketing,production,profit:revenue-cogs-fixed-marketing,sold,made,startCash:s.cash,endCash:cash,price,reach,consideration,loyal,acquired,...(design||market?{unitProductionCost:cost,product,launch:launch&&made+sold>0,...(launch&&design?{launchName:design.name,remainingStock:currentStock+made-sold}:{})}:{}),...(s.run?{unfilled:orders-sold}:{})}
 const baselineFit=clamp(fit-audienceFit)
 const baselineOrders=Math.round((reach-extraReach)*(.20+baselineFit/135)*appeal)
 const adSales=adSpend?Math.max(0,sold-Math.min(currentStock+made,baselineOrders)):0
 const nextOffice=office&&{...office,quantity:plannedProduct?undefined:office.quantity,stockCosts:{...stockCosts,[product]:stockValue-cogs},planned:ad?undefined:office.planned,inventory:{...stock,[product]:currentStock+made-sold},
  ads:ad?[...office.ads,{week:s.week,plan:ad,spend:adSpend,reach:extraReach,sales:adSales,acquired:Math.min(adSales,acquired)}]:office.ads,
  sales:[...office.sales,{week:s.week,product,sold,made,revenue}]}
 const prior=scene && s.mastery[scene.topic]
 return {...s,...(nextOffice?{office:nextOffice}:{}),week:s.week+(s.run&&!s.expansion?.endless?0:1),index:s.index+(scene?1:0),price,cash,stock:s.stock+made-sold,quality,trust,pending:c.delayed??0,
  mastery:scene?{...s.mastery,[scene.topic]:{applied:(prior?.applied??0)+(c.evidence?1:0),attempts:(prior?.attempts??0)+1}}:s.mastery,
  rivalMarket:tradeMarket(s,sold),history:[...s.history,ledger],last:pick?.note??'The studio fulfilled this week’s orders at the current price.'}
}
const fixtures = new Set(['1,0','2,0','3,0','5,0','6,0','0,2','0,3','0,4','1,4','6,3','6,4','3,3','4,3','3,4','4,4'])
export function canPlace(s:Career,x:number,z:number,id?:number) {
 return Number.isInteger(x)&&Number.isInteger(z)&&x>=0&&z>=0&&x<(s.expanded?9:7)&&z<6&&!fixtures.has(x+','+z)&&!s.items.some(i=>i.id!==id&&!i.stored&&i.x===x&&i.z===z)
}
export function place(s:Career,kind:ItemKind,x:number,z:number,turn:number,id?:number):Career {
 if(!canPlace(s,x,z,id))return s
 const item=s.items.find(i=>i.id===id)
 if(item) return {...s,items:s.items.map(i=>i.id===id?{...i,x,z,turn,stored:false}:i)}
 const cost=furniture[kind].cost
 if(s.cash<cost)return s
 return {...s,cash:s.cash-cost,nextId:s.nextId+1,morale:clamp(s.morale+(kind==='plant'?2:0)),items:[...s.items,{id:s.nextId,kind,x,z,turn}]}
}
