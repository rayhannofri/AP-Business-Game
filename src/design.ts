import type { Office, Product } from './office.ts'

export const materials = {
 canvas:{label:'Canvas',cost:-8,quality:-3},
 mesh:{label:'Engineered mesh',cost:0,quality:0},
 suede:{label:'Suede',cost:12,quality:5},
} as const
export const packaging = {
 sleeve:{label:'Recycled sleeve',cost:-2,trust:1},
 standard:{label:'Standard box',cost:0,trust:0},
 collector:{label:'Collector box',cost:6,trust:2},
} as const
export const designAudiences=['Collectors','Commuters','Existing buyers'] as const
export type Design={
 name:string;color:string;trim:string;material:keyof typeof materials;packaging:keyof typeof packaging;
 audience:typeof designAudiences[number];release:number
}
export function validDesign(value:unknown):value is Design {
 if(!value||typeof value!=='object')return false
 const design=value as Design
 return typeof design.name==='string'&&design.name.trim().length>0&&design.name.length<=32
  &&[design.color,design.trim].every(color=>typeof color==='string'&&/^#[0-9a-f]{6}$/i.test(color))
  &&Object.hasOwn(materials,design.material)&&Object.hasOwn(packaging,design.packaging)
  &&designAudiences.includes(design.audience)&&Number.isSafeInteger(design.release)&&design.release>=1
}
export const designCost=(base:number,design?:Design)=>base+(design?materials[design.material].cost+packaging[design.packaging].cost:0)
export const productReady=(office:Office,id:Product,week:number)=>office.launched.includes(id)&&(office.designs?.[id]?.release??1)<=week
