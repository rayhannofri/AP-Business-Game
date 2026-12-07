import { useEffect, useRef } from 'react'
import type { Snapshot } from '../../server/party-game'

export const seats=[[.16,.38],[.34,.24],[.66,.24],[.84,.38],[.73,.72],[.27,.72]] as const
const palette=['#f18a79','#f6b48a','#addfce','#f2c462','#c6a9ef','#f780ae']
const W=480,H=270
const floor=(n:number)=>Math.round(n)
export function Arena({room,offset,crt}:{room:Snapshot|null;offset:number;crt:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null)
 const live=useRef({room,offset})
 live.current={room,offset}
 useEffect(()=>{
  const c=canvas.current?.getContext('2d')
  if(!c)return
  const ctx=c
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let frame=0,pufferX=W/2,pufferY=H*.53
  const box=(x:number,y:number,w:number,h:number,color:string)=>{
   ctx.fillStyle=color;ctx.fillRect(floor(x),floor(y),w,h)
  }
  const polygon=(points:number[][],color:string)=>{
   ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(floor(x),floor(y)):ctx.moveTo(floor(x),floor(y)))
   ctx.closePath();ctx.fillStyle=color;ctx.fill()
  }
  const stone=(x:number,y:number,width:number)=>{
   polygon([[x-width/2-3,y+4],[x-width/2+3,y-3],[x+width/2-2,y-3],[x+width/2+4,y+4],[x+width/2+2,y+14],[x-width/2,y+14]],'#142d43')
   polygon([[x-width/2-3,y+4],[x-width/2+3,y-3],[x+width/2-2,y-3],[x+width/2+4,y+4],[x+width/2-3,y+8],[x-width/2+3,y+8]],'#315968')
   box(x-width/2+4,y+1,width-8,2,'#51858a')
   for(let i=0;i<width-9;i+=8){
    box(x-width/2+5+i,y+9+(i%3),4,2,'#254458')
    if(i%3===0)box(x-width/2+5+i,y+3,3,1,'#75a19b')
   }
  }
  const krill=(x:number,y:number,index:number,time:number,dim:boolean)=>{
   const a=palette[index], bob=reduced?0:Math.sin(time*3+index)*1.4
   y+=bob
   ctx.globalAlpha=dim?.46:1
   polygon([[x-12,y+10],[x-20,y+6],[x-23,y+10],[x-19,y+14],[x-12,y+13]],'#713e59')
   polygon([[x-15,y+5],[x-9,y],[x+5,y+1],[x+12,y+7],[x+7,y+13],[x-7,y+15],[x-14,y+12]],a)
   box(x-10,y+10,14,3,'#9c5268');box(x-5,y+5,2,6,'#b66b78');box(x-11,y+7,2,4,'#bf7181')
   polygon([[x+3,y-8],[x+14,y-8],[x+17,y-4],[x+16,y+5],[x+6,y+7],[x+2,y+3]],a)
   const blink=!reduced&&Math.sin(time*2.3+index)>.993
   box(x+6,y-3,3,blink?1:4,'#253149');box(x+12,y-3,3,blink?1:4,'#253149')
   box(x+13,y-4,1,1,'#fff3d1');box(x+9,y+3,4,1,'#6c3854')
   polygon([[x+5,y-8],[x+5,y-14],[x-2,y-18],[x+1,y-18],[x+8,y-15],[x+8,y-8]],a)
   polygon([[x+12,y-8],[x+13,y-14],[x+20,y-17],[x+22,y-16],[x+16,y-13],[x+15,y-8]],a)
   box(x-6,y+14,3,3,a);box(x+3,y+13,3,4,a)
   ctx.globalAlpha=1
  }
  const fish=(x:number,y:number,r:number,tense:boolean,time:number)=>{
   const scale=r/24
   ctx.save();ctx.translate(floor(x),floor(y));ctx.scale(scale,scale)
   const hex=[[-18,-14],[-11,-21],[10,-21],[18,-15],[23,-7],[23,11],[15,20],[-13,20],[-22,13],[-24,-4]]
   polygon([[-23,-3],[-34,-12],[-36,5],[-24,12]],'#b6794f')
   polygon(hex,'#713e4b')
   polygon(hex.map(([px,py])=>[px*.92,py*.91-1]),tense?'#e49462':'#eab970')
   polygon([[-20,6],[-10,1],[11,1],[21,8],[15,17],[-12,18]],'#f5dfaa')
   for(let i=0;i<10;i++){
    const angle=(i+.3)*Math.PI/5
    const dx=Math.cos(angle),dy=Math.sin(angle)
    const base=19, tip=tense?29:25
    polygon([[dx*base-dy*3,dy*base+dx*3],[dx*tip,dy*tip],[dx*base+dy*2,dy*base-dx*2]],'#b16a50')
   }
   box(-14,-10,10,11,'#fff1c5');box(4,-10,10,11,'#fff1c5')
   const jitter=tense&&!reduced?Math.sin(time*19)*2:0
   box(-9+jitter,-8,4,7,'#30283b');box(7+jitter,-8,4,7,'#30283b')
   box(-13,-13,8,2,'#834852');box(6,-13,8,2,'#834852')
   if(tense){box(-3,4,6,5,'#743747');box(16,-9,3,5,'#a3d6da')}
   else{box(-4,5,8,2,'#743747');box(-2,7,4,1,'#743747')}
   box(-16,4,3,2,'#d07e60');box(13,4,3,2,'#d07e60')
   ctx.restore()
  }
  function draw(ms:number){
   const t=reduced?0:ms/1000
   const {room:r,offset:delta}=live.current
   const now=Date.now()+delta
   const water=ctx.createLinearGradient(0,0,0,H)
   water.addColorStop(0,'#123853');water.addColorStop(.55,'#0b243e');water.addColorStop(1,'#08172e')
   ctx.fillStyle=water;ctx.fillRect(0,0,W,H)
   for(let i=0;i<6;i++)polygon([[30+i*92,0],[44+i*92,0],[105+i*109,210],[63+i*109,210]],i%2?'#54a0ab13':'#72ced414')
   polygon([[0,168],[28,160],[54,173],[92,167],[146,192],[183,196],[224,186],[273,200],[323,186],[359,171],[407,183],[451,168],[480,161],[480,270],[0,270]],'#10283c')
   polygon([[0,218],[51,213],[78,222],[131,229],[192,224],[257,239],[310,228],[386,226],[420,214],[480,217],[480,270],[0,270]],'#0f2034')
   for(let i=0;i<100;i++){
    const x=(i*67+23)%W,y=220+(i*23)%47
    box(x,y,2+(i%4),1,['#234056','#18364c','#162c44'][i%3])
   }
   for(let i=0;i<18;i++){
    const x=(i*73+14)%W, y=239+(i*11)%27, h=11+(i*17)%35, sway=Math.sin(t*1.6+i)*3
    polygon([[x,y],[x-3+sway,y-h*.7],[x+1+sway,y-h],[x+4+sway,y-h*.48],[x+3,y]],i%3===0?'#286878':'#214d5c')
    if(i%2===0)polygon([[x,y],[x-11+sway,y-14],[x-17+sway,y-15],[x-9+sway,y-9],[x+2,y]],'#32616b')
   }
   for(const [x,y,side] of [[36,222,1],[441,232,-1],[117,249,-1],[365,252,1]]){
    polygon([[x-4,y],[x-2,y-25],[x+3,y-26],[x+3,y-12],[x+side*14,y-20],[x+side*15,y-12],[x+4,y]],'#875270')
    box(x-7,y-18,5,11,'#ae687b');box(x+side*12,y-23,3,6,'#bb7c85')
   }
   for(let i=0;i<34;i++){
    const x=(i*79+19)%W+Math.sin(t+i)*2,y=H-((t*(3+i%4)+i*23)%H)
    box(x,y,1,1,'#649fa7')
    if(i%3===0){box(x-2,y-1,2,1,'#79b8bd');box(x-2,y+1,1,2,'#3d7f92');box(x+1,y,1,2,'#3d7f92')}
   }
   stone(W/2,H*.62,119)
   const players=r?.players??[]
   seats.forEach(([sx,sy],i)=>{
    const x=sx*W,y=sy*H
    stone(x,y+16,61)
    const p=players.find(p=>p.seat===i)
    if(p||!r)krill(x,y-4,i,t,Boolean(p&&(!p.hearts||!p.online)))
   })
   const active=players.find(p=>p.id===r?.active)
   const slot=active&&seats[active.seat]
   const aimX=slot?W/2+(slot[0]*W-W/2)*.62:W/2
   const aimY=slot?H*.51+(slot[1]*H-H*.51)*.51:H*.53
   pufferX+=(aimX-pufferX)*.09;pufferY+=(aimY-pufferY)*.09
   const fill=r?.phase==='playing'&&r.deadline?Math.max(0,Math.min(1,1-(r.deadline-now)/Math.max(1,r.deadline-r.started))):0
   if(r?.pop){
    const age=1-Math.max(0,Math.min(1,(r.pop.until-now)/1050))
    for(let i=0;i<17;i++){
     const angle=i*Math.PI*2/17, distance=8+age*((i%4)*8+26)
     box(pufferX+Math.cos(angle)*distance,pufferY+Math.sin(angle)*distance,Math.max(1,4-floor(age*3)),Math.max(1,4-floor(age*3)),i%2?'#ffcc80':'#f0937b')
    }
   }else fish(pufferX+(fill>.78?Math.sin(t*21)*1.7:0),pufferY+Math.sin(t*2)*2,23+fill*15,fill>.70,t)
   frame=requestAnimationFrame(draw)
  }
  frame=requestAnimationFrame(draw)
  return()=>cancelAnimationFrame(frame)
 },[])
 return <div className={`puffer-art${crt?' puffer-crt':''}`}><canvas ref={canvas} width={W} height={H} aria-hidden="true"/></div>
}
