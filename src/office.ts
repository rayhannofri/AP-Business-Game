import { validDesign, type Design } from './design.ts'
import type { Career } from './engine.ts'
export const products={runner:{name:'Studio Runner',color:'#ddb681'},trail:{name:'Trail Form',color:'#729487'},court:{name:'Court Low',color:'#c27d78'}} as const
export type Product=keyof typeof products
export const channels=['Social video','Email','Retail display'] as const
export const audiences=['Collectors','Commuters','Existing buyers'] as const
export const methods=['Survey','Focus group','Observation','A/B test'] as const
export type Ad={product:Product;budget:number;channel:typeof channels[number];audience:typeof audiences[number];cta:string}
type Research={method:typeof methods[number];sample:'Target buyers'|'Existing followers';week:number}
export type Office={
 designs?:Partial<Record<Product,Design>>; stockCosts?:Record<Product,number>;
 product:Product;price?:number;quantity?:number;inventory?:Record<Product,number>;launched:Product[];planned?:Ad;
 research?:Research;competitor?:string;ads:{week:number;plan:Ad;spend:number;reach:number;sales:number;acquired:number}[];
 sales:{week:number;product:Product;sold:number;made:number;revenue:number}[]
}
export const officeOf=(game:Career):Office=>game.office??{product:'runner',launched:['runner'],ads:[],sales:[]}
export const stockByProduct=(g:Career):Record<Product,number>=>{
 const counts=g.office?.inventory
 if(!counts)return {runner:g.stock,trail:0,court:0}
 const named=counts.runner+counts.trail+counts.court
 if(named===g.stock)return counts
 // Apply aggregate liquidation or older operations without creating inventory.
 if(!g.stock)return {runner:0,trail:0,court:0}
 return {runner:g.stock,trail:0,court:0}
}
export const productName=(office:Office,id:Product)=>office.designs?.[id]?.name??products[id].name
export function inventoryCosts(game:Career,base:number){
 const stored=game.office?.stockCosts
 if(stored&&game.office?.inventory&&Object.keys(products).every(id=>game.office!.inventory![id as Product]===stockByProduct(game)[id as Product]))return stored
 const counts=stockByProduct(game)
 return {runner:counts.runner*base,trail:counts.trail*base,court:counts.court*base}
}
export const validOffice=(value:unknown):boolean=>{
 if(value===undefined)return true
 if(!value||typeof value!=='object')return false
 const x=value as Office
 const isProduct=(v:unknown)=>typeof v==='string'&&Object.hasOwn(products,v)
 const fixed=(v:unknown,max:number)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=max
 const ad=(c:Ad)=>c&&isProduct(c.product)&&fixed(c.budget,2000)&&channels.includes(c.channel)&&audiences.includes(c.audience)&&typeof c.cta==='string'&&c.cta.length<=70
 return isProduct(x.product)&&Array.isArray(x.launched)&&x.launched.every(isProduct)&&x.launched.includes(x.product)
  && (x.price===undefined||fixed(x.price,300)&&x.price>=70)&&(x.quantity===undefined||fixed(x.quantity,140))
  && (x.designs===undefined||x.designs!==null&&typeof x.designs==='object'&&!Array.isArray(x.designs)&&Object.entries(x.designs).every(([id,value])=>isProduct(id)&&validDesign(value)))
  && (x.stockCosts===undefined||Object.keys(products).every(k=>fixed(x.stockCosts?.[k as Product],2_000_000)))
  && (x.inventory===undefined||Object.keys(products).every(k=>fixed(x.inventory?.[k as Product],10000)))
  && (!x.planned||ad(x.planned))&&Array.isArray(x.ads)&&x.ads.every(r=>r&&ad(r.plan)&&[r.week,r.spend,r.reach,r.sales,r.acquired].every(Number.isFinite))
  && Array.isArray(x.sales)&&x.sales.every(r=>r&&isProduct(r.product)&&[r.week,r.sold,r.made,r.revenue].every(Number.isFinite))
  && (!x.research||methods.includes(x.research.method)&&['Target buyers','Existing followers'].includes(x.research.sample)&&Number.isSafeInteger(x.research.week))
  && (x.competitor===undefined||['Nike','Adidas','New Balance'].includes(x.competitor))
}
