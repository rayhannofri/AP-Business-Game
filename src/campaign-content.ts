import { topics, type Scenario, type Topic } from './curriculum.ts'

type Option = [label:string,reason:string,change:Scenario['choices'][number]['change']]
type Chapter = {
 topic:Topic; id:string; title:string; prompt:string; priority:string; terms:string[]; options:[Option,Option,Option,Option];
 practice:{prompt:string;options:[string,string,string];answer:0|1|2;why:string}
}
const chapters:Chapter[]=[
 {topic:'1.1',id:'value',title:'The custom order',prompt:'A buyer offers $100 per pair for a run costing $65 per pair. They value a custom finish that requires a one-time $200 setup fee.',priority:'Create value for the customer while retaining enough value to support operations.',terms:['Value creation','Value capture','Unit cost'],options:[
 ['Quote $125 for the custom run after confirming demand','At $125 and $65 in production costs, the quote leaves $60 per pair before the setup fee and overhead. It tests the buyer’s willingness to pay for the finish.',{price:125,batch:46,spend:200,trust:4,delayed:5}],
 ['Offer the standard pair for $100','The standard pair retains $35 per unit before overhead, but it leaves the specific customization request unanswered.',{price:100,batch:48}],
 ['Promise customization at $100 on every order','At $100 the run brings in $35 per unit before setup and overhead. Promising the finish on every order adds commitments without confirming that buyers value it.',{price:100,batch:62,spend:520,delayed:-6}],
 ['Ask what other designs would work','A conversation can clarify the benefit, although it delays testing the price the team can earn on this order.',{batch:25,spend:90,delayed:3}]],
 practice:{prompt:'A buyer pays $90 for a bag that costs $60 to produce. What is the value retained per bag before overhead?',options:['$90','$60','$30'],answer:2,why:'Selling price minus production cost gives the dollar value captured per unit.'}},
 {topic:'1.2',id:'advantage',title:'A crowded sneaker market',prompt:'Several rival labels match your price. Customer interviews say your consistent fit and quick exchanges are the reasons they return.',priority:'Defend an advantage buyers already value.',terms:['Competitive advantage','Differentiation','Market competition'],options:[
 ['Promote reliable fit and quick exchanges','Demonstrated service and fit give customers a reason to prefer the studio when rivals offer similar prices.',{batch:50,spend:230,trust:7,delayed:8}],
 ['Match a rival’s temporary discount','Matching can protect some price-sensitive sales, but discounts reduce the margin available to fund service.',{price:120,batch:55,delayed:-2}],
 ['Copy every rival’s features and offers','A copy erases the distinctions customers value and makes the studio easier to substitute.',{batch:52,spend:600,trust:-6,delayed:-9}],
 ['Test a separate budget line','It could serve another segment, but developing a new line diverts resources from the proven advantage.',{batch:33,spend:420,delayed:2}]],
 practice:{prompt:'A bakery cannot beat supermarket prices, but customers return for custom allergy-friendly orders. What should it emphasize?',options:['Specialist service','Identical products','Random price changes'],answer:0,why:'Specialist service differentiates the bakery on something buyers value.'}},
 {topic:'1.3',id:'regulation',title:'The new labeling rule',prompt:'A new labeling rule takes effect before your next shipment. Your supplier’s current packaging lacks the required information.',priority:'Respond to the external legal change while protecting availability.',terms:['PESTEL','Legal factors','Compliance'],options:[
 ['Update labels and verify the next shipment','Treating the rule as a legal factor protects access to the market and limits disruption before shipping.',{batch:45,spend:290,trust:4,delayed:4}],
 ['Pause orders until a packaging partner confirms','Pausing avoids shipping without compliance but misses some demand that a rapid label update could serve.',{batch:12,trust:1}],
 ['Ship as planned and fix it next season','Shipping under the old standard exposes the studio to disruption and weakens confidence in its deadlines.',{batch:60,trust:-13,delayed:-10}],
 ['Send only the already compliant stock','This buys time but risks running out until the studio updates the rest of the supply chain.',{batch:15,delayed:-2}]],
 practice:{prompt:'A jurisdiction requires all imported jackets to carry new fiber-content labels. Which PESTEL factor is most directly involved?',options:['Social','Legal','Technological'],answer:1,why:'Mandatory labeling comes from a law or regulation, making it a legal factor.'}},
 {topic:'1.5',id:'mission',title:'What the studio stands for',prompt:'Customers trust the studio for durable everyday shoes. A short-term trend rewards flashy designs that would require the team to give up its durability checks.',priority:'Choose an opportunity consistent with the studio’s mission and strengths.',terms:['Mission statement','Core competencies','Core values','Vision'],options:[
 ['Use the new style only after it passes durability tests','This keeps the studio focused on its purpose and applies its existing quality expertise to the new opportunity.',{batch:46,spend:200,quality:6,trust:4,delayed:5}],
 ['Keep the current range while researching the trend','Preserves the brand promise but passes up the chance to test the trend using current expertise.',{batch:42,delayed:2}],
 ['Drop durability checks to catch the trend','Fast execution undermines a core value and sacrifices the competency that makes the promise credible.',{batch:62,quality:-13,trust:-6,delayed:-6}],
 ['License the style for a small collaboration','A partner may bring strengths, but the studio still needs control of checks to deliver on its mission.',{batch:34,spend:330,delayed:2}]],
 practice:{prompt:'A bakery specializes in low-waste production and promises affordable daily bread. Which change best fits its mission and competency?',options:['Replace all bread with luxury sweets','Stop measuring waste','Use its low-waste process to produce an affordable new loaf'],answer:2,why:'The new loaf serves the current purpose and uses an established capability.'}},
 {topic:'1.7',id:'roles',title:'Who owns fulfillment?',prompt:'The founder approves every parcel, while order errors are increasing. One employee has warehouse experience and another handles bookkeeping.',priority:'Assign responsibility to reduce bottlenecks and make errors traceable.',terms:['Operations','Accounting','Delegation of responsibilities'],options:[
 ['Give the warehouse employee ownership of dispatch and checks','Operations owns delivery and quality checks, while accounting keeps independent transaction records. That division addresses the actual bottleneck.',{batch:49,spend:160,quality:5,delayed:4}],
 ['Outsource fulfillment to a specialist','It can work if the provider meets standards, but adds an outside dependency before the in-house capability is tried.',{batch:48,spend:410,delayed:3}],
 ['Keep approval and add more forms for the founder','This adds work at the bottleneck without assigning responsibility to the employee best positioned to catch mistakes.',{batch:34,spend:230,quality:-6,delayed:-6}],
 ['Rotate dispatch ownership each day','Rotation can cross-train staff, but shared ownership makes immediate accountability harder to establish.',{batch:39,delayed:-2}]],
 practice:{prompt:'Which department should own a repeatable inspection process for outgoing orders?',options:['Operations','Accounting','Sales'],answer:0,why:'Operations manages delivery and quality. Accounting records financial transactions.'}},
 {topic:'2.2',id:'influence',title:'A trusted recommendation',prompt:'New shoppers are uncertain about sizing. Verified buyers already share how the shoes fit, and the studio wants to use that evidence honestly.',priority:'Use a principle of influence that directly reduces uncertainty.',terms:['Consumer behavior','Consensus','Authority','Scarcity'],options:[
 ['Show verified fit reviews from similar buyers','Consensus helps shoppers learn what peers experienced. The fit reviews address the specific source of uncertainty.',{batch:49,spend:180,fit:13,trust:6,delayed:7}],
 ['Ask a fitting specialist to explain the size chart','Authority can add useful context, although peer experience is the evidence available now and speaks directly to how the shoes wear.',{batch:45,spend:310,fit:8}],
 ['Invent a low-stock warning','False scarcity pressures buyers without resolving sizing and can damage trust when discovered.',{batch:54,reach:150,trust:-12,delayed:-10}],
 ['Offer a gift with purchase','Reciprocity may encourage purchases, but it does not tell a customer which size is likely to fit.',{batch:47,spend:320,fit:4}]],
 practice:{prompt:'A shopper reads verified fit reviews from buyers with similar feet. Which influence principle is most directly involved?',options:['Scarcity','Consensus','Reciprocity'],answer:1,why:'Consensus uses evidence of how comparable people act or evaluate a product.'}},
 {topic:'2.4',id:'product',title:'A product at maturity',prompt:'Sales of your everyday trainer have leveled off and similar products fill the market. Customers still buy it for comfort but repeatedly ask for a more durable upper.',priority:'Use feedback to defend a mature product’s position.',terms:['Product life cycle','Maturity','Iteration','Product differentiation'],options:[
 ['Test a more durable upper with existing customers','During maturity, iteration and differentiation help protect market share. A test checks whether the upgrade addresses the expressed need.',{batch:48,spend:275,quality:8,delayed:7}],
 ['Discount the existing model temporarily','A discount may move stock but does not answer the repeated durability feedback or restore differentiation.',{price:115,batch:53,delayed:-3}],
 ['Order a large identical batch to recreate launch sales','Higher output alone cannot reverse flat demand and ties up cash in a crowded market.',{batch:85,spend:420,delayed:-9}],
 ['Begin research into a successor','A successor may be valuable if demand falls, while the current product still has an actionable customer need.',{batch:33,spend:350,delayed:4}]],
 practice:{prompt:'Sales of an established bottle flatten, competitors multiply, and buyers request a better lid. Which life-cycle stage fits?',options:['Introduction','Growth','Maturity'],answer:2,why:'Flattening sales and competition are signs of maturity. Iterating on the lid may protect differentiation.'}},
 {topic:'2.6',id:'channels',title:'The first retailer',prompt:'A retailer can quickly put your shoes in new markets, but demands a lower per-unit price. Your own store has a strong margin and good customer feedback.',priority:'Test new reach while retaining enough margin data and control to compare channels.',terms:['Place','Direct distribution','Indirect distribution','Wholesale price'],options:[
 ['Pilot a small retailer order and keep direct sales','A limited indirect trial measures new reach and wholesale economics while the direct channel preserves customer contact and pricing evidence.',{batch:55,spend:210,reach:85,delayed:7}],
 ['Stay direct and increase digital reach','This preserves margin and control but does not test whether the retailer can bring customers the studio currently misses.',{batch:49,spend:320,reach:60,delayed:3}],
 ['Switch all sales to the retailer immediately','The studio gives up direct pricing control and customer information before learning whether wholesale volume makes up for the lower margin.',{price:100,batch:67,spend:470,reach:155,trust:-6,delayed:-8}],
 ['Delay the decision to negotiate a better offer','A better agreement could protect margin, but it postpones evidence from a bounded trial.',{batch:36,spend:95,delayed:2}]],
 practice:{prompt:'A brand sells part of its stock to a retail chain for resale. What type of distribution is that portion?',options:['Indirect distribution','Direct distribution','Product development'],answer:0,why:'The retailer is an intermediary between the brand and the final customer.'}},
]
export const additionalScenarios:Scenario[]=chapters.map(c=>({
 id:c.id,topic:c.topic,title:c.title,prompt:c.prompt,objective:c.priority,
 speaker:c.topic.startsWith('1')?'Maya':'Nico',role:c.topic.startsWith('1')?'Studio adviser':'Marketing manager',
 choices:c.options.map(([label,note,change],i)=>({label,note,change:{...change,evidence:i===0}})) as Scenario['choices'],
}))
export const additionalLessons=Object.fromEntries(chapters.map(c=>[c.id,{
 priority:c.priority,terms:c.terms,source:`Topic ${c.topic} · ${topics[c.topic][1]}`,
 answers:c.options.map(([,why],i)=>({why,rating:i===0?'best':i===2?'poor':'reasonable'})),
 practice:c.practice,
}]))
