import { businessStage, recovered } from './business-story.ts'
import { cityOf } from './city.ts'
import { outcome, valuation } from './campaign.ts'
import { newCareer, type Career, type Difficulty } from './engine.ts'
import { assessmentTotal } from './assessments.ts'
import { studyProgress, missingTopic, type Study } from './study.ts'

export const paths=['story','endless','recovery','plus'] as const
export type Path=typeof paths[number]
export const pathNames={story:'Story Mode',endless:'Endless Mode',recovery:'Recovery Mode',plus:'New Game Plus'} as const

export const achievements={
 sale:['The Beginning','Make your first sale.','◇'],
 employee:['First Employee','Hire your first employee.','♟'],
 profit:['From Nothing','Earn $10,000 in cumulative trading profit.','▤'],
 viral:['Going Viral','Gain 20 incremental sales from a single ad.','✦'],
 recovery:['Against All Odds','Recover after a loss leaves less cash than a week of overhead.','⤴'],
 stores:['Business Empire','Open five stores.','▦'],
 mogul:['The Mogul','Reach a $1 million modeled valuation.','◆'],
 academic:['Academic Weapon','Master every keyword in a unit.','▣'],
 pitch:['Perfect Pitch','Self-mark full credit on a written assessment.','★'],
 graduation:['Graduation','Complete both units’ curriculum and written assessments.','▨'],
} as const
export type Achievement=keyof typeof achievements
type Archive={name:string;week:number;valuation:number}
export type Expansion={path?:Path;endless?:true;achievements?:Achievement[];priorStudy?:Study;archive?:Archive[];branches?:number}

export function hasGraduated(game:Career){
 return !missingTopic(game,'1')&&!missingTopic(game,'2')&&Boolean(game.run?.cases['1']&&game.run?.cases['2'])
}
export function collectibleAwards(game:Career):Achievement[]{
 const score=game.run?.cases
 const matches:Record<Achievement,boolean>={
  sale:game.history.some(row=>row.sold>0),
  employee:game.staff>0,
  profit:game.history.reduce((sum,row)=>sum+row.profit,0)>=10000,
  viral:Boolean(game.office?.ads.some(ad=>ad.sales>=20)),
  recovery:recovered(game),
  stores:1+Number(cityOf(game).branch)+(game.expansion?.branches??0)>=5,
  mogul:valuation(game)>=1_000_000,
  academic:(['1','2'] as const).some(unit=>{const progress=studyProgress(game,unit);return progress.words>0&&progress.mastered.length===progress.words}),
  pitch:(['1','2'] as const).some(unit=>score?.[unit]?.score===(score?.[unit]?.format===2?assessmentTotal(unit):4)),
  graduation:hasGraduated(game),
 }
 return (Object.keys(matches) as Achievement[]).filter(id=>matches[id])
}
export function recordAchievements(game:Career):Career {
 const already=game.expansion?.achievements??[]
 const awards=[...new Set([...already,...collectibleAwards(game)])]
 return awards.length===already.length?game:{...game,expansion:{...game.expansion,achievements:awards}}
}
export const startPath=(path:Path,difficulty:Difficulty,company='Yeezy'):Career=>{
 const game=newCareer('career',difficulty,company)
 return {...game,expansion:{path},...(path==='recovery'?{cash:900,stock:7,trust:48,quality:54,morale:47,city:{debt:2200,branch:false,transactions:[]}}:{})}
}
export function newGamePlus(prior:Career,difficulty:Difficulty,company:string):Career {
 return {...startPath('plus',difficulty,company),expansion:{path:'plus',
  achievements:[...new Set([...(prior.expansion?.achievements??[]),...collectibleAwards(prior)])],
  priorStudy:{...prior.expansion?.priorStudy,...prior.study},
  archive:[...(prior.expansion?.archive??[]),{name:prior.name,week:prior.week,valuation:valuation(prior)}],
 }}
}
export function startEndless(game:Career):Career {
 if(game.run?.unit!=='2'||game.run.phase!=='ending'||!hasGraduated(game)||outcome(game)==='failed'||game.expansion?.endless)return game
 return {...game,week:game.week+1,expansion:{...game.expansion,endless:true}}
}
export function buyBranch(game:Career):Career {
 const count=game.expansion?.branches??0
 const cost=7000+count*2000
 if(!game.expansion?.endless||!cityOf(game).branch||businessStage(game)<3||count>=3||game.cash<cost)return game
 return {...game,cash:game.cash-cost,expansion:{...game.expansion,branches:count+1}}
}
export function validExpansion(value:unknown,validStudy:(value:unknown)=>boolean):boolean {
 if(value===undefined)return true
 if(!value||typeof value!=='object')return false
 const e=value as Expansion
 return (e.path===undefined||paths.includes(e.path))&&(e.endless===undefined||e.endless===true)
  &&(e.achievements===undefined||Array.isArray(e.achievements)&&e.achievements.every(id=>Object.hasOwn(achievements,id)))
  &&(e.branches===undefined||Number.isInteger(e.branches)&&e.branches>=0&&e.branches<=3)
  &&validStudy(e.priorStudy)&&(e.archive===undefined||Array.isArray(e.archive)&&e.archive.every(a=>a&&typeof a.name==='string'&&Number.isSafeInteger(a.week)&&Number.isFinite(a.valuation)))
}
