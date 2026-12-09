import type { CrowdVisual } from './concert-crowd'
import type { VenueId } from './concert'

export function stadiumArt(ctx:CanvasRenderingContext2D,id:VenueId,time:number,energy:number,light:string,effect:string,cue:CrowdVisual,performer:(x:number,y:number)=>void){
 const globe=id==='globe'
 const fill=(color:string,x:number,y:number,w:number,h:number)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
 fill(globe?'#080e27':'#100b15',0,0,480,244)
 const zoom=globe?1.38-Math.min(time/10,1)*.47:.88+Math.sin(time*.24)*.12
 ctx.save()
 ctx.translate(240,120);ctx.scale(zoom,zoom);ctx.translate(-240,-120)
 const tilt=Math.sin(time*.32)*12
 const platform=globe?0:Math.sin(time*.9)*8
 const glow=.19+energy*.42+(cue.peak?.21:0)
 const phones=effect==='phones'||cue.action==='phones'
 for(let deck=0;deck<4;deck++){
  const y=83+deck*25
  fill(globe?'#132444':'#241928',0,y,480,21)
  fill(globe?'#32496e':'#402935',0,y,480,2)
 }
 for(let i=0;i<(globe?3200:1600);i++){
  const x=(i*137)%493-6
  const y=111+(i*53)%151
  const pulse=(i*13+Math.floor(time*6))%29
  const jump=cue.peak?Math.round((Math.sin(time*8+y*.04)+1)*2):Math.floor(time*4+i)%7===0?2+cue.strength*3:0
  const phone=phones&&i%5===0
  fill(phone||pulse<3?'#d3eaff':pulse<8?'#6586b5':globe?'#293858':'#392b3c',x,y-jump,phone?2:y>190?2:1,phone?2:1)
  if(cue.strength>.2&&i%5===0)fill(phone?'#ffffff':'#b9aed4',x,y-jump-2,1,2)
 }
 if(globe){
  ctx.save();ctx.beginPath();ctx.arc(240,129,94,0,Math.PI*2);ctx.clip()
  const sky=ctx.createLinearGradient(0,34,0,220)
  sky.addColorStop(0,'#214c9a');sky.addColorStop(.52,'#4f89bf');sky.addColorStop(1,'#172b61')
  ctx.fillStyle=sky;ctx.fillRect(140,35,200,190)
  for(let i=0;i<20;i++){
   const x=132+(i*37+time*10)%209,y=62+i*7
   fill(i%3?'#9dc2de':'#c8dcea',x,y,29+i%6*5,3+i%4)
  }
  ctx.restore()
  ctx.strokeStyle='#80b4ef';ctx.lineWidth=2;ctx.beginPath();ctx.arc(240,129,94,0,Math.PI*2);ctx.stroke()
  ctx.globalAlpha=glow
  for(const x of [56,424]){
   const ray=ctx.createLinearGradient(x,28,240,211)
   ray.addColorStop(0,cue.peak?'#fff1bb':light);ray.addColorStop(1,'#7fbdff00')
   ctx.fillStyle=ray;ctx.beginPath();ctx.moveTo(x,21);ctx.lineTo(x+7,31);ctx.lineTo(240+(x-240)*.34,228);ctx.lineTo(240,211);ctx.closePath();ctx.fill()
  }
  ctx.globalAlpha=1
  fill('#141a30',174,202,132,7);fill(light,176,202,128,2)
  performer(240+Math.sin(time*.8)*14,186+(cue.action==='thanks'?3:0))
 }else{
  const y=68+platform+tilt
  ctx.strokeStyle='#b58c73';ctx.lineWidth=1
  for(const x of [124,154,328,356]){
   ctx.beginPath();ctx.moveTo(x-tilt/2,0);ctx.lineTo(x,y);ctx.stroke()
  }
  fill('#6e3922',117,y+3,248,21);fill(light,117,y,248,6);fill('#ffb567',133,y-2,214,3)
  const beam=ctx.createLinearGradient(0,y-48,0,y+5)
  beam.addColorStop(0,'#ff9f3900');beam.addColorStop(1,'#ffb45ebd')
  ctx.globalAlpha=glow;ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(215,y-54);ctx.lineTo(258,y-54);ctx.lineTo(279,y);ctx.lineTo(195,y);ctx.fill();ctx.globalAlpha=1
  const x=237+Math.sin(time)*10
  performer(x,y-16+(cue.action==='thanks'?3:0))
 }
 for(let i=0;i<5;i++){
  ctx.globalAlpha=glow*(effect==='fog'?.8:.4)
  const x=(i*129+time*23)%660-100
  const mist=ctx.createLinearGradient(x,0,x+120,0)
  mist.addColorStop(0,'#00000000');mist.addColorStop(.5,globe?'#87bdff':'#f2ac69');mist.addColorStop(1,'#00000000')
  ctx.fillStyle=mist;ctx.fillRect(x,153+i*13,120,8)
 }
 ctx.restore()
}
