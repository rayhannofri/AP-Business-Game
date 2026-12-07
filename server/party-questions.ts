import { topics, type Topic } from '../src/curriculum.ts'

export type Term = {name:string;definition:string;aliases:string[]}
export type Question = {id:string;prompt:string;topic:Topic;advanced:boolean;terms:Term[]}
const term=(name:string,definition:string,...aliases:string[]):Term=>({name,definition,aliases})
const question=(id:string,topic:Topic,prompt:string,terms:Term[],advanced=false):Question=>({id,topic,prompt,terms,advanced})
export const questions = [
 question('pestel','1.3','Name one PESTEL factor.',[
  term('Political','Government priorities and public policy that affect businesses.','politics'),
  term('Economic','Conditions such as inflation, income and interest rates.','economy'),
  term('Social','Changes in lifestyles, demographics and cultural expectations.','society','social cultural','sociocultural'),
  term('Technological','New tools, techniques and technology adoption.','technology'),
  term('Environmental','Ecological and climate-related pressures.','environment','ecological'),
  term('Legal','Laws and regulations a business must follow.','law','regulatory'),
 ]),
 question('research','2.3','Name a market research method.',[
  term('Survey','A consistent set of questions given to respondents.','questionnaire'),
  term('Observation','Watching how people behave rather than asking them to report it.','observational research'),
  term('Interview','A conversation designed to investigate a person’s views or experiences.','one on one interview'),
  term('Focus group','A moderated discussion with a small group.'),
  term('A/B testing','Comparing two versions to measure the effect of a change.','ab test','a b test','split test','split testing'),
  term('Product testing','Giving a product or prototype to users to observe its performance or collect feedback.','product test','prototype testing','user testing'),
 ]),
 question('prices','2.5','Name a pricing strategy used in the Unit 2 materials.',[
  term('Value-based pricing','Sets price using what customers perceive the product to be worth.','value pricing','value based'),
  term('Competitive pricing','Sets price using rival offers as a benchmark.','competition based pricing','competitor based pricing','competitive'),
  term('Cost-based pricing','Starts from unit cost and adds a markup.','cost plus','cost plus pricing','cost based'),
  term('Penetration pricing','Starts with a low price to attract customers and build share.','penetration','market penetration pricing'),
  term('Price skimming','Starts with a high price and lowers it over time.','skimming','skim pricing'),
 ]),
 question('bias','2.3','Name a bias that can distort market research.',[
  term('Sampling bias','A sample systematically fails to represent the market being studied.','selection bias','sample bias'),
  term('Survivorship bias','The sample focuses on those who remain or succeed and misses those who drop out.'),
 ],true),
 question('funnel','2.7','Name one of the four marketing funnel stages.',[
  term('Awareness','People discover the brand or product.','brand awareness'),
  term('Consideration','People evaluate how well the offering fits their needs.','evaluation'),
  term('Conversion','A prospective customer takes a desired action such as purchasing.','purchase'),
  term('Loyalty','Customers return, stay engaged or recommend the brand.','customer loyalty'),
 ]),
 question('segment','2.1','Name a customer data category used for segmentation in Topic 2.1.',[
  term('Demographic','Observable traits such as age, income or household structure.','demographics','demographic segmentation'),
  term('Psychographic','Interests, values, lifestyles and motivations.','psychographics','psychographic segmentation'),
 ]),
 ...([
  ['1.1','Revenue','Money a business earns from selling goods or services before it subtracts expenses.','sales revenue','sales'],
  ['1.1','Profit','What remains when a business subtracts expenses from revenue.','net profit','net income'],
  ['1.2','Competitive advantage','A meaningful advantage that helps customers choose one business over rivals.'],
  ['1.4','Pain point','A specific customer problem or frustration a business could address.','customer pain point'],
  ['1.4','Market gap','An unmet customer need or underserved opportunity within a market.','gap in the market'],
  ['1.4','Validation','Gathering evidence to test whether a business idea solves a real problem or has demand.','idea validation','market validation'],
  ['1.4','Minimum viable product','The simplest useful version released or tested to learn from customers.','mvp'],
  ['1.5','Mission statement','A statement about what a business does today, whom it serves and why.','mission'],
  ['1.5','Vision statement','A statement about the future a business wants to create.','vision'],
  ['1.6','External stakeholder','Someone outside the organization affected by its decisions, such as a customer or supplier.','external stakeholders'],
  ['1.8','Stockout','When a seller runs out of an item customers want to buy.','stock out'],
  ['1.8','Logistics','Coordinating the movement and storage of goods through a supply chain.'],
  ['2.1','Buyer persona','A profile representing a typical target customer’s traits, needs and motives.','customer persona','customer avatar'],
  ['2.1','Customer acquisition cost','Acquisition spending divided by the number of new customers acquired.','cac','cost of customer acquisition'],
  ['2.1','Customer lifetime value','Projected revenue or gross profit from a customer over the relationship.','clv','ltv','lifetime value'],
  ['2.3','Qualitative data','Descriptive evidence used to understand why people act or feel a certain way.','qualitative research','qualitative'],
  ['2.3','Quantitative data','Numerical evidence used to measure how many, how much or how often.','quantitative research','quantitative'],
  ['2.4','Product differentiation','Making a product distinct in ways that matter to buyers.','differentiation'],
  ['2.4','Product life cycle','The stages of introduction, growth, maturity and decline of a product.','plc','product lifecycle'],
  ['2.5','Markup','The amount above unit cost expressed as a percentage of unit cost.','markup percentage','percentage markup','markup on cost'],
  ['2.5','Gross profit margin','Gross profit divided by sales revenue, expressed as a percentage.','gross margin','gross margin percentage'],
  ['2.6','Direct distribution','Selling to the customer without a wholesaler or retailer acting as an intermediary.','direct channel','direct to consumer','dtc','direct sales'],
  ['2.7','Call to action','A prompt telling an audience what step to take next, such as signing up or buying.','cta'],
 ] satisfies [Topic,string,string,...string[]][]).map(([topic,name,definition,...aliases],i)=>
  question(`term-${i}`,topic,`Name the term: ${definition}`,[term(name,definition,...aliases)],i>=9)),
]

const normalize=(text:string)=>text.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/&/g,'and').replace(/[^a-z0-9]/g,'')
const canonical=(text:string)=>normalize(text.trim().split(/\s+/).map(word=>{
 if(word==='biases')return 'bias'
 if(word.length>4&&word.endsWith('ies'))return word.slice(0,-3)+'y'
 if(word.length>3&&word.endsWith('s')&&!word.endsWith('ss')&&!word.endsWith('us'))return word.slice(0,-1)
 return word
}).join(' '))
function oneEdit(a:string,b:string){
 if(Math.abs(a.length-b.length)>1)return false
 let i=0,j=0,edits=0
 while(i<a.length&&j<b.length){
  if(a[i]===b[j]){i++;j++;continue}
  if(++edits>1)return false
  if(a.length===b.length&&a[i]===b[j+1]&&a[i+1]===b[j]){i+=2;j+=2;continue}
  if(a.length>=b.length)i++
  if(b.length>=a.length)j++
 }
 return edits+(a.length-i)+(b.length-j)<=1
}
export function matchTerm(q:Question,answer:string){
 const key=canonical(answer)
 if(!key)return
 const names=(t:Term)=>[t.name,...t.aliases].map(canonical)
 const exact=q.terms.find(t=>names(t).includes(key))
 if(exact)return exact
 if(key.length<5)return
 const fuzzy=q.terms.filter(t=>names(t).some(name=>name.length>=5&&oneEdit(key,name)))
 return fuzzy.length===1?fuzzy[0]:undefined
}
export const topicLabel=(topic:Topic)=>topics[topic][0]
