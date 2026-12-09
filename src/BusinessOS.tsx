import { useEffect, useState } from 'react'
import { Glossary } from './glossary/Glossary'
import { audiences, channels, methods, officeOf, products, stockByProduct, type Ad, type Office, type Product } from './office'
import { unitCost, type Career } from './engine'
import { formulaItems, question } from './study'
import { StudyDesk } from './StudyDesk'
import { topics, type Scenario } from './curriculum'

type App='Marketing Manager'|'Competitor Research'|'Product Manager'|'Market Research'|'Finance'|'Business Email'|'Keywords & Definitions'
const apps:App[]=['Marketing Manager','Competitor Research','Product Manager','Market Research','Finance','Business Email','Keywords & Definitions']
const symbols=['▥','⌕','◩','▤','$','▱','▧']
const money=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n)
const rivals={
 Nike:{shoe:'Performance Trainer',price:150,position:'Performance and sport identity',buyers:'Training-focused buyers',demand:'High',strength:'Broad distribution and strong visibility',weak:'Less focused on small collectible releases'},
 Adidas:{shoe:'Retro Court',price:125,position:'Sport heritage and lifestyle',buyers:'Casual wear and retro style buyers',demand:'Moderate to high',strength:'Recognizable classic designs',weak:'Some buyers can switch easily among retro alternatives'},
 'New Balance':{shoe:'Daily Comfort Runner',price:135,position:'Fit and everyday comfort',buyers:'Commuters and fit-focused buyers',demand:'Moderate',strength:'Distinct fit-led positioning',weak:'Less appeal for scarcity-driven collectors'},
}
const keys=Object.keys(products) as Product[]
export function BusinessOS({game,scene,onUpdate,onBrief,onSound}:{game:Career;scene?:Scenario;onUpdate:(f:(office:Office)=>Office)=>void;onBrief:()=>void;onSound:()=>void}){
 const [elapsed,setElapsed]=useState(0)
 useEffect(()=>{const t=window.setInterval(()=>setElapsed(x=>x+1),1000);return()=>clearInterval(t)},[])
 const clock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'UTC'}).format(new Date(Date.UTC(2000,0,1,9,elapsed)))
 const [app,setApp]=useState<App|null>(null)
 const [notice,setNotice]=useState('')
 const office=officeOf(game)
 const last=game.history.at(-1)
 const stock=stockByProduct(game)
 const shop=office.planned
 const [ad,setAd]=useState<Ad>(shop??{product:office.product,budget:180,channel:channels[0],audience:audiences[0],cta:''})
 const [rival,setRival]=useState<keyof typeof rivals>(office.competitor as keyof typeof rivals??'Nike')
 const [product,setProduct]=useState<Product>(office.product)
 const [price,setPrice]=useState(office.price??game.price)
 const [quantity,setQuantity]=useState(office.quantity??38)
 const [method,setMethod]=useState<typeof methods[number]>(methods[0])
 const [sample,setSample]=useState<'Target buyers'|'Existing followers'>('Target buyers')
 const [formula,setFormula]=useState(formulaItems[0].id)
 const [calcResult,setCalcResult]=useState('')
 const [calcSession,setCalcSession]=useState(0)
 const canPlan=game.run?.phase==='decision'&&!game.run.studyOnly
 const select=(next:App|null)=>{setApp(next);setNotice('');onSound()}
 const update=(f:(x:Office)=>Office,message:string)=>{onUpdate(f);setNotice(message);onSound()}
 const options=<>{keys.map(k=><option key={k} value={k}>{products[k].name}</option>)}</>
 const adRow=office.ads.at(-1)
 const competitor=rivals[rival]
 const research=office.research
 const query=question(formula,false,game.week)
 return <section className="business-os">
  <nav className="os-launcher" aria-label="BusinessOS applications">{apps.map((name,i)=><button key={name} onClick={()=>select(name)} aria-pressed={app===name}><b aria-hidden="true">{symbols[i]}</b>{name}</button>)}</nav>
  {app&&<section className="os-window" aria-label={app}>
   <header><strong>{app}</strong><button aria-label="Close application" onClick={()=>select(null)}>×</button></header>
   <div className="os-content">
    {app==='Marketing Manager'&&<>
     <div className="inline os-fields">
      <label className="field">Product<select aria-label="Product" value={ad.product} onChange={e=>setAd({...ad,product:e.target.value as Product})}>{options}</select></label>
      <label className="field">Advertising channel<select aria-label="Advertising channel" value={ad.channel} onChange={e=>setAd({...ad,channel:e.target.value as Ad['channel']})}>{channels.map(x=><option key={x}>{x}</option>)}</select></label>
      <label className="field">Target audience<select aria-label="Target audience" value={ad.audience} onChange={e=>setAd({...ad,audience:e.target.value as Ad['audience']})}>{audiences.map(x=><option key={x}>{x}</option>)}</select></label>
      <label className="field">Budget ($)<input type="number" min={0} max={2000} value={ad.budget} onChange={e=>setAd({...ad,budget:+e.target.value})}/></label>
      <label className="field">Call to action<input value={ad.cta} maxLength={70} placeholder="Shop the collection" onChange={e=>setAd({...ad,cta:e.target.value})}/></label>
     </div>
     <p>Campaigns run when the promoted product trades. Channel and audience fit affect results. Spending is capped by available cash.</p>
     <button className="gold" disabled={!canPlan||!ad.cta.trim()||!office.launched.includes(ad.product)||!Number.isInteger(ad.budget)||ad.budget<1||ad.budget>Math.min(2000,game.cash)} onClick={()=>update(x=>({...x,planned:{...ad,cta:ad.cta.trim()}}),'Campaign queued.')}>Launch campaign</button>
     {shop&&<p>Queued · {products[shop.product].name} · {shop.channel} · {money(shop.budget)} <button onClick={()=>update(x=>({...x,planned:undefined}),'Campaign cancelled.')}>Cancel campaign</button></p>}
     {adRow&&<article className="card"><h3>Latest campaign · Week {adRow.week}</h3><p>{adRow.plan.cta} · {money(adRow.spend)} spent · {adRow.reach} additional reach · {adRow.sales} estimated incremental sales · {adRow.reach?((adRow.sales/adRow.reach)*100).toFixed(1):'0'}% conversion</p><p>Acquisition cost {adRow.acquired?money(adRow.spend/adRow.acquired):'—'}</p></article>}
    </>}
    {app==='Competitor Research'&&<>
     <p className="muted">Fictional simulation data. Prices, products, positioning and demand are illustrative.</p>
     <label className="field">Competitor<select aria-label="Competitor" value={rival} onChange={e=>setRival(e.target.value as keyof typeof rivals)}>{Object.keys(rivals).map(k=><option key={k}>{k}</option>)}</select></label>
     <dl className="os-list">{Object.entries({Product:competitor.shoe,'Simulated price':money(competitor.price),Positioning:competitor.position,'Target buyers':competitor.buyers,Demand:competitor.demand,'Competitive advantage':competitor.strength,Weakness:competitor.weak}).map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
     <button onClick={()=>update(x=>({...x,competitor:rival}),'Benchmark saved to this week’s business brief.')}>Save benchmark to brief</button>
    </>}
    {app==='Product Manager'&&<>
     <div className="os-products">{keys.map(k=><button className="os-product" key={k} aria-pressed={k===product} onClick={()=>setProduct(k)}>
      <i aria-hidden="true" style={{background:products[k].color}}/><strong>{products[k].name}</strong><small>{office.launched.includes(k)?stock[k]+' in stock':'Prototype'}</small>
     </button>)}</div>
     <div className="inline os-fields"><label className="field">Selling price ($)<input type="number" min={70} max={300} value={price} onChange={e=>setPrice(+e.target.value)}/></label>
      <label className="field">Next production quantity<input type="number" min={0} max={140} value={quantity} onChange={e=>setQuantity(+e.target.value)}/></label></div>
     <p>Available cash and capacity limit production. A specific pricing decision overrides the catalog price for that week.</p>
     <button className="gold" disabled={!canPlan||!Number.isInteger(price)||price<70||price>300||!Number.isInteger(quantity)||quantity<0||quantity>140} onClick={()=>update(x=>({...x,product,price,quantity,launched:x.launched.includes(product)?x.launched:[...x.launched,product]}),`${products[product].name} set for Week ${game.week}.`)}>{office.launched.includes(product)?'Save product plan':'Launch product'}</button>
     <p>Customer feedback · {game.quality>=75?'Buyers mention reliable build quality.':'Buyers ask for more consistent fit and durability.'}</p>
     <div className="statement">{office.sales.filter(s=>s.product===product).slice(-5).reverse().map(row=><div key={row.week}><span>Week {row.week} · {row.made} made · {row.sold} sold</span><strong>{money(row.revenue)}</strong></div>)}</div>
    </>}
    {app==='Market Research'&&<>
     <div className="inline os-fields"><label className="field">Method<select aria-label="Method" value={method} onChange={e=>setMethod(e.target.value as typeof method)}>{methods.map(x=><option key={x}>{x}</option>)}</select></label>
      <label className="field">Sample<select aria-label="Sample" value={sample} onChange={e=>setSample(e.target.value as typeof sample)}><option>Target buyers</option><option>Existing followers</option></select></label></div>
     <button className="gold" disabled={!canPlan} onClick={()=>update(x=>({...x,research:{method,sample,week:game.week}}),'Research completed. Findings are in the weekly brief.')}>Run research</button>
     {research&&<article className="card"><h3>{research.method} · {research.sample}</h3>
      <p>{research.method==='Focus group'?'Eight participants discussed materials, fit and convenience. Several would trade a lower price for greater durability.':research.method==='Observation'?'12 of 20 shoppers checked the sizing notes before proceeding. Observation shows what they did. It does not establish why.':research.method==='A/B test'?'With the same audience randomly split, the fit-guide page converted 12 of 60 visits and the original converted 7 of 60.':'16 of 24 respondents asked for clearer sizing. Survey responses capture stated preferences.'}</p>
      <p>{research.sample==='Existing followers'?'Selection bias risk: followers may be more loyal than the market you want to reach.':'The target-buyer sample is more relevant, but small results are directional.'}</p>
     </article>}
    </>}
    {app==='Finance'&&<>
     <dl className="os-list">{Object.entries({'Cash balance':game.cash,Revenue:last?.revenue??0,Expenses:(last?.cogs??0)+(last?.overhead??0)+(last?.marketing??0),Profit:last?.profit??0,'Production outlay':last?.production??0,'Decision and advertising spend':last?.marketing??0,'Unit production cost':unitCost}).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{money(value)}</dd></div>)}</dl>
     {last&&<p>Markup {((last.price-unitCost)/unitCost*100).toFixed(1)}% · Gross margin {((last.price-unitCost)/last.price*100).toFixed(1)}%</p>}
     <label className="field">Calculation challenge<select aria-label="Calculation challenge" value={formula} onChange={e=>{setFormula(e.target.value);setCalcResult('')}}>{formulaItems.map(x=><option value={x.id} key={x.id}>{x.name}</option>)}</select></label>
     {query&&!calcResult&&<StudyDesk key={formula+calcSession} questions={[query]} onRecord={(q,i)=>setCalcResult(q.choices[i].reason)}/>}
     {calcResult&&<><p>{calcResult}</p><button onClick={()=>{setCalcSession(x=>x+1);setCalcResult('')}}>Try again</button></>}
    </>}
    {app==='Business Email'&&<>
     <article className="card"><h3>{scene?.title??'Weekly trading update'}</h3><p>From {scene?.speaker??'Studio operations'} · Week {game.week}</p><p>{scene?.prompt??'Review the latest results before planning the next collection.'}</p>
      {scene&&<><small>Topic {scene.topic} · {topics[scene.topic][0]}</small><p><button className="gold" onClick={onBrief}>Open business decision</button></p></>}
     </article>
     {adRow&&<article className="card"><h3>From Marketing</h3><p>{adRow.reach} additional people reached and {adRow.sales} incremental purchases estimated. Compare awareness with conversion before expanding spend.</p></article>}
     {shop&&<article className="card"><h3>From Studio Operations</h3><p>The {products[shop.product].name} promotion will run when that product trades.</p></article>}
    </>}
    {app==='Keywords & Definitions'&&<Glossary/>}
    {notice&&<p role="status">{notice}</p>}
   </div>
  </section>}
  <footer><strong>BusinessOS</strong><span>{app??'Desktop'}</span><small>WEEK {game.week} · {clock}</small></footer>
 </section>
}
