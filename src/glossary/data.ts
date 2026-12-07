import type { Topic } from '../curriculum.ts'

export const sources = {
 slides:'AP Business with Personal Finance — Unit 1 Slides',
 pestel:'Copy of Topic 1.3 — PESTEL Factors and the Business Environment',
 ideas:'Topic 1.4 — How Do Business Ideas Originate (student version)',
 vision:'Topic 1.5 — Vision Student Version',
 ethics:'Topic 1.6 — Business Ethics Student Version',
 roles:'Student version Topic 1.7 — Organization, Roles, and Responsibilities',
 supply:'Topic 1.8 — Supply Chains student version',
 customers:'student version Topic 2.1 — Marketing to Customers',
 cp1:'Unit 2 Marketing Your Business — Checkpoint 1: Identify Your Customers',
 cp2:'Unit 2 Marketing Your Business — Checkpoint 2: Connect to Your Customer',
 behavior:'Student Version Topic 2.2 — Consumer Behavior',
 research:'AP Business Topic 2.3 — Market Research',
 cp3:'Unit 2 Marketing Your Business — Checkpoint 3: Learn From Your Customers',
 product:'student version Topic 2.4 — Product',
 cp4:'Unit 2 Marketing Your Business — Checkpoint 4: Develop Your Brand Identity',
 price:'Student Version Topic 2.5 — Price',
 pricing:'Pricing Case Studies',
 cp6:'Unit 2 Marketing Your Business — Checkpoint 6: Price Your Product',
 frq:'Unit 2 FRQ Formative — Marketing FRQ Practice & Scoring Rubric',
 cp8:'Unit 2 Marketing Your Business — Checkpoint 8: Promote Your Business',
 canvas:'Copy of A Blank Business Canvas',
 independent:'Independent Case Study and Project Validation Practice',
} as const
type Source=keyof typeof sources
export const topicOrder=['1.1','1.2','1.3','1.4','1.5','1.6','1.7','1.8','2.1','2.2','2.3','2.4','2.5','2.6','2.7'] as const satisfies readonly Topic[]
export type Unit='1'|'2'
export type Entry={term:string;definition:string;topic:Topic;source:Source;page:string;review?:true}
function section(topic:Topic,source:Source,rows:string):Entry[]{
 return rows.trim().split('\n').map(row=>{
  const [page,term,definition]=row.split('|')
  return {topic,source,page,term,definition:definition.startsWith('?')?definition.slice(1):definition,...(definition.startsWith('?')?{review:true as const}:{})}
 })
}
export const entries = [
 ...section('1.1','slides',`
5|Business|An organization or entity that makes and distributes goods or services.
5|Brick-and-mortar|Delivering products or serving customers in a physical location face-to-face.
5|E-commerce|Delivering or selling products through virtual channels.
6|Customer|The person or business that purchases a good or service.
6|Consumer|The individual who uses a good or service, whether or not that person bought it.
9|Customer problem|An obstacle a customer faces that a product or service could solve.
9|Need|A basic requirement for survival or functioning.
9|Want|A desire for something that improves comfort, enjoyment, or status.
13|Problem-solution fit|A business’s product directly addresses an identified customer problem, need, or want.
14|Value|The benefit or worth a product has to a customer. It can be tangible or intangible.
14|Tangible value|Product value that comes from physical qualities or functionality.
14|Intangible value|Product value tied to factors such as brand prestige or the service experience.
15|Value creation|Providing goods or services that address customer problems, needs, or wants.
16|Value capture|A business’s ability to retain part of the value it creates as revenue and profit.
16|Revenue|Money a business brings in from selling its product, before deducting costs.
16|Profit|What remains after costs are deducted from revenue. The slides illustrate the per-unit version using selling price and production cost.
`),
 ...section('1.2','slides',`
23|Market|A physical or virtual setting where buyers and sellers exchange goods and services.
24|Prevailing market price|The general price level at which most transactions in a market take place.
25|Demand|Buyers’ willingness and ability to purchase.
25|Supply|Sellers’ willingness and ability to produce or provide.
25–27|Competition|Rivalry among sellers, shaped by the number and strength of rivals and their capacity to match prices or differentiate products.
26|Competitive advantage|The ability to outperform rivals in the same market and thereby improve market share or profitability.
29|Barriers to entry|Obstacles that make it hard for new firms to enter or compete in a market.
29, 112|Economies of scale|A cost advantage that can arise when operating at a larger scale reduces the average cost per unit.
30|Monopoly|A market in which one firm controls the product or service and has no close competition.
31|Oligopoly|A market dominated by a small number of large firms.
32|Monopolistic competition|A market with many firms selling similar but differentiated products.
33|Perfect competition|A market with many sellers of identical products, where no one seller can influence the market price.
26|Market share|?The slides discuss gaining share but do not define how to measure it.
29|Intellectual property rights|?Patents and trademarks appear as examples of entry barriers. The slide does not define the rights.
`),
 ...section('1.2','canvas',`
1|SWOT analysis|?Appears as a business canvas field. The template does not describe the framework.
1|Porter’s Five Forces|?Appears as a business canvas field without identifying or explaining the forces.
`),
 ...section('1.3','pestel',`
8|Business environment|The changing external conditions that influence a business and its decisions.
9|PESTEL|A framework for examining political, economic, social, technological, environmental, and legal influences on a business.
10|Political factors|Government actions and political decisions that can affect businesses.
11|Economic factors|Conditions in the wider economy that affect spending, business costs, and opportunities.
12|Social factors|Social and cultural trends that affect customer preferences and behavior.
13|Technological factors|Access to technology and changes in its use that affect how firms compete or operate.
14|Environmental factors|Conditions involving the natural environment that influence business activity.
15|Legal factors|Laws and regulations that businesses must obey.
`),
 ...section('1.4','ideas',`
5–7|Entrepreneur|A person who starts and develops a business and accepts the risk that it could fail.
10|Ideation|Generating and developing ideas for products, services, or other business solutions.
11|Entrepreneurial design thinking|A structured approach to business ideas that starts by understanding customers and proceeds through identifying problems, developing solutions, experimenting, and improving.
12|Pain point|A particular problem, frustration, or unmet need customers want resolved.
12|Market gap|A customer need or demand that existing products or services fail to serve adequately.
15|Prototype|An early version used to test an idea, get feedback, and find improvements before developing the final product.
15|Viability|A product’s potential to solve an actual problem and generate customer value and profit.
17|Validation|Gathering evidence that a real problem, need, or want is shared by prospective customers. In product development the same process tests a product idea with potential customers.
17|Minimum viable product (MVP)|The simplest version of an idea with only the core features needed to test it and obtain feedback.
19|Hypothesis testing|Using evidence to see whether an assumption about a customer, product, or market is supported.
19|Hypothesis|A specific, testable assumption about a customer, product, or market.
24|Customer feedback|Information, opinions, or reactions customers provide about a product, service, or experience.
`),
 ...section('1.4','slides',`
57|Financial risk|The chance that spending on development, production, or marketing will fail to earn a return.
57|Operational risk|The risk of misjudging production requirements or supply-chain reliability.
57|Market risk|The possibility that customers will not adopt a new product.
57|Competitive risk|The possibility that rivals will respond with comparable or better offerings.
61|Iteration|Improving a product repeatedly in response to feedback.
58|Empathize|Observe and speak with potential customers to understand and check whether a problem exists.
58|Define|State the problem clearly and verify that multiple customers share it.
58|Ideate|Brainstorm possible solutions before selecting one to test.
58|Test|Present the simplest working version to potential customers to observe their reactions.
`),
 ...section('1.5','vision',`
14|Core values|Beliefs and principles that guide how a business acts and makes decisions.
14|Company culture|The values and behaviors shared by people in a business that shape how they work together.
19|Core competencies|Capabilities, skills, and expertise that help a firm or individual outperform rivals.
22|Vision statement|A concise statement of a business’s values and aspirations.
22|Mission statement|A statement of what a business does and how it plans to reach its long-term goals.
23|For-profit business|An organization that aims to earn profit, achieve its mission, and remain competitive.
23|Social enterprise|An organization that aims to earn profit while also pursuing social or environmental goals.
23|Nonprofit organization|An organization that serves the public good and puts surplus funds back into the organization instead of distributing them as owners’ profit.
`),
 ...section('1.6','ethics',`
5|Business ethics|Moral principles and standards that guide conduct and business decisions.
5|Incentive structure|The arrangement of rewards that influences which actions employees and managers take.
6|Fraud|Deliberate deception for personal gain.
6|Financial misrepresentation|Distorting accounting records or financial statements to make a business appear more profitable or stable.
6|Corruption and bribery|Using improper payments, favors, or conflicts of interest to gain contracts, favorable treatment, or other advantages.
6|Workplace harassment and discrimination|Unethical treatment of employees based on protected characteristics or conduct that creates a hostile work environment.
6|Deceptive marketing and false advertising|Misleading consumers through false claims, hidden fees, or inaccurate product information.
9|Code of conduct|Written standards used to encourage ethical behavior in a business.
10|Ethical dilemma|A conflict between a core value and another value, goal, or practice that requires weighing trade-offs.
11|Stakeholder|A person or group involved in or affected by the business and its decisions.
11|Internal stakeholder|A person or group within a business directly involved in its operations, decisions, or outcomes.
11|External stakeholder|A person or group outside a business affected by its actions and decisions.
`),
 ...section('1.7','roles',`
5|Business structure|The organization of a business that shapes owner control, liability, and access to funds.
6|Sole proprietorship|A business one individual owns and operates without a separate legal identity from that owner.
6|Liability|Legal responsibility for a business’s debts or losses.
6–7|Unlimited liability|Personal responsibility for business debts, which may be paid from the owners’ personal assets.
7|Partnership|A business owned and operated by two or more people who share decisions, profits, losses, and responsibilities according to their agreement.
8|Limited liability company (LLC)|A business structure combining some features of partnerships and corporations. Its members have limited liability and a flexible management structure.
8–9|Limited liability|Owners generally risk their investment rather than being personally responsible for all the business’s debts.
8|Member (LLC)|An owner of a limited liability company.
9|Corporation|A separate legal entity owned by shareholders.
9|Shareholder|A person or entity that owns stock in a corporation.
9|Stock|An ownership stake in a corporation that it can sell to raise funds.
18|Executive leadership|Leaders responsible for a business’s overall direction, strategy, operations, and performance.
18|Outsourcing|Hiring another firm to perform particular tasks, often to reduce costs or obtain specialist skills.
18|In-house|Work performed within the business by its own team.
19|Sales and marketing|The department that researches customer needs, promotes products, and attracts and retains customers.
19|Research and development (R&D)|The department that designs new products and improves existing offerings or processes.
20|Operations|The department managing production or service delivery, including efficiency, quality, and timing.
20|Accounting|Recording transactions, tracking revenue and expenses, and preparing financial statements.
21|Finance|Managing funds and planning future needs through decisions about budgets, investment, and borrowing.
21|Human resources (HR)|The department responsible for recruiting, training, evaluating, and supporting employees, including pay, benefits, and workplace policies.
`),
 ...section('1.7','slides',`
96|Board of directors|The group that represents shareholders and guides a corporation’s policies.
96|Department manager|A leader of a specialist team who reports to executives.
96|CEO, CFO, and COO|Executive officers with responsibility for the business overall, its finances, and its operations, respectively.
100|Functional organizational structure|An organization arranged into departments by specialty.
`),
 ...section('1.8','supply',`
5|Artisan production|Producing goods using skilled labor with an emphasis on customization, typically at a higher per-unit cost.
5|Mass production|Using technology and assembly lines to produce large quantities at lower cost per unit.
6|Supply chain|The businesses, individuals, activities, and resources that produce and deliver a product from its origin to its final buyer.
6|Service supply chain|The people, resources, and delivery systems that support a service instead of producing a physical good.
11|Retailer|The last link in the chain that sells a product to the final customer.
11|Merchandising|Arranging, displaying, pricing, and promoting goods to attract buyers.
11|Inventory|Goods a seller keeps available for sale.
11|Stockout|When a firm has too little stock to fill customer orders.
11|Customer service|Helping customers before, during, and after a purchase, including questions, returns, or complaints.
12|Logistics|Planning and managing the flow of goods, services, and information from producer to customer.
12|Supply chain risk|A disruption affecting supplies, suppliers, production, or delivery that can raise costs or cause delays.
13|Scaling operations|Increasing production or delivery capacity while maintaining or improving efficiency.
13|Fixed cost|A cost spread across units produced. Producing more units can reduce the fixed cost allocated per unit.
19|Globalization|Growing connections among countries through trade, technology, communication, and movement of people, products, or money.
20|Economic interdependence|Countries relying on one another economically, which can leave cross-border supply chains vulnerable to disruptions.
`),
 ...section('1.8','slides',`
104|Production process|The steps through which a business makes a product or delivers a service.
106|Raw materials acquisition|Sourcing the inputs used in production.
106|Component manufacturing|Making the individual parts that go into a finished product.
106|Assembly|Putting components together to create a finished product.
106|Warehousing|Holding inventory in storage until the business needs it.
106|Distribution|Moving finished goods to retailers or directly to customers.
`),
 ...section('2.1','customers',`
5|Marketing|Activities a business uses to understand customers, develop offerings they want, and persuade them to buy profitably.
4–5|Advertising|Messages that communicate information about an offering to potential customers. It is one part of marketing.
6|Customer data|Information firms use to choose customers to serve, products to make, and ways to market effectively.
6|Demographics|Measurable characteristics used to classify a population, such as age, income, or location.
6|Psychographics|People’s interests, activities, values, ways of thinking, and lifestyles that help explain what motivates them.
9|Market segment|A group of potential customers with similar characteristics who are likely to respond similarly to marketing.
9|Market segmentation|Grouping potential buyers by shared characteristics to identify whom the business should serve.
9|Target customer (target market)|The buyers most likely to purchase a specific offering based on their wants, needs, and preferences.
9|Targeting|Focusing products and marketing efforts on the buyers most likely to respond.
9|Customer profile (buyer persona)|A fictional representative customer that combines demographic and psychographic traits with wants, needs, and preferences.
16|Customer relationships|Connections a business builds and maintains through service, rewards, communication, and opportunities for feedback.
16|Customer acquisition cost (CAC)|Acquisition-related marketing, advertising, and sales costs divided by the number of customers acquired.
16|Customer lifetime value (CLV or LTV)|Expected total customer spending over the relationship in the slides. The FRQ packet also allows a measure based on projected gross profit.
18|Data privacy|Protecting customer information and being mindful of what is collected and how it is used.
18|Data breach|?The slides identify it as a risk when customer information is unsecured and give no standalone definition.
`),
 ...section('2.1','cp1',`
8|Target customer hypothesis|A testable prediction about the demographic and psychographic traits of the intended customer.
`),
 ...section('2.1','cp2',`
5|Value-add strategy|Giving customers an extra benefit to increase value and strengthen their connection to the business.
5|Loyalty program|A program that rewards repeat purchases, referrals, or other desired behavior.
6|Customer relationship plan|A plan for turning first-time buyers into loyal, returning customers.
7|Cashback reward|Returning a share of a purchase to the customer as cash, credit, or another monetary reward.
`),
 ...section('2.2','behavior',`
6|Consumer behavior|How and why consumers make buying decisions.
6|Rational decision-making|Careful, deliberate evaluation when choosing what to buy.
6|Habitual or routine decision-making|A purchase made regularly with little comparison or deliberation.
7|Personal factors|Individual characteristics and circumstances that shape wants and affordability.
7|Psychological factors|Beliefs, perceptions, learning, and motivations that shape what consumers value or choose.
8|Social and cultural factors|Influences from family, peers, status, norms, or media that shape what consumers find desirable or appropriate.
8|Situational factors|Temporary conditions, such as timing or availability, that influence the buying decision.
14|Purchasing pattern|A typical purchasing routine, including timing, frequency, and quantity.
15|Consumer protection laws|Rules designed to prevent fraud and reduce the risk of unsafe products.
16–17|Cialdini’s seven principles of influence|Psychological principles used to explain why people agree to requests and how marketing can influence buying behavior.
17|Scarcity|People tend to want something more when it seems rare.
17|Authority|People tend to follow advice or requests from authority figures.
17|Consensus|People tend to follow the norms or actions of a social group.
17|Liking|People are more open to influence from those they like or relate to.
17|Reciprocity|Receiving something valuable can create a feeling that one should return the favor.
17|Consistency|People tend to repeat behavior that matches how they see themselves.
17|Unity|People are more open to influence from groups they feel they belong to.
10|Cognitive dissonance|?Appears as a practice answer choice without a definition in the slide.
36|Nudge theory|?Named as an engagement topic without a readable definition in the PDF.
`),
 ...section('2.2','frq',`
4|Consequential purchasing decision|A decision involving meaningful financial risk, deliberate comparison, and evaluation of alternatives.
`),
 ...section('2.2','independent',`
1|Social proof|Using evidence of other buyers’ behavior to influence a potential customer’s trust or choices.
`),
 ...section('2.1','canvas',`
1|Average order value|?Listed as a customer KPI without a definition or calculation.
1|Repeat customer rate|?Listed as a customer KPI without a definition or calculation.
`),
 ...section('2.3','research',`
1|Survey|Collecting answers from respondents through a set of questions.
1|Observation|Watching how people act instead of asking them to report their behavior.
1–2|Interview|Asking an individual questions to learn more about their experiences, choices, or reasons.
1–2|Focus group|Guiding a group discussion to gather opinions and reactions.
1|A/B testing|Showing different versions to different groups and comparing the measured outcomes.
1–2|Product testing|Having people try a product or prototype and collecting information about how it performs or what they think of it.
`),
 ...section('2.3','ideas',`
12|Market research|Gathering information about consumers’ needs or preferences to guide decisions and reduce uncertainty.
`),
 ...section('2.3','cp3',`
3|Customer preferences hypothesis|A testable prediction that a target customer prefers one feature or option over another for a stated reason.
5|Primary market research|Information the business collects directly through methods such as surveys, interviews, and observation.
5|Data visualization|An image or display designed to communicate the findings from research data.
`),
 ...section('2.3','frq',`
2, 4|Quantitative data|Numerical data that measures how many, how much, or how often.
2, 4|Qualitative data|Descriptive information used to understand experiences, concerns, or reasons behind customer behavior.
4|Sampling bias (selection bias)|A sample fails to represent the target population because the people chosen differ from the wider market in relevant ways.
4|Survivorship bias|?The rubric accepts it in a case involving experienced runners and does not give a standalone definition or distinguish it from sampling bias.
`),
 ...section('2.4','product',`
5|4 Ps of marketing|Product, price, place, and promotion, the four decisions about what to offer, how much it costs, where to sell it, and how to communicate it.
5|Product|The good or service offered, including its qualities, features, and the problems it solves.
6|Product-market fit|A product has sufficient customer demand to make the business viable.
8–11|Product development|Creating or improving an offering through research and iteration. The stages are ideation, validation, design, messaging, production, and launch.
10|Design (product development)|Determining features, sourcing materials, creating prototypes, and estimating production and delivery costs.
11|Messaging (product development)|Developing the overall marketing strategy, value proposition, and product positioning.
11|Value proposition|A statement of whom a product serves, what need it meets, and why it is preferable to alternatives.
11|Product positioning|Shaping how buyers perceive a product relative to competing options.
11|Production (product development)|Building the product, incorporating feedback, and matching output to customer demand.
11|Launch (product development)|Taking orders and delivering the final offering while marketing it to target segments.
12|Quality control|Checking and correcting production to keep an offering consistent and meet customer expectations.
12|Inspection|Checking products at different stages of production to identify problems.
17|Trademark|A legally protected name, symbol, or design that distinguishes a business or offering from its competitors.
17|Branding|Developing an identity for a business or product so customers recognize and distinguish it.
17, 25|Product differentiation|Making an offering distinct from alternatives in ways customers value.
25|Generic product|An unbranded good that typically works in a similar way to a branded product.
26|Product life cycle (PLC)|Stages a product moves through as demand and competition change.
28|Introduction stage|The stage with low initial sales and a focus on building awareness and demand.
28|Growth stage|The stage when sales and revenue rise rapidly and competitors begin to enter.
28|Maturity stage|The stage when sales growth levels off and businesses face stronger competition.
28|Decline stage|The stage when sales and demand fall as buyers move to alternatives or preferences shift.
`),
 ...section('2.4','cp4',`
2|Brand|The overall impression customers form of a business through expectations, experiences, and relationships.
3–5|Brand identity|The consistent visual and verbal elements a business uses to express its brand to customers.
3|Logo|A recognizable visual mark that communicates a brand’s identity.
5|Brand personality|The traits or overall character the brand aims to convey.
5|Mood board|A collection of visual references, such as images, colors, and textures, representing a brand’s style and personality.
8|Brand identity hypothesis|A testable prediction about how a particular brand element will affect how the target customer perceives the business.
`),
 ...section('2.5','price',`
5|Price|The amount a business charges for a product or service.
5|Cost|The money a business spends to produce and sell an offering.
6|Pricing strategy|A plan for how much to charge customers.
7|Value-based pricing (value pricing)|Setting a price based on what customers believe an offering is worth.
8|Cost-based pricing (cost-plus pricing)|Setting a selling price by adding a desired markup to the unit cost.
9|Markup|The amount added to cost. Percentage markup expresses that amount relative to cost.
9|Gross profit margin (profit margin in Topic 2.5)|The share of the selling price remaining after subtracting the unit cost.
12|Competitive pricing (price matching)|Setting prices with competitors’ prices as the benchmark.
13|Penetration pricing|Setting a low initial price to attract buyers and gain market share quickly.
16|Subscription pricing|Charging a recurring fee for continuing access to a good or service.
16|Bundle pricing|Selling multiple products together at a lower combined price.
16|Premium pricing|Charging more to signal quality or exclusivity.
16|Freemium pricing|Offering a free basic version and charging for premium features.
16|Psychological pricing|Setting prices in ways intended to make a product seem less expensive.
16|Dynamic pricing|Changing prices frequently based on demand, timing, or customer behavior.
16|Loss leader pricing|Charging a very low price for one item to attract shoppers who may buy additional items.
16|Pay-what-you-want pricing|Letting buyers choose how much to pay, sometimes subject to a minimum.
20|Pricing power|A firm’s ability to raise prices without losing customers.
21|Customer responsiveness|The extent to which customers change what or how much they buy when prices change.
21|Price elasticity of demand|A measure of how responsive demand is to a change in price.
21|Elastic demand|Demand that is relatively responsive to a price change.
21|Inelastic demand|Demand that is relatively unresponsive to a price change.
21|Substitute product|An alternative that a customer can buy instead, affecting how sensitive demand is to price.
23|Price collusion|Competitors agreeing to set prices instead of competing independently.
23|Price gouging|Sharply raising prices during a crisis or emergency when demand surges.
23|Price discrimination|Charging different customer groups different prices for the same offering. The slides distinguish this from unlawful discrimination based on protected characteristics.
`),
 ...section('2.5','cp6',`
4|Pricing strategy hypothesis|A testable prediction about what the target customer will pay and why that price reflects value or available alternatives.
5–6|Van Westendorp price sensitivity meter|A research tool that uses customers’ perceptions of prices to identify a potentially acceptable and optimal range. The checkpoint labels it supplemental to the AP exam.
6|Point of marginal cheapness (PMC)|The lower edge of the acceptable price range in the checkpoint graph, where the Too Cheap curve meets Not a Bargain.
6|Point of marginal expensiveness (PME)|The upper edge of the acceptable price range in the checkpoint graph, where Too Expensive meets Not Expensive.
7|Pricing menu|A list of products, services, packages, or add-ons available for purchase and their prices.
`),
 ...section('2.5','frq',`
5|Price skimming|?The rubric names it as an acceptable pricing label in a case and does not describe the strategy over time.
3, 5|Wholesale price|A price charged to a retailer or other intermediary that purchases goods for resale.
`),
 ...section('2.6','product',`
5|Place|How and where customers can buy a product, including physical, online, and delivery channels.
`),
 ...section('2.6','frq',`
3, 5|Distribution channel|The route a product takes to reach the end customer, directly or through an intermediary.
3, 5|Direct distribution (direct-to-consumer or DTC)|Selling directly to the customer through the business’s own channel.
3, 5|Indirect distribution|Selling through an intermediary such as a retailer that reaches the final customer.
`),
 ...section('2.7','product',`
5|Promotion|Advertising and other communication used to inform and persuade customers.
`),
 ...section('2.7','cp8',`
4–5|Marketing funnel|Stages a customer moves through from discovery to evaluation, purchasing, and continued engagement.
4–5|Promotional mix|The combination of promotional methods a business uses to move customers through the funnel.
5|Awareness|The stage when potential customers become familiar with the brand or offering.
5|Consideration|The stage when potential buyers evaluate the offering, learn its benefits, and decide whether to trust it.
5|Conversion|The stage when interested buyers are encouraged to make a purchase.
5|Loyalty|The stage focused on continuing customer relationships to generate repeat purchases and referrals.
12–13|Promotional campaign|An organized effort to communicate an offer or benefit to target customers and prompt a response.
12|Call to action (CTA)|A clear instruction telling the audience what to do next.
13|Promotional mockup|A realistic representation of what customers would see or experience from a promotion.
16|Marketing campaign hypothesis|A testable prediction connecting the message and promotional channel to a measurable audience response.
`),
 ...section('2.7','frq',`
3, 5|Sales promotion|A purchase incentive such as a time-limited offer or discount.
3, 5|Direct marketing|Sending a promotional message directly to selected customers.
`),
]

export type Formula={name:string;topic:Topic;source:Source;page:string;expression:string;variables:string;review?:true}
export const formulas:Formula[]=[
 {name:'Unit profit / value captured',topic:'1.1',source:'slides',page:'16',expression:'Unit profit = selling price − unit production cost',variables:'Selling price is what the customer pays for one unit. Unit production cost is what the firm spends to make that unit. The slide labels the dollar difference value captured.'},
 {name:'Profit',topic:'1.5',source:'vision',page:'23',expression:'Profit = revenue − costs',variables:'Revenue is sales income. Costs are the expenses incurred. Use amounts for the same period.'},
 {name:'Fixed cost per unit',topic:'1.8',source:'supply',page:'13',expression:'Fixed cost per unit = total fixed costs ÷ units produced',variables:'Use fixed costs and output for the same period. Higher production spreads the same fixed costs across more units.'},
 {name:'Customer acquisition cost (CAC)',topic:'2.1',source:'customers',page:'16',expression:'CAC = (marketing + advertising + sales acquisition costs) ÷ new customers acquired',variables:'Include costs used to acquire customers over a period and count new customers acquired in the same period.'},
 {name:'Customer lifetime value (CLV or LTV)',topic:'2.1',source:'frq',page:'1',expression:'LTV = total projected revenue or gross profit from one customer over the relationship',variables:'Use one customer’s anticipated relationship. The slides describe projected spending. The FRQ packet allows revenue or gross profit and does not specify a universal calculation.'},
 {name:'Cashback amount',topic:'2.1',source:'cp2',page:'7',expression:'Cashback = eligible purchase amount × cashback rate',variables:'The purchase amount is the eligible spending. Express the rate as a decimal before multiplying.'},
 {name:'Percentage markup on cost',topic:'2.5',source:'frq',page:'1, 5',expression:'Markup % = [(selling price − unit cost) ÷ unit cost] × 100',variables:'Selling price and cost refer to the same unit. The denominator is the unit cost.'},
 {name:'Gross profit margin percentage',topic:'2.5',source:'frq',page:'1, 5',expression:'Gross margin % = [(selling price − unit cost) ÷ selling price] × 100',variables:'Selling price and cost refer to the same unit. The denominator is the selling price.'},
 {name:'Cost-based selling price',topic:'2.5',source:'price',page:'8, 11',expression:'Selling price = unit cost + (unit cost × markup rate)',variables:'Unit cost is the cost for one item. Convert the desired markup percentage into a decimal rate.'},
 {name:'Average order value and repeat customer rate',topic:'2.1',source:'canvas',page:'1',expression:'Review needed',variables:'The canvas lists these customer KPIs without specifying the calculations.',review:true},
 {name:'Acceptable price range (Van Westendorp)',topic:'2.5',source:'cp6',page:'6',expression:'Acceptable price range = PMC to PME',variables:'PMC is the point of marginal cheapness and PME is the point of marginal expensiveness. Read both prices at the labeled curve intersections on the graph.'},
 {name:'Price elasticity of demand',topic:'2.5',source:'price',page:'21',expression:'Review needed',variables:'The slide explains elasticity qualitatively and does not supply an equation. The FRQ asks for an explanation of responsiveness.',review:true},
]
