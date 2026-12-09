import { useEffect, useRef, useState } from 'react'
import { designAudiences, designCost, materials, packaging, validDesign, type Design } from './design'
import { unitCost, type Career } from './engine'
import { officeOf, productName, products, stockByProduct, type Office, type Product } from './office'
import './shoe-designer.css'

const ids=Object.keys(products) as Product[]
const shapes:Record<Product,number[][]>={
 runner:[[13,37],[21,29],[34,24],[45,14],[58,13],[67,22],[79,24],[86,19],[97,22],[103,39],[98,45],[18,45]],
 trail:[[10,35],[26,29],[40,21],[48,10],[64,11],[73,20],[80,23],[86,13],[100,13],[108,39],[104,45],[13,45]],
 court:[[9,36],[19,28],[30,26],[41,28],[57,19],[66,19],[74,24],[83,24],[88,20],[104,20],[109,37],[106,45],[13,45]],
}
const defaults=(product:Product,week:number):Design=>({
 name:products[product].name,color:products[product].color,trim:'#e4d6c5',
 material:'mesh',packaging:'standard',audience:designAudiences[0],release:week,
})
const money=(n:number)=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})

function ShoePreview({product,design,kind}:{product:Product;design:Design;kind:'shoe'|'toy'|'card'}){
 const canvas=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const ctx=canvas.current?.getContext('2d')
  if(!ctx)return
  const box=(x:number,y:number,w:number,h:number,color:string)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  box(0,0,124,64,'#292f35')
  for(let x=0;x<124;x+=8)box(x,0,1,64,'#353b41')
  for(let y=0;y<64;y+=8)box(0,y,124,1,'#353b41')
  box(9,49,104,5,'#1b242a')
  if(kind==='toy'){
   box(48,17,28,31,design.color);box(44,7,36,23,design.color);box(46,3,8,9,design.trim);box(70,3,8,9,design.trim)
   box(53,19,4,4,'#27242e');box(67,19,4,4,'#27242e');box(56,26,12,2,design.trim)
   const legs=product==='trail'?18:9
   box(51,42,8,legs,design.trim);box(65,42,8,legs,design.trim)
   return
  }
  if(kind==='card'){
   box(43,5,38,54,design.trim);box(46,8,32,48,design.color);box(49,13,26,23,design.trim)
   box(57,22,12,8,design.color);box(50,43,24,2,design.trim);box(50,49,18,2,design.trim)
   if(product!=='runner')box(48,11,28,3,'#fff3cd')
   return
  }
  const outline=shapes[product]
  ctx.beginPath()
  outline.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
  ctx.closePath()
  ctx.fillStyle=design.color;ctx.fill();ctx.strokeStyle='#151c25';ctx.lineWidth=2;ctx.stroke()
  box(13,39,92,5,design.trim);box(17,44,85,3,'#5d5360');box(26,40,66,1,'#fff2cf')
  for(let i=0;i<4;i++)box(44+i*5,21+i*2,8,2,design.trim)
  box(78,31,17,3,design.trim);box(92,27,8,3,design.trim);box(19,35,14,2,'#fff4d27a')
  if(design.material==='mesh')for(let x=28;x<90;x+=5)box(x,35-x%6,2,1,'#151c2570')
  if(design.material==='suede')for(let x=22;x<99;x+=6)box(x,34+x%4,3,1,'#fff8dd45')
  if(product==='trail')for(let x=13;x<106;x+=8)box(x,46,4,3,'#211f2b')
  if(product==='court')box(85,21,12,4,design.trim)
  if(design.packaging!=='standard'){
   box(91,53,25,8,design.packaging==='collector'?'#ac8259':'#65847b')
   box(91,56,25,1,design.trim)
  }
 },[product,design,kind])
 return <canvas ref={canvas} className="shoe-preview" width={124} height={64} role="img" aria-label={`${design.name} design preview`}/>
}

export function ShoeDesigner({game,canPlan,onSave}:{game:Career;canPlan:boolean;onSave:(update:(office:Office)=>Office,message:string)=>void}){
 const kind=game.name.toLowerCase().includes('labubu')?'toy':/pokémon|pokemon/i.test(game.name)?'card':'shoe'
 const label=kind==='shoe'?'shoe':kind==='toy'?'collectible figure':'card set'
 const labelFor=(id:Product)=>kind==='shoe'?products[id].name:(kind==='toy'?{runner:'Pocket Figure',trail:'Display Figure',court:'Collector Figure'}:{runner:'Starter Pack',trail:'Special Edition',court:'Collector Pack'})[id]
 const initial=(id:Product)=>({...defaults(id,game.week),name:labelFor(id)})
 const office=officeOf(game)
 const [product,setProduct]=useState(office.product)
 const [draft,setDraft]=useState(()=>office.designs?.[office.product]??initial(office.product))
 const [price,setPrice]=useState(office.price??game.price)
 const [quantity,setQuantity]=useState(office.quantity??38)
 const inventory=stockByProduct(game)
 const released=office.launched.includes(product)&&(office.designs?.[product]?.release??1)<=game.week
 const minWeek=released?draft.release:game.week
 const estimatedCost=designCost(unitCost,draft)
 const change=(value:Partial<Design>)=>setDraft(current=>({...current,...value}))
 return <div className="shoe-designer">
  <div className="os-products" aria-label={`Design styles for ${label}`}>{ids.map(id=><button key={id} className="os-product" aria-pressed={id===product} onClick={()=>{
   setProduct(id);setDraft(office.designs?.[id]??initial(id))
  }}><i aria-hidden="true" style={{background:office.designs?.[id]?.color??products[id].color}}/><strong>{office.designs?.[id]?productName(office,id):labelFor(id)}</strong>
   <small>{office.launched.includes(id)?inventory[id]+' in stock':'Prototype'}</small></button>)}</div>
  <div className="shoe-workbench">
   <div><ShoePreview product={product} design={draft} kind={kind}/><dl className="shoe-cost">
    <div><dt>Cost per new unit</dt><dd>{money(estimatedCost)}</dd></div>
    <div><dt>Estimated gross profit per new unit</dt><dd>{money(price-estimatedCost)}</dd></div>
    <div><dt>Estimated production outlay</dt><dd>{money(quantity*estimatedCost)}</dd></div>
   </dl></div>
   <div className="shoe-fields">
    <label className="field">Product name<input maxLength={32} value={draft.name} onChange={event=>change({name:event.target.value})}/></label>
    <label className="field">Upper color<input type="color" value={draft.color} onChange={event=>change({color:event.target.value})}/></label>
    <label className="field">Trim color<input type="color" value={draft.trim} onChange={event=>change({trim:event.target.value})}/></label>
    <label className="field">Material<select value={draft.material} onChange={event=>change({material:event.target.value as Design['material']})}>
     {Object.entries(materials).map(([id,item])=><option value={id} key={id}>{item.label}</option>)}
    </select></label>
    <label className="field">Packaging<select value={draft.packaging} onChange={event=>change({packaging:event.target.value as Design['packaging']})}>
     {Object.entries(packaging).map(([id,item])=><option value={id} key={id}>{item.label}</option>)}
    </select></label>
    <label className="field">Target customers<select value={draft.audience} onChange={event=>change({audience:event.target.value as Design['audience']})}>
     {designAudiences.map(audience=><option key={audience}>{audience}</option>)}
    </select></label>
    <label className="field">Production quantity<input type="number" min={0} max={140} value={quantity} onChange={event=>setQuantity(+event.target.value)}/></label>
    <label className="field">Retail price ($)<input type="number" min={70} max={300} value={price} onChange={event=>setPrice(+event.target.value)}/></label>
    <label className="field">Release week<input type="number" min={minWeek} max={game.week+1} disabled={released} value={draft.release} onChange={event=>change({release:+event.target.value})}/></label>
   </div>
  </div>
  <p>Material affects unit cost and customer appeal. Packaging affects unit cost and launch reputation. Targeting affects how well your offer matches the next campaign or expected buyers.</p>
  <p>Cash and space limit what you can make. A campaign decision with its own selling price takes priority that week.</p>
  <button className="gold" disabled={!canPlan||!validDesign(draft)||!released&&(draft.release<game.week||draft.release>game.week+1)||!Number.isInteger(price)||price<70||price>300||!Number.isInteger(quantity)||quantity<0||quantity>140}
   onClick={()=>onSave(current=>({...current,product,price,quantity,designs:{...current.designs,[product]:{...draft,name:draft.name.trim()}},
    launched:current.launched.includes(product)?current.launched:[...current.launched,product]}),`${draft.name.trim()} saved for Week ${draft.release}.`)}>{released?`Save ${label} design`:`Schedule ${label} release`}</button>
  {office.sales.filter(row=>row.product===product).slice(-5).reverse().map(row=><p key={row.week}>Week {row.week} · {row.made} made · {row.sold} sold · {money(row.revenue)} revenue</p>)}
 </div>
}
