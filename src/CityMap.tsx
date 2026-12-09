import { isVenue, remainingEarnings, venues, type VenueId } from './concert'
import { marketProfile } from './market'
import { useEffect, useMemo, useRef, useState } from 'react'
import { businessStage, stageNames } from './business-story'
import { cityOf, cityPrices, credit, districts, locations, unlocked, type CityAction, type District, type Location } from './city'
import { branchOverhead, branchReach, capacity, overhead, unitCost, type Career } from './engine'
import { officeOf, products } from './office'
import { hasWardrobe } from './outfits'
import './city.css'

const width=448
const doors=[74,174,274,374]
const money=(n:number)=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
const nodes=(district:District,hasVenue:boolean)=>(Object.entries(locations) as [Location,typeof locations[Location]][])
 .filter(([id,data])=>data.district===district&&(id!=='venue'&&!isVenue(id)||hasVenue))

function Street({week,night,skyline,shops,location,target,position}:{week:number;night:boolean;skyline:string;
 shops:ReturnType<typeof nodes>;location:Location|null;target:number;position:React.RefObject<number>}){
 const canvas=useRef<HTMLCanvasElement>(null)
 const walk=useRef(target)
 walk.current=target
 useEffect(()=>{
  const context=canvas.current?.getContext('2d')
  if(!context)return
  const ctx=context
  const lessMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
  const rainy=week%3===0
  let frame=0,last=0
  function box(x:number,y:number,w:number,h:number,color:string){
   ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function person(x:number,y:number,offset:number,color:string,walking:boolean){
   const step=walking?Math.round(Math.sin(offset)*2):0
   box(x-5,y+11,12,2,'#262239')
   box(x-4,y+3,4,8+step,'#2c2940');box(x+1,y+3,4,8-step,'#372f4b')
   box(x-5,y-6,11,10,color);box(x-3,y-13,7,7,'#bb866c');box(x-4,y-14,9,3,'#332536')
  }
  const start=performance.now()
  function draw(now:number){
   frame=requestAnimationFrame(draw)
   const delta=Math.min(65,now-(last||now))
   if(delta<25&&last)return
   last=now
   const time=lessMotion?0:(now-start)/1000
   const distance=walk.current-position.current
   position.current+=Math.sign(distance)*Math.min(Math.abs(distance),lessMotion?Math.abs(distance):Math.max(2,delta*.12))
   const dark=night||rainy
   box(0,0,width,184,dark?'#24243b':'#9a92a6')
   for(let i=0;i<16;i++){
    const tall=24+(i*31)%52
    box(i*30,99-tall,24+(i*3)%8,tall,skyline)
    for(let y=105-tall;y<86;y+=9)box(i*30+5,y,4,3,dark?'#c59775':'#b8acb2')
   }
   box(0,98,width,30,'#626176');box(0,126,width,41,'#372f46');box(0,167,width,17,'#60556d')
   for(let x=1;x<width;x+=30){box(x,118,29,1,'#85728a');box(x,146,13,2,'#7c6676')}
   shops.forEach(([id,shop],i)=>{
    const x=doors[i]-42
    if(id==='globe'){ctx.fillStyle='#51678b';ctx.beginPath();ctx.ellipse(x+42,51,51,32,0,0,Math.PI*2);ctx.fill()}
    if(id==='floating'){box(x-3,23,90,25,'#55392f');for(let p=0;p<4;p++)box(x+7+p*21,23,3,29,shop.color)}
    if(id==='theater'){box(x+5,30,74,21,'#7d526e');box(x+18,25,48,9,shop.color)}
    if(id==='hall'){box(x+3,27,78,12,'#745244');for(let p=0;p<3;p++)box(x+12+p*27,23,6,20,shop.color)}
    box(x,37,84,67,'#4c3b51');box(x-4,33,92,6,shop.color)
    for(let r=45;r<100;r+=9)for(let column=x+3;column<x+79;column+=15)box(column+r%3,r,10,1,'#655069')
    box(x+7,49,70,16,'#261f36')
    ctx.font='bold 7px monospace';ctx.textAlign='center';ctx.fillStyle=shop.color
    ctx.fillText(shop.sign,x+42,60)
    const windowColor=(week+i)%3===0?'#ae858e':'#c49b82'
    box(x+8,73,17,18,windowColor);box(x+59,73,17,18,windowColor)
    box(x+15,74,1,16,'#5b4960');box(x+66,74,1,16,'#5b4960')
    box(x+31,70,22,33,'#222139');box(x+34,74,16,27,location===id?shop.color:'#6e5370')
    box(x+45,90,2,2,'#f1c993')
    if(dark){
     box(x-2,85,2,24,'#322d42');box(x-6,83,10,4,'#efd195')
    }
   })
   for(let i=0;i<4;i++)person((time*(12+i*3)+i*114+44)%(width+20)-10,107+(i%2)*6,time*8+i,['#a37286','#678799','#ab9a73','#6a936f'][i],!lessMotion)
   const traffic=(time*39+80)%(width+66)-59
   box(traffic,142,52,12,'#ad677a');box(traffic+11,136,25,9,'#774b68')
   box(traffic+16,138,14,5,'#c09aaf');box(traffic+48,146,6,4,'#f3d39e')
   box(traffic+8,151,8,6,'#201c32');box(traffic+37,151,8,6,'#201c32')
   person(position.current,108,time*14,'#d4b17f',Math.abs(distance)>2)
   box(position.current-4,90,9,2,'#ffe6ac')
   if(rainy)for(let i=0;i<64;i++){
    const y=(i*61+time*98)%183
    box((i*37+y*.28)%width,y,1,4,'#a0a6c28e')
   }
  }
  frame=requestAnimationFrame(draw)
  return ()=>cancelAnimationFrame(frame)
 },[week,skyline,night,shops,location,position])
 return <canvas ref={canvas} width={width} height={184} className="city-street" role="img"
  aria-label={`Animated ${night?'night':'day'} street with pedestrians, traffic and ${week%3===0?'rain':'clear weather'}`}/>
}

export function CityMap({game,night,onAction,onStudio,onConcert,onShop}:{game:Career;night:boolean;
 onAction:(action:CityAction)=>boolean;onStudio:()=>void;onConcert:(id:VenueId)=>void;onShop:()=>void}){
 const [area,setArea]=useState<District>('foundry')
 const [location,setLocation]=useState<Location|null>(null)
 const [target,setTarget]=useState(doors[0])
 const [quantity,setQuantity]=useState(12)
 const [budget,setBudget]=useState(240)
 const [status,setStatus]=useState('')
 const position=useRef(doors[0])
 const district=districts.find(item=>item.id===area)!
 const hasVenue=hasWardrobe(game)
 const available=useMemo(()=>nodes(area,hasVenue),[area,hasVenue])
 const venueId=location==='venue'?'underpass':isVenue(location)?location:undefined
 const city=cityOf(game)
 const stage=businessStage(game)
 const travel=(id:District)=>{
  if(!unlocked(game,id))return
  setArea(id);setLocation(null);setStatus('');setTarget(doors[0]);position.current=10
 }
 const go=(id:Location,index:number)=>{
  setTarget(doors[index]);setLocation(id);setStatus('')
 }
 useEffect(()=>{
  const arrows=(event:KeyboardEvent)=>{
   if((event.target as HTMLElement)?.closest('input,textarea,select'))return
   if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault()
    setLocation(null);setStatus('')
    const direction=event.key==='ArrowLeft'?-1:1
    const routes=districts.filter(item=>item.id!=='music'||hasVenue)
    const next=routes[routes.findIndex(item=>item.id===area)+direction]
    if(next&&unlocked(game,next.id)&&((direction<0&&position.current<22)||(direction>0&&position.current>width-22))){
     setArea(next.id)
     position.current=direction>0?14:width-14
     setTarget(position.current)
    }else setTarget(p=>Math.max(13,Math.min(width-13,p+direction*18)))
   }
   if(event.key==='Enter'&&event.target===document.activeElement&&event.target instanceof HTMLElement&&event.target.classList.contains('city-walk')){
    event.preventDefault()
    const index=doors.findIndex(door=>Math.abs(position.current-door)<14)
    if(available[index])go(available[index][0],index)
   }
  }
  window.addEventListener('keydown',arrows)
  return ()=>window.removeEventListener('keydown',arrows)
 },[available,area,game])
 const run=(action:CityAction,message:string)=>setStatus(onAction(action)?message:'This option is unavailable right now. Check the requirements above.')
 const afterDark=night||game.week%2===0
 const crowd=game.week%3===0?'Rain':afterDark?'Clear night':'Clear day'
 const rival=marketProfile(game,'Adidas')
 const rivalPrice=rival.price
 return <div className="city-map">
  <header className="city-heading"><div><small>WEEK {game.week} · {crowd}</small><h3>{district.name}</h3></div><span>{stageNames[stage-1]}</span></header>
  <nav className="city-transit city-minimap" aria-label="District mini-map">{districts.filter(item=>item.id!=='music'||hasVenue).map(item=>
   <button key={item.id} aria-pressed={area===item.id} disabled={!unlocked(game,item.id)} onClick={()=>travel(item.id)}>
    {item.name}{!unlocked(game,item.id)&&<small>Opens at {stageNames[item.stage-1]}</small>}
   </button>)}</nav>
  <div className="city-walk" tabIndex={0} aria-label="Walk with Left or Right Arrow. Press Enter near a door.">
   <Street week={game.week} night={afterDark} skyline={district.skyline} shops={available} location={location} target={target} position={position}/>
  </div>
  <nav className="city-destinations" aria-label="Buildings on this street">{available.map(([id,shop],i)=>
   <button key={id} aria-pressed={location===id} onClick={()=>go(id,i)}>{shop.name}</button>)}</nav>
  <small className="city-guide">Use ← and → on the street. Walk past either edge to visit the next open district. Press Enter near a door. You can also select a building to walk there.</small>
  {location&&<section className="city-service" aria-label={locations[location].name}>
   <h4>{location==='corporate'&&city.branch?`${game.name} · Glass Mile branch`:locations[location].name}</h4>
   {location==='studio'&&<><p>Your headquarters, inventory and BusinessOS are inside.</p><button className="gold" onClick={onStudio}>Enter studio</button></>}
   {venueId&&<>
    <p>{venues[venueId].capacity.toLocaleString()} capacity · {money(venues[venueId].netPay)} net per show</p>
    {remainingEarnings(game,venueId)>0?<p>Locked · Earn {money(remainingEarnings(game,venueId))} more from concerts to enter.</p>
    :<button className="gold" onClick={()=>onConcert(venueId)}>Enter {venues[venueId].name}</button>}
   </>}
   {location==='warehouse'&&<>
    <p><strong>Ira</strong> · “Take stock home today for {money(unitCost)} per unit. Check your shelf space before you load up.”</p>
    <p>In stock · {game.stock}/{capacity(game)} · Cash · {money(game.cash)}</p>
    <label className="field">Units to order<input type="number" min={1} max={30} step={1} value={quantity} onChange={e=>setQuantity(+e.target.value)}/></label>
    <button className="gold" disabled={!Number.isInteger(quantity)||quantity<1||quantity>Math.min(30,capacity(game)-game.stock)||game.cash<quantity*unitCost}
     onClick={()=>run({type:'stock',quantity},`${quantity} units delivered for ${money(quantity*unitCost)}.`)}>Buy stock</button>
   </>}
   {location==='bank'&&<>
    <p><strong>Samira</strong> · “A credit advance puts {money(credit.cash)} in your account. The fixed fee makes the total due {money(credit.repayment)}. It’s a financing inflow, separate from sales.”</p>
    <p>Outstanding debt · <strong>{money(city.debt)}</strong></p>
    <div className="city-destinations"><button disabled={city.debt>0||city.transactions.some(tx=>tx.kind==='borrow'&&tx.week===game.week)}
     onClick={()=>run({type:'borrow'},`${money(credit.cash)} deposited. Your balance due is ${money(credit.repayment)}.`)}>Take credit advance</button>
    <button disabled={!city.debt||game.cash<=0} onClick={()=>run({type:'repay'},'Repayment recorded.')}>Repay {money(Math.min(1000,city.debt,Math.max(0,game.cash)))}</button></div>
   </>}
   {location==='rival'&&<>
    <p><strong>Dev, owner</strong> · “Our posted price is {money(rivalPrice)} this week. Customers compare our price with yours, so we watch the market before setting it.”</p>
    <p>Apex targets price-sensitive buyers. Its current simulated range has {rival.quality}% quality and {rival.stores} locations. {rival.campaign?'A promotion is running this week.':'The store is on its regular promotion schedule.'}</p>
    <button disabled={city.transactions.some(tx=>tx.kind==='benchmark'&&tx.week===game.week)}
     onClick={()=>run({type:'benchmark'},'Benchmark saved. The next trading decision gets +4 relevance.')}>Scout competitor</button>
   </>}
   {location==='shopping'&&<>
    <p><strong>Jo</strong> · “The shop has fixtures and storage. Buy something you can use in your current floor plan.”</p>
    <button className="gold" onClick={onShop}>Browse studio fixtures</button>
   </>}
   {location==='agency'&&<>
    <p><strong>Nico</strong> · “Book a local campaign for the current product. The budget is charged when the product trades and feeds into reach and consideration.”</p>
    <label className="field">Campaign budget<input type="number" min={1} max={2000} value={budget} onChange={e=>setBudget(+e.target.value)}/></label>
    <button disabled={!game.run&&game.mode!=='sandbox'||Boolean(officeOf(game).planned)||!Number.isInteger(budget)||budget<1||budget>Math.min(2000,game.cash)}
     onClick={()=>run({type:'campaign',ad:{product:officeOf(game).product,budget,channel:'Retail display',audience:'Commuters',cta:`Visit ${game.name} this week`}},'Campaign queued. Manage it or cancel it in BusinessOS.')}>Book a retail display</button>
    {officeOf(game).planned&&<p>{products[officeOf(game).planned!.product].name} already has a campaign queued.</p>}
   </>}
   {location==='properties'&&<>
    <p><strong>Vera</strong> · “The adjoining unit adds floor space and 70 stock capacity. It costs {money(cityPrices.expand)} plus {money(240)} in weekly overhead.”</p>
    <button disabled={game.expanded||stage<2||game.cash<cityPrices.expand} onClick={()=>run({type:'expand'},'The annex is ready. Your studio floor plan has expanded.')}>{game.expanded?'Annex already leased':'Lease studio annex'}</button>
    {!city.ownedAnnex&&<button disabled={stage<2||game.cash<(game.expanded?2400:5200)} onClick={()=>run({type:'purchase'},'The annex is now owned. Weekly annex rent has ended.')}>Purchase annex · {money(game.expanded?2400:5200)}</button>}
    {city.ownedAnnex&&<p>Owned annex · No weekly rent for the adjoining unit.</p>}
    {!game.expanded&&stage<2&&<p>Available once the business reaches Small business stage.</p>}
   </>}
   {location==='convention'&&<>
    <p><strong>Leah</strong> · “Meet buyers at the trade show. A {money(cityPrices.exhibit)} booth adds 15 relevance to your next sale and 2 reputation points.”</p>
    <button disabled={game.cash<cityPrices.exhibit||city.transactions.some(tx=>tx.kind==='exhibit'&&tx.week===game.week)}
     onClick={()=>run({type:'exhibit'},'Trade show complete. Buyer interest and reputation have increased.')}>Exhibit at the trade show</button>
   </>}
   {location==='corporate'&&<>
    <p>Growth financing · Receive $5,000 now and repay $5,500 through First City Bank.</p>
    <button disabled={city.invested||city.debt>0} onClick={()=>run({type:'investment'},'Growth funding deposited. Repay the balance at First City Bank.')}>Accept growth financing</button>
    <p><strong>Owen</strong> · “A branch on Glass Mile adds {branchReach} reach each trading week. Opening costs {money(cityPrices.branch)} and adds {money(branchOverhead)} to weekly overhead.”</p>
    <p>Cash needed to open with one week of overhead · {money(cityPrices.branch+overhead(game)+branchOverhead)}</p>
    <button disabled={city.branch||game.cash<cityPrices.branch+overhead(game)+branchOverhead}
     onClick={()=>run({type:'branch'},'Branch opened. Its reach and overhead apply from the next trade.')}>{city.branch?'Glass Mile branch open':'Open Glass Mile branch'}</button>
   </>}
   {status&&<p className="city-notice" role="status">{status}</p>}
  </section>}
 </div>
}
