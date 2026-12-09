type Criterion = { points: number; guide: string }
type Task = { prompt: string; criteria: Criterion[]; model: string }
const task = (prompt: string, model: string, ...criteria: (string | [number, string])[]): Task => ({
 prompt, model, criteria: criteria.map(item => typeof item === 'string' ? {points:1,guide:item} : {points:item[0],guide:item[1]}),
})
export const assessments = {
 '1': {
  title:'Mentor briefing · Validate the first launch',
  source:'Independent Case Study and Project Validation Practice, p. 1 · Parts B and C',
  scenario:'Your shop has $2,400 available for the first run. You can order 24 units or commit to 90. Each costs $65 to produce. Early interviews suggest customers distrust shipping estimates. A backup supplier charges $180 upfront but can step in if a shipment slips.',
  tasks:[
   task('Explain how you would test whether a reliable delivery estimate improves demand. Write a hypothesis, design a test and explain what you would measure.',
    'I predict that a confirmed delivery date will increase preorder conversion. Randomly split prospective buyers between two versions of the same listing, keeping price and product fixed. Compare paid preorders divided by listing visits. A higher conversion rate in the confirmed-date group would support the hypothesis. I would repeat the test with more buyers before ordering 90 units.',
    'States a testable hypothesis.', 'Identifies prospective buyers and comparable groups.', 'Changes the delivery information while holding other major variables constant.', 'Defines a measurable result.', 'Explains how the result would inform the launch and notes a limitation.'),
   task('Explain the launch’s main viability challenge. Calculate both production outlays and justify a response.',
    'The 24-unit test costs $1,560. The 90-unit run costs $5,850 and exceeds available cash. I would order 24 units and protect the remaining $840. The $180 backup reduces the risk of delayed orders or a stockout, but I would only pay if the expected cost of disruption justifies it.',
    'Identifies a viability risk from the scenario.', 'Calculates 24 × $65 = $1,560.', 'Calculates 90 × $65 = $5,850.', 'Recommends a feasible action and applies the cash constraint.', 'Explains when the backup supplier could justify its cost.'),
  ],
 },
 '2': {
  title:'Board briefing · The retail offer',
  source:'Unit 2 FRQ Formative — Marketing FRQ Practice & Scoring Rubric, pp. 3–4 · Practice Set 3',
  scenario:'Your shop sells a limited-edition product on its website for $145 per unit. It costs $65 to make. Buyers initially paid for exclusive design and customization. A national retailer offers $92 wholesale per unit at a price tied to competing shelf products and requires approval for discounts. Customers have several cheaper substitutes. To clear last season’s stock, your shop emails its subscribers a buy-one-get-one-half-off offer.',
  tasks:[
   task('Compare the two channels. Describe one advantage and one disadvantage of the retail arrangement.',
    'The website is direct distribution. The retailer is an intermediary in indirect distribution. The deal expands reach through stores, but it reduces margin from the lower per-unit selling price and limits access to shoppers’ data.',
    'Distinguishes direct website sales and indirect retail distribution.', 'Applies one retail advantage.', 'Applies one retail disadvantage.'),
   task('Identify the original pricing strategy and the strategy behind the retailer’s offer. Explain your shop’s pricing power in stores.',
    'The website uses value-based pricing because buyers pay for the perceived value of exclusivity and customization. The offer is wholesale pricing benchmarked to competing products. Retail pricing power is weaker because the retailer controls discounts and buyers can compare alternatives on the shelf.',
    'Identifies value-based pricing and connects it to buyer value.', 'Identifies wholesale or competitive pricing in the retail arrangement.', 'Explains weaker pricing power using the retailer’s restrictions or shelf competition.'),
   task('Calculate website markup on cost, website gross profit margin and wholesale gross profit margin. Explain the difference between markup and margin.',
    'Website markup is ($145 − $65) ÷ $65 × 100 = 123.1%. Website gross margin is $80 ÷ $145 × 100 = 55.2%. Wholesale gross margin is ($92 − $65) ÷ $92 × 100 = 29.3%. Markup uses cost as its base. Gross margin uses the selling price.',
    'Website markup is about 123.1%.', 'Website gross margin is about 55.2%.', 'Wholesale gross margin is about 29.3%.', 'Distinguishes cost and selling-price denominators.'),
   task('Explain whether demand is likely elastic or inelastic.',
    'Demand is likely elastic because the product is discretionary and buyers can switch to cheaper substitutes when the price rises.',
    'Identifies likely elastic demand.', 'Explains how available substitutes or the discretionary purchase make quantity demanded sensitive to price.'),
   task('Identify the two promotional tools used to clear old inventory.',
    'The percentage-off deal is a sales promotion. The email sent directly to subscribers is direct marketing.',
    'Identifies both sales promotion and direct marketing.'),
  ],
 },
} satisfies Record<'1'|'2', { title:string; source:string; scenario:string; tasks:Task[] }>

export const assessmentTotal = (unit:'1'|'2') => assessments[unit].tasks.reduce(
 (total, item) => total + item.criteria.reduce((points, criterion) => points + criterion.points, 0), 0)
