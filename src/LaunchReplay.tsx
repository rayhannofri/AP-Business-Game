import { useEffect, useState } from 'react'
import type { Ledger } from './engine'
import './launch-replay.css'

const stages=['Preparing the shop','Delivery arrives','Doors open','Customers check out','Launch results']
export function LaunchReplay({row,name,remaining}: {row:Ledger;name:string;remaining:number}){
 const [at,setAt]=useState(0)
 const [restart,setRestart]=useState(0)
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const time=reduced?1:at
 const phase=Math.min(4,Math.floor(time*5))
 const salesProgress=Math.max(0,Math.min(1,(time-.57)/.37))
 const sold=Math.round(row.sold*salesProgress)
 const stock=remaining+row.sold-sold
 const people=Math.min(12,Math.ceil(row.sold/4))
 const cash=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
 useEffect(()=>{
  if(reduced||restart===-1)return
  const start=performance.now()
  let frame=0
  const tick=(now:number)=>{
   const value=Math.min(1,(now-start)/7500)
   setAt(value)
   if(value<1)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return ()=>cancelAnimationFrame(frame)
 },[restart,reduced])
 return <section className="launch-replay" aria-label={`${name} launch day replay`}>
  <header><strong>{name}</strong><span>{stages[phase]}</span></header>
  <div className={'launch-scene launch-phase-'+phase} aria-hidden="true">
   <div className="launch-store"><span>{name}</span><i/><b/><i/></div>
   {phase===0&&<div className="launch-worker"/>}
   {phase===1&&<div className="launch-delivery"><i/><i/><i/></div>}
   {phase>=2&&Array.from({length:people},(_,i)=><div key={i} className="launch-customer" style={{left:`${12+i*6.4}%`,animationDelay:`${i*.12}s`,background:['#a96d68','#5f837f','#b08b63','#7a6c99'][i%4]}}/>)}
  </div>
  <dl><div><dt>Delivered</dt><dd>{phase===0?0:row.made}</dd></div><div><dt>Sold</dt><dd>{sold}</dd></div>
   <div><dt>Stock remaining</dt><dd>{phase===0?Math.max(0,stock-row.made):stock}</dd></div><div><dt>Launch revenue</dt><dd>{cash.format(row.sold?sold*row.price:0)}</dd></div></dl>
  {phase===4&&<p>{row.sold===0?'The team waited, but no shoppers bought.':row.sold<8?'Only a few shoppers bought. The team still has stock to sell.':'Customers turned out for the release and the team fulfilled their orders.'}</p>}
  <button onClick={()=>{if(at<1&&!reduced){setAt(1);setRestart(-1)}else{setAt(0);setRestart(value=>value+1)}}}>{time<1?'Skip to results':'Replay launch'}</button>
 </section>
}
