import type { Entry, Formula } from './data.ts'

const notes = new Map<string, string[]>(`
Business|A business makes something people can use and gets it to them.|Organize the work that goes into making or delivering an offering.|Name the offering and explain how it reaches customers.
Customer|The customer pays.|Track who places and pays for an order.|Identify the buyer, even if someone else uses the product.
Consumer|The consumer uses it.|Ask the person who uses the purchase what could be improved.|Identify the user. The customer and consumer can be different people.
Need|Something you must have to live or function.|Find a basic requirement the offering meets.|Explain why the requirement is essential.
Want|Something you would like to have.|Test whether buyers care about an optional feature.|Explain how it adds comfort, enjoyment, or status.
Revenue|Money from sales before costs.|Multiply the selling price by the number of units sold.|Use sales before deductions and show the units.
Profit|Sales money left after costs.|Subtract the applicable costs from the sales revenue.|State which costs you deducted and use the same period for costs and revenue.
Value creation|Give customers a benefit they care about.|Improve a feature that solves a problem buyers face.|Name the need and explain how the offering meets it.
Value capture|Keep part of the value the business creates.|Compare what customers pay with what it costs to serve them.|Separate the customer's benefit from the business's revenue or profit.
Competitive advantage|Something that helps a business do better than its rivals.|Compare one strength of the business with a competing offer.|Explain how that strength could raise market share or profit.
Economies of scale|Making more can make each unit cheaper on average.|Compare average unit costs before and after expanding output.|Explain why the average cost falls and distinguish it from total cost.
PESTEL|Six ways to look at outside changes that affect a business.|Review an external change before deciding how to respond.|Name the factor and explain its effect on a cost, customer, or business decision.
Pain point|A problem or frustration buyers want fixed.|Use customer interviews to find a problem worth solving.|Name a specific frustration and connect it to the proposed solution.
Market gap|A need existing sellers are not meeting well.|Compare buyer needs with the offers already available.|Explain what buyers need and what current options fail to provide.
Problem-solution fit|The idea solves the problem it was designed to fix.|Test whether customers can solve the identified problem with the offering.|Connect the features of the proposed solution to the specific customer problem.
Product-market fit|Enough customers want the offering to support the business.|Use sales evidence to judge whether demand supports continued operation.|Use evidence of demand and connect it to viability.
Minimum viable product (MVP)|Build just enough to test the idea.|Release the core feature to a small group and gather feedback.|Identify the core feature, the audience, and what the test should show.
Hypothesis testing|Collect evidence and check whether your prediction holds.|Compare buyer behavior in a small test before committing money.|State a testable prediction, the test, the measure, and what the result means.
Validation|Check whether customer evidence backs up the idea.|Show an early version to prospective buyers before a full launch.|State what you tested, who provided evidence, and what you learned.
Vision statement|Where the business wants to go and what it values.|Set a long-term direction before choosing priorities.|Describe an aspiration and the values behind it.
Mission statement|What the business does and how it works toward its goals.|Use current work to decide which customers or needs to focus on.|Describe what the business does and how that work supports its goals.
Stakeholder|Anyone involved in or affected by the business.|Check how a change affects staff, suppliers, and customers.|Name the stakeholder and explain the effect on them.
Limited liability|Owners generally risk what they invested.|Check which business debts an owner could owe personally.|Explain the limit to personal responsibility. Avoid claiming there is never an exception.
Unlimited liability|An owner's personal assets may be used to pay business debts.|Compare the risk to an owner's savings across business structures.|Explain why personal assets can be at risk.
Accounting|Record money coming in and going out.|Record sales and expenses before preparing a financial statement.|Distinguish recording and reporting transactions from planning how to use funds.
Finance|Plan how to pay for the business and use its money.|Compare paying for equipment with savings or borrowing.|Explain how the decision affects funding, cash, or future investment.
Fixed cost|A cost that stays the same as output changes within a relevant range.|Spread weekly rent across the units made that week.|Distinguish total fixed cost from fixed cost per unit.
Stockout|There is too little stock to fill orders.|Compare available inventory with expected orders before launch.|Explain how low stock can lead to missed sales or delays.
Demographics|Measurable facts about people.|Group customers using data such as age, income, or location.|Give measurable traits and explain why they matter to the offer.
Psychographics|What people care about and how they live.|Group customers by interests or values that shape their buying decisions.|Name a value, interest, or lifestyle and link it to motivation.
Market segmentation|Split the market into groups with shared traits.|Group possible buyers before picking whom to serve.|Name the groups, the basis for grouping, and why the differences matter.
Targeting|Focus on the buyers most likely to respond.|Choose a group and spend the campaign budget reaching it.|Justify the chosen group using evidence about its needs.
Sampling bias (selection bias)|Who you ask can skew what you learn.|Recruit likely customers outside the existing follower list.|Say who was sampled, who is missing, and how this could skew the result.
Quantitative data|Numbers tell you how many, how much, or how often.|Compare conversion rates between two store displays.|Give a numerical measure and explain what decision it informs.
Qualitative data|Descriptions help explain why people act as they do.|Read customers' comments about why they walked away from an offer.|Give a descriptive example and explain how it helps interpret behavior.
A/B testing|Compare what happens when two groups see different versions.|Show two groups the same offer with one planned difference and compare conversion.|Name the changed variable, explain how the groups are comparable, and state the outcome measure.
Customer acquisition cost (CAC)|How much the business spends to gain each new customer.|Divide acquisition-related sales and marketing costs by the new customers acquired.|Use eligible costs and acquired customers from the same period.
Customer lifetime value (CLV or LTV)|How much one customer is expected to bring in over the relationship.|Estimate what a returning customer may spend on later orders.|State whether the estimate uses revenue or gross profit and explain the period or repeat purchases.
Product differentiation|Give customers a reason to choose this offering.|Highlight a feature buyers value that rivals do not offer.|Name the difference, a competing option, and the customer benefit.
Brand|What customers think and expect when they encounter a business.|Look at how products, service, and reviews shape customer expectations.|Distinguish customer perception from visual and verbal identity.
Brand identity|What the business uses to show who it is.|Use consistent words, colors, and visuals across the storefront and ads.|Name design or language choices and connect them to the intended impression.
Markup|How much is added to the cost.|Compare the extra amount charged with what one unit costs to make.|Divide the amount above cost by unit cost for percentage markup.
Gross profit margin (profit margin in Topic 2.5)|The part of each sales dollar left after the cost of the product.|Measure how much of one sale is left after paying for the unit.|Divide the amount above unit cost by selling price. Markup uses unit cost.
Value-based pricing (value pricing)|Charge based on what buyers think the offer is worth.|Use buyer research to see what they would pay for a useful feature.|Tie the price to perceived value rather than just listing costs.
Cost-based pricing (cost-plus pricing)|Start with cost and add an amount on top.|Add a chosen markup to the cost of one unit.|Show the unit cost and markup used to reach the selling price.
Competitive pricing (price matching)|Use rivals' prices as a guide.|Compare similar offers before setting a selling price.|Name the comparable offer and explain how its price affects the decision.
Penetration pricing|Start low to attract buyers quickly.|Use a low launch price to encourage first purchases and gain market share.|Mention the introductory price and the goal of gaining market share.
Price elasticity of demand|How strongly quantity demanded reacts to price.|Check whether many customers stop buying after a small price rise.|Explain the likely direction and size of the change in quantity demanded, using case evidence.
Elastic demand|Quantity demanded changes a lot compared with price.|Assess whether a small price rise could send many buyers to substitutes.|Explain why alternatives or other case factors make buyers price-sensitive.
Inelastic demand|Quantity demanded changes little compared with price.|Check whether customers keep buying after a price increase.|Explain why buyers may continue purchasing, using evidence from the case.
Direct distribution (direct-to-consumer or DTC)|Sell straight to the buyer.|Take customer orders on the company website.|Identify the business and final customer, then explain one result of selling directly.
Indirect distribution|Use another business to reach the buyer.|Sell in bulk to a retailer that handles sales to shoppers.|Name the intermediary and explain a trade-off such as reach, control, data, or margin.
Marketing funnel|Follow buyers from first hearing about a product to buying again.|Find the stage where the largest share of potential buyers drop away.|Name the stage and describe the customer action it involves.
Awareness|Potential buyers find out the business exists.|Introduce the product to people who have never seen it.|Show how the action helps customers discover the offer.
Consideration|Buyers decide whether the offer is worth a closer look.|Help interested shoppers compare features or read reviews.|Explain how buyers evaluate benefits or decide whether to trust the offer.
Conversion|An interested buyer makes a purchase.|Track how many interested shoppers complete checkout.|Name the customer action and separate it from awareness or interest.
Loyalty|Customers stay connected and come back.|Reward repeat orders or invite happy buyers to refer friends.|Connect the action to repeat purchases or referrals.
Sales promotion|Give people a reason to buy now.|Use a limited-time discount to clear slow-moving stock.|Identify the incentive in the case and explain how it encourages a sale.
Direct marketing|Send a message straight to selected customers.|Email a promotion to opted-in customers.|Name the direct channel and the specific audience.
Brick-and-mortar|Customers visit a physical location.
E-commerce|Customers shop online.
Customer problem|Something gets in the customer's way.
Value|What makes the purchase worthwhile to the buyer.
Tangible value|The benefit comes from what customers can touch or use.
Intangible value|The benefit comes from things like reputation or service.
Market|Where buyers and sellers meet or trade.
Prevailing market price|The price buyers and sellers usually trade at.
Demand|What buyers want and can afford to buy.
Supply|What sellers are willing and able to offer.
Competition|Sellers try to win the same buyers.
Barriers to entry|Hurdles a new seller must clear.
Monopoly|One firm controls the market.
Oligopoly|A few large firms dominate the market.
Monopolistic competition|Many sellers compete with slightly different offers.
Perfect competition|Many sellers offer the same product and take the market price.
Business environment|What happens outside a firm can affect its plans.
Political factors|Government decisions can affect the business.
Economic factors|The economy changes what businesses and customers can afford.
Social factors|Changes in how people live can change what they buy.
Technological factors|New tools can change how a business operates or competes.
Environmental factors|Changes in nature can affect the business.
Legal factors|The business has to follow the rules that apply to it.
Entrepreneur|Someone takes a risk to start and grow a business.
Ideation|Come up with and develop ideas.
Entrepreneurial design thinking|Listen to customers, pin down the problem, and try solutions.
Prototype|Make an early version to learn what works.
Viability|Can the idea solve a real problem and earn money?
Hypothesis|A prediction you can check with evidence.
Customer feedback|What customers tell you about their experience.
Financial risk|The money spent might not earn a return.
Operational risk|Making or delivering the product may be harder than planned.
Market risk|Customers might not buy the new product.
Competitive risk|Rivals might offer something equally good or better.
Iteration|Improve the offering, get feedback, and improve it again.
Empathize|Listen to people and watch what they struggle with.
Define|Write down the specific problem customers share.
Ideate|Think of several possible solutions.
Test|Let customers try a simple version and see how they respond.
Core values|The principles the business tries to follow.
Company culture|How people in the business usually work and act.
Core competencies|Skills the business does especially well.
For-profit business|The business aims to make money and carry out its mission.
Social enterprise|The business seeks profit while working toward a social or environmental goal.
Nonprofit organization|Extra money goes back into the public mission.
Business ethics|Principles for deciding what the business should do.
Incentive structure|Rewards affect what people choose to do.
Fraud|Someone lies or tricks others for gain.
Financial misrepresentation|The accounts are distorted to make the business look healthier.
Corruption and bribery|Someone uses improper influence to gain an advantage.
Workplace harassment and discrimination|Workers face hostile conduct or unfair treatment based on protected traits.
Deceptive marketing and false advertising|Customers are misled about what they will get or pay.
Code of conduct|Written rules for how people should behave at work.
Ethical dilemma|Two important goals or values pull a decision in different directions.
Internal stakeholder|Someone inside the business has a stake in its decisions.
External stakeholder|Someone outside the business is affected by what it does.
Business structure|How a business is set up affects control, debt responsibility, and funding.
Sole proprietorship|One person owns the business and has no separate legal entity.
Liability|Who is legally responsible if the business owes money or has losses?
Partnership|Two or more owners share the business under an agreement.
Limited liability company (LLC)|Its owners generally have limited liability and can choose how to manage it.
Member (LLC)|An LLC owner is called a member.
Corporation|The business has its own legal identity and is owned by shareholders.
Shareholder|Someone who owns shares in a corporation.
Stock|A small share of ownership in a company.
Executive leadership|The leaders who set direction and oversee the business.
Outsourcing|Pay another company to do the work.
In-house|Have your own team do the work.
Sales and marketing|Learn what buyers want and help attract and keep them.
Research and development (R&D)|Create new offerings and improve existing ones.
Operations|Make and deliver the product or service reliably.
Human resources (HR)|Look after hiring, training, pay, and workplace policies.
Board of directors|Represents shareholders and guides company policy.
Department manager|Runs a specialist team and reports to executives.
CEO, CFO, and COO|Lead the business, its finances, and its operations, respectively.
Functional organizational structure|Group teams by the kind of work they do.
Artisan production|Skilled workers make customized goods, usually at a higher unit cost.
Mass production|Make many units with equipment and a production line.
Supply chain|Follow the product from its starting materials to the buyer.
Service supply chain|Follow the people and resources needed to deliver a service.
Retailer|The seller that deals with the final customer.
Merchandising|Decide what goods are shown, where they go, and how they are priced and promoted.
Inventory|Items the business still has available to sell.
Customer service|Help people with questions or problems around a purchase.
Logistics|Plan how goods, services, and information get where they need to go.
Supply chain risk|Something might interrupt supplies, production, or delivery.
Scaling operations|Handle more work while keeping operations efficient.
Globalization|Countries are increasingly connected through trade, people, and technology.
Economic interdependence|A disruption in one country can affect countries that depend on it.
Production process|The steps used to make or deliver the offering.
Raw materials acquisition|Get the inputs used to make the product.
Component manufacturing|Make the parts before putting them together.
Assembly|Put the parts together.
Warehousing|Store goods until they are needed.
Distribution|Get finished goods to stores or customers.
Marketing|Find out what customers want, then create and promote an offer.
Advertising|Send a message about the offer to potential buyers.
Customer data|Information that helps a business understand whom to serve.
Market segment|A group of similar buyers likely to respond in similar ways.
Target customer (target market)|The group the offer is meant to serve.
Customer profile (buyer persona)|A fictional person who represents the intended customer.
Customer relationships|Keep in touch with customers and give them reasons to return.
Data privacy|Keep customer information safe and use it responsibly.
Target customer hypothesis|A testable prediction about who will buy.
Value-add strategy|Give buyers an extra benefit they care about.
Loyalty program|Reward customers for coming back or referring others.
Customer relationship plan|Decide how to turn a first purchase into repeat business.
Cashback reward|Give the customer back part of what they paid.
Consumer behavior|Why and how people decide what to buy.
Rational decision-making|Think through the options before buying.
Habitual or routine decision-making|Buy by habit with little comparison.
Personal factors|A person's own circumstances help shape what they want and can afford.
Psychological factors|How buyers think and feel affects what they choose.
Social and cultural factors|People and social norms influence what buyers see as desirable.
Situational factors|What is happening at the time can affect the purchase.
Purchasing pattern|A pattern in when, how often, and how much someone buys.
Consumer protection laws|Rules meant to protect buyers from fraud and unsafe goods.
Cialdini’s seven principles of influence|Seven ways people can be persuaded.
Scarcity|Limited availability can make something more desirable.
Authority|People give more weight to advice from experts or authority figures.
Consensus|People often look at what others do before deciding.
Liking|People are more open to advice from someone they like.
Reciprocity|People may feel they should return a favor.
Consistency|People tend to act in ways that match their past choices or identity.
Unity|People are influenced by groups they feel part of.
Consequential purchasing decision|The stakes are high enough that buyers compare options carefully.
Social proof|Seeing what other buyers do can build trust or shape a choice.
Survey|Ask people the same prepared questions.
Observation|Watch how people act.
Interview|Ask someone questions to understand their point of view.
Focus group|Guide a small group conversation to hear people's views.
Product testing|Have people try the offering and see how it works for them.
Market research|Learn what customers need before making a decision.
Customer preferences hypothesis|Predict which option customers will prefer and why.
Primary market research|Collect new research data firsthand.
Data visualization|Show research findings in a visual form.
4 Ps of marketing|Choose what to offer, what to charge, where to sell, and how to promote it.
Product|What the business offers to solve a customer's problem.
Product development|Work through the steps that take an idea to launch or improve an existing offer.
Design (product development)|Decide what it will do, what it will use, and what it will cost to make and deliver.
Messaging (product development)|Decide what to tell customers about the offer and why it matters.
Value proposition|Tell buyers who the offer is for, what it solves, and why it is worth choosing.
Product positioning|Decide how buyers should see the product compared with rivals.
Production (product development)|Make the offering and adjust what you make to fit demand and feedback.
Launch (product development)|Start promoting, taking orders for, and delivering the finished offer.
Quality control|Catch and correct problems so the offering meets the expected standard.
Inspection|Examine a product for faults.
Trademark|A name, symbol, or design the law protects.
Branding|Develop an identity people can recognize and distinguish from competitors.
Generic product|A product sold without an identifying brand.
Product life cycle (PLC)|A product's sales and competition change as it moves through stages.
Introduction stage|Sales start low while customers learn about the new offer.
Growth stage|Sales rise fast and competitors begin to join in.
Maturity stage|Sales growth slows and competition increases.
Decline stage|Demand and sales fall as customers shift away.
Logo|The visual mark customers recognize.
Brand personality|The character the business wants its brand to project.
Mood board|Visual references that set the style for a brand.
Brand identity hypothesis|Predict how a change to the brand will affect customer perception.
Price|What the buyer is charged.
Cost|What the business spends.
Pricing strategy|How the business decides what to charge.
Subscription pricing|Customers pay repeatedly for continued access.
Bundle pricing|Several items cost less together.
Premium pricing|A high price signals quality or exclusivity.
Freemium pricing|The basics are free and extra features cost money.
Psychological pricing|Set a price that feels lower to buyers.
Dynamic pricing|Change the price as conditions or demand change.
Loss leader pricing|Price an item very low to draw customers in for other purchases.
Pay-what-you-want pricing|Let customers choose how much to pay.
Pricing power|The business can raise prices and keep customers.
Customer responsiveness|See how buying changes when price changes.
Substitute product|Something else the customer could buy to meet the same need.
Price collusion|Rivals agree on prices instead of setting them independently.
Price gouging|Raise prices sharply during a crisis or emergency.
Price discrimination|Different groups pay different prices for the same offer.
Pricing strategy hypothesis|Predict how much the chosen buyers will pay and why.
Van Westendorp price sensitivity meter|Ask people how they feel about prices to estimate a workable range.
Point of marginal cheapness (PMC)|The low end of the acceptable price range.
Point of marginal expensiveness (PME)|The high end of the acceptable price range.
Pricing menu|A list of offers and what each costs.
Wholesale price|What a reseller pays before selling the goods on.
Place|Where and how customers get the product.
Distribution channel|The route an offer takes to reach the final buyer.
Promotion|Tell people about an offer and give them a reason to act.
Promotional mix|The methods used together to promote an offer.
Promotional campaign|A planned set of messages aimed at getting a customer response.
Call to action (CTA)|Tell the audience what to do next.
Promotional mockup|Show how the promotion will look to customers.
Marketing campaign hypothesis|Predict what a message sent through a chosen channel will achieve.
`.trim().split('\n').map(line=>{
 const [term,...content]=line.split('|')
 return [term,content]
}))

const topicPractice: Record<Entry['topic'], [string,string]> = {
 '1.1':['Check what the offering gives customers and how the business earns money from it.','Use evidence about what the buyer pays for or what the user gains.'],
 '1.2':['Compare the business with a rival before changing its offer.','Explain the effect on competition, sales, or costs using case evidence.'],
 '1.3':['Check which outside changes could affect the next business decision.','Name the factor and link it to a specific effect on the business.'],
 '1.4':['Test an idea with potential customers before committing to a larger launch.','Link the method or risk to evidence from the case and the next decision.'],
 '1.5':['Check whether a planned change matches the business’s goals and values.','Explain how the principle guides a specific decision.'],
 '1.6':['Consider what a business choice would mean for the groups it affects.','Identify the affected people and explain the ethical trade-off.'],
 '1.7':['Check who takes responsibility for work, funding, or debts.','Name the role or structure and explain what it changes in the case.'],
 '1.8':['Review where delays, cost increases, or shortages could occur between production and sale.','Name the supply-chain activity and explain the effect on cost, timing, or stock.'],
 '2.1':['Use customer information to decide whom to serve and how to reach them.','Explain how the case evidence supports the customer or marketing decision.'],
 '2.2':['Investigate why buyers respond differently to the same offer.','Name the influence and explain how it changes a specific buying decision.'],
 '2.3':['Gather evidence before spending money on the next launch.','Name the method or data type and explain what conclusion the evidence supports.'],
 '2.4':['Review how the product or brand meets buyer needs compared with other offers.','Identify the feature, stage, or branding choice and explain its effect using the case.'],
 '2.5':['Compare selling price, unit cost, buyer response, and rival offers before changing the price.','Show the calculation or explain the pricing choice using specific case evidence.'],
 '2.6':['Compare a company sales channel with a retail partner before choosing how to sell.','Name the route to market and explain a trade-off using evidence.'],
 '2.7':['Check where customers stop moving from discovery toward repeat purchases.','Name the technique or funnel stage and explain the customer response.'],
}

export function keywordGuidance(entry: Entry | Formula, application?: string, business?: string) {
 if(entry.review)return undefined
 const authored=notes.get('term' in entry?entry.term:entry.name)
 const [practice,tip]=topicPractice[entry.topic]
 const example=authored?.[1]??practice
 const context=business ? `For ${business}, ${example[0].toLowerCase()}${example.slice(1)}` : example
 return {
  simple:authored?.[0]??('definition' in entry?entry.definition:entry.expression),
  application:business&&application?`${business} · ${application}`:application??context,
  tip:authored?.[2]??('expression' in entry?'Write the formula, substitute the case numbers, and label the result.':tip),
 }
}
