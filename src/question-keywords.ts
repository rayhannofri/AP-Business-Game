import { entries, formulas, type Entry, type Formula } from './glossary/data.ts'

export type GlossaryTarget = Entry | Formula
export type KeywordExplanation = { entry: GlossaryTarget; application?: string }
const byTerm = new Map(entries.map(entry=>[entry.term,entry]))
const byFormula = new Map(formulas.map(entry=>[entry.name,entry]))

function lookup(map:Map<string,GlossaryTarget>,name:string,application?:string):KeywordExplanation{
 const entry=map.get(name)
 if(!entry)throw new Error(`Missing glossary entry for ${name}`)
 return {entry,application}
}
export const explainKeyword=(term:string,application?:string)=>lookup(byTerm,term,application)
export const explainFormula=(name:string,application:string)=>lookup(byFormula,name,application)

const scenarioTerms:Record<string,[string,string][]>={
 value:[
  ['Value creation','The custom finish solves a specific buyer request and gives the buyer a reason to pay more.'],
  ['Value capture','The $125 quote leaves $60 per pair above production cost to help cover the setup fee and overhead.'],
  ['Cost','Compare the $65 production cost per pair and the one-time $200 setup fee before quoting.'],
 ],
 advantage:[
  ['Competitive advantage','Reliable fit and quick exchanges give buyers a reason to return even when rivals match the price.'],
  ['Product differentiation','The studio can make its fit and exchange service stand out instead of copying rivals.'],
  ['Competition','Rivals already match the price, which makes competing on price alone less attractive.'],
 ],
 regulation:[
  ['Legal factors','The labeling rule is mandatory. Updating and checking the packaging keeps the next shipment eligible for sale.'],
  ['PESTEL','The rule illustrates the legal category of the external business environment.'],
 ],
 prototype:[
  ['Validation','Test the sample over an hour of actual wear before committing to a large production run.'],
  ['Pain point','The seam rubs after sustained wear, which gives the studio a specific customer problem to test.'],
  ['Prototype','Wearers can test the existing sample before the final design is produced.'],
  ['Minimum viable product (MVP)','A small test needs only the features necessary to measure fit and seam comfort.'],
 ],
 mission:[
  ['Mission statement','The studio’s purpose is to make durable everyday shoes. A new style should still pass its durability tests.'],
  ['Core competencies','The studio can use its existing durability testing expertise on the new design.'],
  ['Core values','Keeping the quality checks puts the studio’s commitment to durability into practice.'],
  ['Vision statement','Consistent quality supports the longer-term ambition of being trusted for everyday shoes.'],
 ],
 disclosure:[
  ['Business ethics','Accurate product information and a practical remedy help buyers make an informed choice.'],
  ['Ethical dilemma','The studio has to weigh protecting the launch against honoring the advertised lace specification.'],
  ['External stakeholder','Customers are affected by the mismatch between the photographed laces and the actual pair.'],
  ['Deceptive marketing and false advertising','Leaving the original photos uncorrected could give buyers an inaccurate impression of what they receive.'],
 ],
 roles:[
  ['Operations','The employee with warehouse experience should own dispatch and check outgoing orders.'],
  ['Accounting','The bookkeeper should continue recording transactions independently of dispatch.'],
  ['Outsourcing','Hiring an outside fulfillment specialist is a valid option, but adds an external dependency.'],
 ],
 supplier:[
  ['Supply chain','Splitting the order changes how goods move from the suppliers to the studio.'],
  ['Logistics','A nearby workshop can supply part of the order quickly while the original shipment remains uncertain.'],
  ['Inventory','A partial restock keeps goods available without tying up the cash needed for a full transfer.'],
  ['Stockout','A second source reduces the risk of being unable to fill orders when the first shipment is late.'],
 ],
 segments:[
  ['Market segmentation','Collectors and commuters can respond differently to the same sneaker, so the campaign treats them as distinct groups.'],
  ['Target customer (target market)','Collectors are the strongest audience for this launch because they already value the current design.'],
  ['Psychographics','Interest in collecting and distinctive silhouettes is a motivation the message can speak to.'],
  ['Customer profile (buyer persona)','A representative collector profile helps the studio choose a design-focused campaign.'],
 ],
 influence:[
  ['Consensus','Verified fit reviews show new shoppers what previous buyers experienced.'],
  ['Consumer behavior','The reviews address sizing uncertainty that can affect a purchase decision.'],
  ['Authority','A fitting specialist offers expert guidance through a different influence principle.'],
  ['Scarcity','A low-stock warning creates urgency, but gives shoppers no information about fit.'],
  ['Reciprocity','A gift can prompt a response in return, but does not resolve sizing uncertainty.'],
 ],
 experiment:[
  ['A/B testing','Randomly show visitors two versions that differ by one element so the studio can isolate its effect.'],
  ['Quantitative data','Compare the number of orders divided by the number of visitors for each page.'],
  ['Qualitative data','Interviews with recent visitors can explain why they hesitated.'],
  ['Sampling bias (selection bias)','Polling existing fans can give an unrepresentative picture of hesitant first-time visitors.'],
 ],
 product:[
  ['Maturity stage','Flattening sales and many similar products indicate a mature trainer.'],
  ['Product life cycle (PLC)','Recognizing the stage helps the studio choose a focused improvement for an established product.'],
  ['Iteration','Test the more durable upper with existing customers and refine it using their feedback.'],
  ['Product differentiation','Improving the upper gives the trainer a meaningful difference in a crowded market.'],
 ],
 prices:[
  ['Competitive pricing (price matching)','The $140 option uses the price of comparable shoes and leaves $75 per pair before overhead.'],
  ['Value-based pricing (value pricing)','The $165 option relies on buyers valuing the design enough to pay a premium.'],
  ['Cost-based pricing (cost-plus pricing)','The $130 option adds a 100% markup to the $65 unit cost.'],
  ['Penetration pricing','The $95 option uses a low introductory price to attract buyers and build market share.'],
  ['Markup','The $65 difference between the $130 price and $65 cost is 100% of cost.'],
  ['Gross profit margin (profit margin in Topic 2.5)','At $140, the $75 difference is about 53.6% of the selling price.'],
 ],
 channels:[
  ['Indirect distribution','A small order through a retailer tests reach in markets the studio does not serve directly.'],
  ['Direct distribution (direct-to-consumer or DTC)','Keeping direct sales preserves control of pricing and access to customer feedback.'],
  ['Place','The decision is about where customers can buy the product and how they get it.'],
  ['Wholesale price','A retailer can expand reach, but its lower buying price reduces what the studio earns per unit.'],
 ],
 promotion:[
  ['Conversion','Visitors reach checkout but hesitate. Clear fit guidance and verified photos address that problem.'],
  ['Marketing funnel','Identify where buyers stop before spending more on promotion.'],
  ['Awareness','The drop is already familiar, so broad awareness ads do not address the main bottleneck.'],
  ['Consideration','Fit guidance and verified photos help shoppers evaluate the sneaker.'],
  ['Loyalty','A referral program draws on current customers and serves a different goal from improving checkout.'],
  ['Social proof','Customer photos give shoppers evidence of how real buyers use the product.'],
 ],
}
export const recallApplication=(term:string)=>Object.values(scenarioTerms).flat().find(([name])=>name===term)?.[1]
export const scenarioKeywords=(id:string)=>scenarioTerms[id].map(([term,application])=>explainKeyword(term,application))

const miniCases:Record<string,{terms:string[];reasons:string[]}>={
 value:{terms:['Value capture','Cost'],reasons:['$90 is the selling price. The calculation still needs to subtract the $60 cost.','$60 is the production cost, not the amount left after the sale.','']},
 advantage:{terms:['Competitive advantage','Product differentiation'],reasons:['','Identical products make comparison on price easier and remove the bakery’s distinction.','Random price changes do not demonstrate the specialist service buyers value.']},
 regulation:{terms:['Legal factors','PESTEL'],reasons:['Social factors concern behavior and norms. Mandatory labeling is a requirement imposed by law.','','Technological factors concern tools or processes, even if new tools help the business comply.']},
 prototype:{terms:['Validation','Pain point','Prototype'],reasons:['Preorders test buying interest but do not measure comfort on a real trip.','','Buying the straps first commits money before testing why the pain occurs.']},
 mission:{terms:['Mission statement','Core competencies'],reasons:['A luxury-only range would stop serving customers looking for affordable bread.','Dropping waste measurement weakens the bakery’s ability to apply its low-waste expertise.','']},
 disclosure:{terms:['Business ethics','External stakeholder','Deceptive marketing and false advertising'],reasons:['Leaving the page unchanged gives customers inaccurate information before they buy.','A full closure is a costly response when buyers could make an informed choice about the delay.','']},
 roles:{terms:['Operations','Accounting'],reasons:['','Accounting records business transactions, while outgoing inspection belongs to the team that handles dispatch.','Sales communicates with buyers, while operations controls the order checks.']},
 supplier:{terms:['Supply chain','Stockout','Inventory'],reasons:['','A larger order from the delayed source still leaves the immediate shortage unresolved.','Cancelling replenishment increases the chance of running out of stock.']},
 segments:{terms:['Market segmentation','Target customer (target market)'],reasons:['A generic ad does not use the evidence about the audience that values the reflective panels.','','The hikers want light weight, which the brand has not demonstrated.']},
 influence:{terms:['Consensus','Scarcity','Reciprocity'],reasons:['Scarcity concerns limited availability. The reviews give evidence of other shoppers’ experiences.','','There is no gift or favor for the shopper to repay.']},
 experiment:{terms:['A/B testing','Quantitative data'],reasons:['Two simultaneous changes prevent the team from isolating the sizing video.','The design team’s opinion does not measure completed orders.','']},
 product:{terms:['Maturity stage','Product life cycle (PLC)'],reasons:['The bottle is already established, so it is past its introduction.','A growth stage normally has rising sales. The sales here have flattened.','']},
 prices:{terms:['Competitive pricing (price matching)','Value-based pricing (value pricing)','Cost-based pricing (cost-plus pricing)'],reasons:['','Positive design comments do not show willingness to pay $120.','A markup on cost sets a cost-based price and does not use the comparable market price.']},
 channels:{terms:['Indirect distribution','Direct distribution (direct-to-consumer or DTC)'],reasons:['','The retail chain resells the stock, so the brand does not sell those units directly to consumers.','The sale concerns how stock reaches customers, not changing the product.']},
 promotion:{terms:['Conversion','Marketing funnel','Awareness','Loyalty'],reasons:['Adding awareness does not resolve the sizing issue for shoppers already at checkout.','','Referrals can bring in other customers, but current shoppers still need clear sizing.']},
}
export const miniCaseKeywords=(id:string,application:string)=>miniCases[id].terms.map(term=>explainKeyword(term,application))
export const miniCaseAlternative=(id:string,choice:number)=>miniCases[id].reasons[choice]

const formulaTerms:Record<string,string[]>={
 'Unit profit / value captured':['Value capture','Profit'],
 'Profit':['Profit'],
 'Fixed cost per unit':['Fixed cost'],
 'Customer acquisition cost (CAC)':['Customer acquisition cost (CAC)'],
 'Customer lifetime value (CLV or LTV)':['Customer lifetime value (CLV or LTV)'],
 'Cashback amount':['Cashback reward'],
 'Percentage markup on cost':['Markup'],
 'Gross profit margin percentage':['Gross profit margin (profit margin in Topic 2.5)'],
 'Cost-based selling price':['Cost-based pricing (cost-plus pricing)','Markup'],
 'Acceptable price range (Van Westendorp)':['Point of marginal cheapness (PMC)','Point of marginal expensiveness (PME)'],
}
export function calculationKeywords(name:string,application:string){
 const keywords=formulaTerms[name].map(term=>explainKeyword(term,application))
 if(!keywords.some(keyword=>'term' in keyword.entry&&keyword.entry.term===name))keywords.push(explainFormula(name,application))
 return keywords
}
