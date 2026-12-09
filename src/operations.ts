import type { Career } from './engine.ts'

export const applicants = {
 aria:{name:'Aria',strength:'Production',dialogue:'I can keep a line moving without rushing quality checks.'},
 jules:{name:'Jules',strength:'Marketing',dialogue:'I like finding out why buyers respond to one pitch and ignore another.'},
 sam:{name:'Sam',strength:'Service',dialogue:'A good returns process can turn a frustrated customer into a regular.'},
 noor:{name:'Noor',strength:'Production',dialogue:'Show me a slow workstation and I’ll work out where time is going.'},
} as const
export type Applicant=keyof typeof applicants
export type Role=typeof applicants[Applicant]['strength']
export type Employee={id:Applicant;role:Role;wage:number;training:number;lead:boolean;resolved?:number}
export type Team={employees:Employee[]}
export const creators={
 sole:{name:'Riley from Sole Report',audience:'Collectors',fee:350,reach:105},
 commute:{name:'Avery from Daily Carry',audience:'Commuters',fee:240,reach:70},
 circle:{name:'Kai from Buyer Circle',audience:'Existing buyers',fee:180,reach:48},
} as const
export type Creator=keyof typeof creators
export type Post={week:number;message:string;product:string;objective:'Awareness'|'Conversion'|'Loyalty';audience:string;reach:number;reactions:number;comment:string;creator?:Creator;fee?:number}

export const people=(game:Career)=>game.team?.employees??[]
export const payroll=(game:Career)=>(game.staff-people(game).length)*225+people(game).reduce((sum,item)=>sum+item.wage,0)
export const teamFit=(game:Career)=>people(game).filter(person=>person.role==='Marketing').reduce((total,person)=>total+3+person.training,0)
export const teamOutput=(game:Career)=>people(game).filter(person=>person.role==='Production').reduce((total,person)=>total+4+person.training,0)
export const teamService=(game:Career)=>people(game).filter(person=>person.role==='Service').length

export function hireApplicant(game:Career,id:Applicant):Career {
 if(!Object.hasOwn(applicants,id)||game.cash<600||game.staff>=4||people(game).some(person=>person.id===id))return game
 return {...game,cash:game.cash-600,staff:game.staff+1,team:{employees:[...people(game),{id,role:applicants[id].strength,wage:225,training:0,lead:false}]}}
}
export function updateEmployee(game:Career,id:Applicant,change:Partial<Pick<Employee,'role'|'wage'>>| 'train'|'promote'):Career{
 const employee=people(game).find(person=>person.id===id)
 if(!employee)return game
 if(change==='train'&&(game.cash<180||employee.training===3)||change==='promote'&&(employee.lead||employee.training<2))return game
 const next:Employee=change==='train'?{...employee,training:employee.training+1}:change==='promote'?{...employee,lead:true,wage:Math.max(employee.wage,300)}:{...employee,...change}
 if(!roles.includes(next.role)||!Number.isSafeInteger(next.wage)||next.wage<200||next.wage>500)return game
 return {...game,cash:game.cash-(change==='train'?180:0),morale:Math.max(0,Math.min(100,game.morale+(change==='train'?3:change==='promote'?5:next.wage>employee.wage?2:next.wage<employee.wage?-2:0))),
  team:{employees:people(game).map(person=>person.id===id?next:person)}}
}
const roles=['Production','Marketing','Service']
export function validTeam(game:Career){
 if(game.team===undefined)return true
 const team=game.team
 return !!team&&Array.isArray(team.employees)&&team.employees.length<=game.staff&&new Set(team.employees.map(person=>person?.id)).size===team.employees.length&&team.employees.every(person=>person&&Object.hasOwn(applicants,person.id)&&roles.includes(person.role)&&Number.isSafeInteger(person.wage)&&person.wage>=200&&person.wage<=500&&Number.isSafeInteger(person.training)&&person.training>=0&&person.training<=3&&typeof person.lead==='boolean'&&(person.resolved===undefined||Number.isSafeInteger(person.resolved)&&person.resolved>0))
}
export function publish(game:Career,post:Pick<Post,'message'|'product'|'objective'|'audience'|'creator'>):Career{
 if(!post.message.trim()||post.message.length>160||!['Awareness','Conversion','Loyalty'].includes(post.objective)||!['Collectors','Commuters','Existing buyers'].includes(post.audience)||game.posts?.some(row=>row.week===game.week))return game
 if(post.creator!==undefined&&!Object.hasOwn(creators,post.creator))return game
 const creator=post.creator?creators[post.creator]:undefined
 const fee=creator?.fee??0
 if(fee>game.cash)return game
 const sponsoredReach=creator?Math.round(creator.reach*(creator.audience===post.audience?1:.45)):0
 const reach=Math.max(8,sponsoredReach+Math.round(game.trust*2+(game.run?.satisfaction??50)+(post.objective==='Awareness'?30:0)+(post.audience==='Existing buyers'?Math.round(game.trust/5):post.audience==='Collectors'?Math.round(game.quality/8):Math.round((180-game.price)/5))))
 const reactions=Math.max(0,Math.floor(reach*(game.quality+game.trust-(game.price-100)/2)/650))
 const comment=game.quality<65?'The design caught my eye. How durable is it?':game.price>160?'Looks good. Is there a lower-cost option?':'I’d like to see this in person.'
 const relevance=Math.min(12,Math.floor(reactions/3)+(post.objective==='Conversion'?2:0))
 return {...game,cash:game.cash-fee,pending:game.pending+relevance,posts:[...(game.posts??[]),{...post,week:game.week,reach,reactions,comment,...(creator?{fee}:{})}]}
}
export function validPosts(value:unknown){
 return value===undefined||Array.isArray(value)&&value.every(post=>post&&[post.message,post.product,post.objective,post.audience,post.comment].every(value=>typeof value==='string'&&value.length<=160)&&[post.week,post.reach,post.reactions].every(Number.isSafeInteger)&&(post.creator===undefined?post.fee===undefined:Object.hasOwn(creators,post.creator)&&post.fee===creators[post.creator as Creator].fee))
}

export function employeeRequest(employee:Employee,game:Career){
 if((employee.resolved??0)>=game.week)return undefined
 if(game.morale<60)return {text:'The team is stretched. Can we spend time on a paid check-in before the next shift?',cost:100,morale:7,training:0}
 if(employee.role!==applicants[employee.id].strength&&employee.training<3)return {text:'I’m taking on unfamiliar work. Can you schedule a skills session with me?',cost:180,morale:4,training:1}
 if(employee.training>=2&&!employee.lead)return {text:'I’m ready to mentor new starters. Could we plan a trial mentoring session?',cost:120,morale:5,training:0}
}
export function resolveEmployeeRequest(game:Career,id:Applicant,approve:boolean):Career{
 const employee=people(game).find(person=>person.id===id)
 if(!employee)return game
 const request=employeeRequest(employee,game)
 if(!request||approve&&game.cash<request.cost)return game
 return {...game,cash:game.cash-(approve?request.cost:0),morale:Math.max(0,Math.min(100,game.morale+(approve?request.morale:-2))),
  team:{employees:people(game).map(person=>person.id===id?{...person,resolved:game.week,training:person.training+(approve?request.training:0)}:person)}}
}
