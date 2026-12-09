import { scenarios, type Scenario } from './curriculum.ts'
import { additionalLessons, additionalScenarios } from './campaign-content.ts'
import type { Career } from './engine.ts'

type Rating = 'best' | 'reasonable' | 'poor'
type Explanation = { rating: Rating; why: string }
type Practice = {
 prompt: string
 options: [string,string,string]
 answer: 0|1|2
 why: string
}
type Lesson = { priority:string; terms:string[]; source:string; answers:[Explanation,Explanation,Explanation,Explanation]; practice:Practice }

const best=(why:string):Explanation=>({rating:'best',why})
const fair=(why:string):Explanation=>({rating:'reasonable',why})
const poor=(why:string):Explanation=>({rating:'poor',why})

export const lessons:Record<string,Lesson> = {
 ...additionalLessons as Record<string,Lesson>,
 prototype:{
  priority:'Find out whether the seam causes discomfort during wear before committing to a full run.',
  terms:['Customer pain point','Validation','Prototype','Minimum viable product'],
  source:'Topic 1.4 · How Do Business Ideas Originate? (student slides)',
  answers:[
   best('The studio already has a prototype and a specific pain point to investigate. A small wear test observes the seam under real use, gathers feedback, and limits the capital at risk before the studio scales production.'),
   poor('A full run commits inventory before validating the fit. It can fill more early orders, but large sales numbers would still leave the studio without targeted evidence about the seam and could leave it holding flawed stock.'),
   fair('Preorders test whether people will commit to buying and reduce inventory exposure. A paid order signals demand, while a wear test gives more direct evidence about comfort after an hour.'),
   fair('A redesign can improve comfort if the team knows how to fix the seam. Paying for a redesign before testing assumes the seam is the source of the problem and delays evidence from wearers.'),
  ],
  practice:{
   prompt:'A sample messenger bag looks sturdy, but one commuter reports shoulder pain after carrying a laptop. Which first step would best validate that pain point?',
   options:['Open nationwide preorders for the current bag.','Give a small group of commuters prototypes and record strap comfort after their usual trips.','Order padded straps for every bag before gathering more feedback.'],
   answer:1,why:'Observing the target customer using a prototype in the actual setting tests the pain point directly before the studio commits to a design or full production run.',
  },
 },
 supplier:{
  priority:'Keep orders moving this week while limiting exposure to another late shipment and preserving cash.',
  terms:['Supply chain','Logistics','Lead time','Inventory management','Stockout'],
  source:'Topic 1.8 · Supply Chains (student slides)',
  answers:[
   best('Putting a small order with the local workshop makes some stock available quickly. Keeping part of the order with the existing supplier limits the higher sourcing expense and avoids putting all inventory at risk with a single shipment.'),
   poor('A larger order can lower the quoted cost per unit, but it ties up more cash with the supplier that already missed a delivery. A lower quote does little for orders the studio cannot fill on time.'),
   fair('Selling existing inventory preserves cash and could work if it covers demand until the next delivery. The missed shipment makes that timing uncertain, so relying on existing stock carries a greater stockout risk.'),
   fair('Moving the whole order locally is reasonable if fast delivery matters more than cost. A full switch commits more money to an unfamiliar source before the studio has established its reliability.'),
  ],
  practice:{
   prompt:'A bottling supplier may miss its next delivery. A nearby supplier can cover half a normal order at a higher price. What best balances availability and sourcing cost?',
   options:['Place a short-term order locally and retain a smaller order with the usual supplier.','Double the usual supplier order immediately to secure the lowest quote.','Cancel all replenishment until the remote supplier confirms delivery.'],
   answer:0,why:'Splitting the order covers part of near-term demand and limits the amount purchased at the higher price, reducing the chance that a single late shipment causes a stockout.',
  },
 },
 disclosure:{
  priority:'Give buyers accurate information while keeping the launch viable and honoring the advertised specification.',
  terms:['Business ethics','Transparency','External stakeholders','Customer trust'],
  source:'Topic 1.6 · Business Ethics (student slides)',
  answers:[
   best('Buyers are external stakeholders who need accurate information. Clear disclosure lets them make an informed purchase, and offering replacement laces addresses the original promise without pausing every sale.'),
   fair('Reworking before sale fulfills the promise and is especially appropriate when differences cannot safely be corrected after purchase. Here, replacement laces are a practical remedy and a full pause delays more orders.'),
   fair('A separate listing can transparently offer buyers a different specification. It creates a second product to communicate and does less for shoppers who expected the advertised reinforced laces.'),
   poor('Keeping a listing that shows a different specification withholds information the buyer needs. Preserving the launch date this way puts sales ahead of transparency and risks customer trust.'),
  ],
  practice:{
   prompt:'A batch of camera bags lacks the detachable strap shown on the order page. The strap can be added by the buyer when it arrives next week. How should the seller preserve the launch and customers’ ability to choose?',
   options:['Leave the page unchanged until customers complain.','Close sales entirely until next month even though the straps arrive next week.','Update the page now, offer the strap at no charge, and let buyers choose whether to wait.'],
   answer:2,why:'Transparency gives buyers an informed choice. A specific remedy protects the advertised promise while letting customers decide whether the delay is acceptable.',
  },
 },
 segments:{
  priority:'Use this launch to reach one proven audience with a message about a benefit the current shoe already delivers.',
  terms:['Market segmentation','Target market','Psychographics','Buyer persona'],
  source:'Topic 2.1 · Marketing to Customers (student slides) and Unit 2 Checkpoint 1',
  answers:[
   best('Collectors share an interest in distinctive design, a psychographic trait. The studio already knows they like this silhouette, so a design story matches demonstrated interest and makes focused use of one campaign.'),
   fair('Commuters are a plausible segment and wear-test results can make a comfort claim credible. The scenario gives clearer evidence of collectors’ interest in this particular shoe than of commuters’ willingness to buy it.'),
   poor('Broad advertising can buy more awareness, but a single generic message ignores the different reasons the two segments buy. With limited stock, reaching more unrelated shoppers is a weaker goal than attracting likely buyers.'),
   fair('Interviewing both segments could sharpen buyer personas and reduce uncertainty for the next campaign. It uses this limited launch window for research when the studio already has enough evidence for one focused message.'),
  ],
  practice:{
   prompt:'A small rainwear brand can run one launch ad. Urban cyclists praised its bright reflective panels. Hikers said they mostly wanted a lighter jacket. Which ad best matches a demonstrated benefit?',
   options:['Run a generic apparel ad aimed at everyone.','Show urban cyclists how the reflective panels stand out on an evening ride.','Sell hikers on an ultralight design without checking the jacket’s weight.'],
   answer:1,why:'Target the segment that already values the product’s demonstrated feature. The message matches a specific motivation instead of making an unverified claim for another segment.',
  },
 },
 prices:{
  priority:'Set a defensible launch price using the strongest price evidence available while leaving room to cover overhead.',
  terms:['Competitive pricing','Value-based pricing','Cost-based pricing','Penetration pricing','Markup','Gross margin'],
  source:'Topic 2.5 · Price (student slides and pricing strategies worksheet) and Unit 2 Checkpoint 6',
  answers:[
   fair('Value-based pricing makes sense if research confirms enough buyers will accept $165. An indication that some buyers value the design does not measure how many will buy at $165. The $100 per-pair gross profit comes with a higher demand risk.'),
   best('Comparable shoes around $140 are the strongest concrete pricing evidence given. Matching that benchmark leaves $140 − $65 = $75 gross profit per pair before overhead. A later price test can measure whether a premium is sustainable.'),
   fair('Adding a 100% markup to the $65 unit cost sets $130 and leaves $65 gross profit per pair. Cost-based pricing gives a clear rule but tells the studio little about willingness to pay. The $10 discount from the benchmark may be unnecessary.'),
   fair('Penetration pricing can be sensible when rapid acquisition is the priority and the studio can fulfill the added demand. At $95, the $30 per-pair gross profit requires much higher volume to cover the same overhead.'),
  ],
  practice:{
   prompt:'A bag costs $40 per unit. Comparable bags sell for $90. Some customers praise the design, but nobody has tested willingness to pay a premium. Which price best follows competitive pricing while keeping a positive unit gross profit?',
   options:['$90, using comparable bags as the benchmark.','$120, assuming positive design comments prove willingness to pay.','$48, using a 20% markup on cost as the only evidence.'],
   answer:0,why:'The $90 comparable price provides the competitive benchmark. Unit gross profit is $90 − $40 = $50. Premium pricing would require stronger willingness-to-pay evidence.',
  },
 },
 experiment:{
  priority:'Learn which specific change causes an increase in completed orders.',
  terms:['A/B test','Random assignment','Quantitative data','Qualitative data','Sampling bias'],
  source:'Topic 2.3 · Market Research worksheet, Unit 2 Checkpoint 3, and Unit 2 FRQ Formative',
  answers:[
   best('Randomly assign similar visitors to two pages and vary a single element. Compare orders divided by visitors in each group. This provides quantitative evidence about the tested change without mixing the photo effect with the return-offer effect.'),
   fair('Interviews yield qualitative evidence about why shoppers hesitate and can help choose which idea to test. They do not directly measure how much either page changes the conversion rate.'),
   poor('Changing the photo and the returns offer together can assess the combined redesign. Even if orders improve, the studio cannot tell which of the two changes caused it, so it misses the stated research goal.'),
   poor('Existing fans are useful for feedback about brand voice, but polling only fans introduces sampling bias. Their preferences may not match first-time visitors, and a poll measures stated preference rather than actual purchases.'),
  ],
  practice:{
   prompt:'A product page could add a sizing video or shorten checkout. The team needs to know whether the video alone raises completed orders. Which test isolates that effect?',
   options:['Add both changes on Monday and compare total sales with last month.','Ask the design team which page it thinks converts better.','Randomly show the same page with or without the video and compare order rates.'],
   answer:2,why:'Random assignment and a single changed element make the conversion rates comparable. Running both changes together would combine their effects.',
  },
 },
 promotion:{
  priority:'Address checkout hesitation using the evidence available about the current funnel bottleneck.',
  terms:['Marketing funnel','Awareness','Consideration','Conversion','Loyalty','Social proof'],
  source:'Unit 2 Checkpoint 8 · Promote Your Business, Topic 2.2 · Consumer Behavior, and Unit 2 FRQ Formative',
  answers:[
   best('People already recognize the shoe, so awareness is not the main problem. Fit guidance reduces uncertainty and customer photos provide social proof as shoppers evaluate the purchase. Both can help move interested visitors toward conversion.'),
   poor('Broad awareness ads bring more people to the top of the funnel. They leave the checkout hesitation unresolved and spend money before the studio improves conversion for people already interested.'),
   fair('Referrals draw on loyalty and can bring in buyers who trust a friend’s recommendation. They are useful for acquisition but do less to address the questions already keeping current visitors from purchasing.'),
   fair('A discount may lift conversion if price is why shoppers stop. The scenario gives no evidence that price is the blocker, and lowering the price compresses gross profit per pair.'),
  ],
  practice:{
   prompt:'A jacket campaign generates many product views and cart additions, but shoppers abandon checkout because sizing is unclear. What should the next campaign improve first?',
   options:['Buy more reach across channels that already drive visits.','Add clear sizing guidance and buyer photos where shoppers choose a size.','Send a referral offer only to people who already completed an order.'],
   answer:1,why:'The bottleneck is conversion. Sizing information and buyer evidence address the observed reason shoppers stop, whereas reach and referrals mostly feed earlier or later stages.',
  },
 },
} satisfies Record<string,Lesson>

export type DecisionId=keyof typeof lessons
export type Learning = {
 pending?:{id:DecisionId;choice:number}
 reviews:Partial<Record<DecisionId,{due:number;rating:'reasonable'|'poor';response?:number;done?:boolean}>>
}
export const decisionIds=Object.keys(lessons) as DecisionId[]
export const hasLesson=(id:unknown): id is DecisionId=>typeof id==='string'&&Object.hasOwn(lessons,id)
export const scenarioFor=(id:DecisionId)=>[...scenarios,...additionalScenarios].find(s=>s.id===id)!
export const ratingText:Record<Rating,string>={best:'Best choice',reasonable:'Reasonable choice',poor:'Poor fit for this decision'}

export function afterDecision(game:Career,scene:Scenario,choice:number):Career {
 if(game.mode==='sandbox'||!hasLesson(scene.id))return game
 const id=scene.id
 const rating=lessons[id].answers[choice]?.rating
 if(!rating)return game
 const reviews={...game.learning?.reviews}
 if(rating!=='best')reviews[id]={rating,due:game.index+1}
 return {...game,learning:{pending:{id,choice},reviews}}
}

export function duePractice(game:Career,campaignLength:number){
 if(game.mode==='sandbox'||game.learning?.pending)return
 return decisionIds.find(id=>{
  const entry=game.learning?.reviews[id]
  return entry&&!entry.done&&(game.index>=entry.due||game.index>=campaignLength)
 })
}

export function continueDecision(game:Career):Career {
 if(!game.learning?.pending)return game
 return {...game,learning:{reviews:game.learning.reviews}}
}

export function answerPractice(game:Career,id:DecisionId,response:number):Career {
 const entry=game.learning?.reviews[id]
 if(!game.learning||!entry||entry.done||!Number.isInteger(response)||!lessons[id].practice.options[response])return game
 return {...game,learning:{...game.learning,reviews:{...game.learning.reviews,[id]:{...entry,response}}}}
}

export function completePractice(game:Career,id:DecisionId):Career {
 const entry=game.learning?.reviews[id]
 if(!game.learning||!entry||entry.response===undefined)return game
 return {...game,learning:{...game.learning,reviews:{...game.learning.reviews,[id]:{...entry,done:true}}}}
}
