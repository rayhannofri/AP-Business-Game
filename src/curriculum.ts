export const topics = {
 '1.1': ['What Is a Business?', 'Unit 1 Slides', 'A business makes and delivers goods or services that customers value.', 'A studio buys materials and sells footwear. Cash moves when it pays for production or receives orders.'],
 '1.2': ['Markets and Competitive Advantage', 'Unit 1 Slides', 'Competitive advantage helps a business outperform its rivals.', 'Better fit can make the studio stand out even when competitors charge less.'],
 '1.3': ['PESTEL Factors', 'Topic 1.3 slides', 'Political, economic, social, technological, environmental and legal factors shape business decisions.', 'A freight disruption raises landed costs and can make a local supplier worth considering.'],
 '1.4': ['Business Ideas and Validation', 'Topic 1.4 slides', 'An MVP tests a specific customer problem with the simplest useful product.', 'A small wear-test batch can reveal fit issues before financing a full run.'],
 '1.5': ['Vision and Mission', 'Topic 1.5 slides', 'A vision states the future a business wants. A mission explains what it does and how it works toward its goals.', 'The studio can prioritize durable everyday shoes in both its mission and material choices.'],
 '1.6': ['Business Ethics', 'Topic 1.6 slides', 'Ethical decisions consider responsibilities to stakeholders alongside profit and legal obligations.', 'Sharing an honest production delay can preserve trust while reducing short-term sales.'],
 '1.7': ['Organization and Responsibilities', 'Topic 1.7 slides', 'Assigning clear roles coordinates work and makes responsibility visible.', 'A production lead can own quality checks while the founder focuses on product design.'],
 '1.8': ['Supply Chains', 'Topic 1.8 slides', 'A supply chain connects suppliers, production, storage and delivery to customers.', 'A smaller restock reduces cash tied up in stock but can also lead to stockouts.'],
 '2.1': ['Marketing to Customers', 'Topic 2.1 slides and Checkpoint 1', 'Segmentation groups customers by relevant characteristics. A buyer persona describes a representative customer.', 'Collectors value distinctive designs, while commuters may prioritize comfort and durability.'],
 '2.2': ['Consumer Behavior', 'Topic 2.2 slides and Checkpoint 2', 'Trust and perceived value affect purchase decisions, repeat buying and loyalty.', 'Credible reviews help shoppers judge fit before ordering online.'],
 '2.3': ['Market Research', 'Topic 2.3 worksheet and Checkpoint 3', 'Quantitative research measures how many or how much. Qualitative research investigates why.', 'Randomly split site visitors between two pages to compare conversion, then interview customers about fit.'],
 '2.4': ['Product and Branding', 'Topic 2.4 slides and Checkpoint 4', 'Differentiation gives customers a reason to prefer a product. The product life cycle describes changing sales through launch, growth, maturity and decline.', 'Refining the upper can extend a shoe line’s appeal when repeat demand slows.'],
 '2.5': ['Pricing', 'Topic 2.5 slides and Checkpoint 6', 'Value-based pricing starts with willingness to pay. Competitive pricing starts with rivals. Cost-based pricing adds a markup. Penetration pricing aims to attract buyers with an introductory price.', 'At a $65 unit cost and $140 selling price, markup is 115.4% of cost and gross margin is 53.6% of sales.'],
 '2.6': ['Distribution Channels', 'Unit 2 FRQ Formative', 'Distribution channels connect a product to customers through direct sales or intermediaries.', 'A retail partner can extend reach while retaining part of the retail price.'],
 '2.7': ['Promotion and the Funnel', 'Checkpoint 8 and Unit 2 FRQ Formative', 'Promotion moves relevant audiences through awareness, consideration, conversion and loyalty.', 'A focused campaign can reach fewer people and still convert more customers.'],
} as const
export type Topic = keyof typeof topics
type Change = { price?:number; batch?:number; spend?:number; reach?:number; fit?:number; trust?:number; quality?:number; delayed?:number; evidence?:boolean }
type Choice = { label:string; note:string; change:Change }
export interface Scenario { id:string; topic:Topic; title:string; speaker:string; role:string; prompt:string; objective:string; choices:[Choice,Choice,Choice,Choice] }
const choice = (label:string,note:string,change:Change):Choice => ({label,note,change})
export const scenarios: Scenario[] = [
 {id:'prototype',topic:'1.4',title:'The first sample',speaker:'Maya',role:'Product designer',objective:'Validate a customer pain point.',prompt:'The sole looks good on the workbench. After an hour on foot, though, the seam rubs. We have enough material for a small wear test or a full drop. Where should we put the money?',choices:[
 choice('Run a focused wear test','A small batch surfaces fit problems early. The next week benefits from stronger product fit.',{batch:28,spend:160,quality:9,delayed:8,evidence:true}),
 choice('Release a full first run','A larger run serves more buyers if demand holds. Unsold units tie up cash and the seam still needs work.',{batch:80,reach:45,quality:-4}),
 choice('Take limited preorders','A modest batch limits inventory exposure. Early buyers expect a dependable delivery date.',{batch:40,fit:8,trust:3,evidence:true}),
 choice('Refine the seam before launch','The studio pays for redesign up front and can ship a better product in a later run.',{batch:15,spend:460,quality:16,delayed:10})]},
 {id:'supplier',topic:'1.8',title:'A late delivery',speaker:'Ira',role:'Operations lead',objective:'Keep deliveries reliable and leave enough cash to run the business.',prompt:'Our main supplier missed its delivery window. A local workshop can take a small order immediately. A larger order from our regular supplier costs less per pair but may arrive late.',choices:[
 choice('Split the order','A backup supplier protects availability while the studio tests its reliability.',{batch:42,spend:230,trust:4,evidence:true}),
 choice('Buy a large batch','The studio can serve more future demand, with more cash committed up front.',{batch:95,trust:-3,delayed:4}),
 choice('Work through existing stock','Cash stays available, while stockouts can leave orders unfilled.',{batch:0}),
 choice('Switch to the local workshop','A short supply chain reduces immediate delivery risk, with a higher sourcing cost.',{batch:52,spend:480,quality:5,trust:5})]},
 {id:'disclosure',topic:'1.6',title:'The launch promise',speaker:'Maya',role:'Product designer',objective:'Weigh stakeholder trust and launch commitments.',prompt:'Product photos show reinforced laces, but an early batch has the original laces. Some buyers already bookmarked the drop. How should the studio handle it?',choices:[
 choice('Disclose and offer replacement laces','Clear information helps buyers decide. Replacements add an expense and trust improves.',{batch:24,spend:270,trust:9,evidence:true}),
 choice('Pause and rework the batch','Fixing the mismatch protects product quality. Fewer pairs are ready this week.',{batch:12,spend:380,quality:10,trust:6}),
 choice('List a separate original edition','Two clear specifications let buyers choose. The lower price reduces unit margin.',{batch:30,price:115,trust:4,evidence:true}),
 choice('Keep the existing listing','The launch keeps its planned reach, but the mismatch damages customer trust.',{batch:38,reach:30,trust:-14})]},
 {id:'segments',topic:'2.1',title:'Find your first 100',speaker:'Nico',role:'Marketing manager',objective:'Choose a group of buyers and show them a benefit they care about.',prompt:'Collectors like the silhouette. Commuters care more about fit. We have room for one campaign and a limited batch. Who gets the pitch?',choices:[
 choice('Target collectors with a design story','Relevant creative builds consideration among collectors.',{batch:35,spend:320,reach:140,fit:15,evidence:true}),
 choice('Target commuters with wear-test results','Fit claims work best when the product can back them up.',{batch:48,spend:280,reach:125,fit:10,trust:4,evidence:true}),
 choice('Advertise to every shopper','Broad reach raises awareness but a generic message lowers consideration.',{batch:50,spend:550,reach:290,fit:-15}),
 choice('Interview both segments first','Interviews uncover motives and inform next week’s positioning. This week’s reach stays small.',{batch:20,spend:120,fit:6,delayed:9,evidence:true})]},
 {id:'prices',topic:'2.5',title:'Price the first drop',speaker:'Nico',role:'Marketing manager',objective:'Use customer demand and the cost of one unit to choose a price.',prompt:'Each pair costs $65. Comparable shoes sell for about $140 in this simulation. Some shoppers will pay more for a distinctive release, but others are shopping on price.',choices:[
 choice('Value-based · $165','Higher perceived value can support more profit per pair, with fewer buyers at a higher price.',{price:165,batch:35,fit:4,evidence:true}),
 choice('Competitive · $140','Matching rivals reduces the price gap. Differentiation still matters.',{price:140,batch:42,evidence:true}),
 choice('Cost-based · $130','A 100% markup covers the unit cost with room for overhead. Demand still depends on perceived value.',{price:130,batch:48,evidence:true}),
 choice('Penetration · $95','A low entry price can acquire more buyers. The smaller contribution leaves less room for fixed costs.',{price:95,batch:64,trust:3,evidence:true})]},
 {id:'experiment',topic:'2.3',title:'Two storefronts',speaker:'Nico',role:'Marketing manager',objective:'Choose a test that can explain a conversion change.',prompt:'Visits are up, but orders lag. One proposed page shows the shoe on foot. Another highlights free returns. The team wants to learn which change moves buyers.',choices:[
 choice('Random split, vary one element','A randomized test of one change isolates its effect more clearly.',{batch:40,spend:350,reach:170,fit:13,delayed:6,evidence:true}),
 choice('Interview recent visitors','Interviews reveal hesitation and language for the next campaign. They do not estimate a conversion lift.',{batch:28,spend:180,fit:8,delayed:8,evidence:true}),
 choice('Change the photo and return offer together','The campaign can improve both messages, but the studio cannot isolate their effects.',{batch:48,spend:410,reach:230,fit:8}),
 choice('Poll existing fans','Fans provide quick creative input. Their preferences may differ from hesitant first-time visitors.',{batch:36,spend:110,reach:90,fit:4})]},
 {id:'promotion',topic:'2.7',title:'Beyond the first sale',speaker:'Nico',role:'Marketing manager',objective:'Diagnose a weak funnel stage.',prompt:'People recognize the drop, but visitors hesitate at checkout. Early customers love the shoe. What should the studio put behind the next campaign?',choices:[
 choice('Add fit guides and customer photos','Useful evidence helps shoppers compare options and complete orders.',{batch:45,spend:275,reach:150,fit:18,trust:5,evidence:true}),
 choice('Buy broad awareness ads','The campaign reaches many people and leaves the checkout friction unresolved.',{batch:48,spend:640,reach:330,fit:-10}),
 choice('Start a referral program','Existing buyers have a reason to recommend the shoe. Reach grows through smaller, trusted networks.',{batch:42,spend:240,reach:140,trust:10,evidence:true}),
 choice('Run a limited introductory offer','A lower price can move price-sensitive visitors through checkout while compressing margin.',{batch:50,price:110,spend:190,reach:145,evidence:true})]},
]
