export function pianoDuet(ctx:CanvasRenderingContext2D,time:number,energy:number,entrance:boolean,acknowledge=false){
 const box=(x:number,y:number,w:number,h:number,color:string)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
 const x=entrance&&time<1.2?448-(448-364)*time/1.2:364
 const seated=!entrance||time>=1.2
 const head=seated?Math.round(Math.sin(time*3)*(1+energy*2)):0
 box(339,106,26,4,'#30232c');box(343,110,3,12,'#17121a');box(359,110,3,12,'#17121a')
 box(375,96,4,25,'#171218');box(424,91,5,30,'#171218')
 ctx.fillStyle='#241b23';ctx.beginPath();ctx.moveTo(369,85);ctx.lineTo(389,60);ctx.lineTo(441,69);ctx.lineTo(431,87);ctx.closePath();ctx.fill()
 box(389,64,39,3,'#55404b');box(408,70,2,16,'#bb8958')
 box(369,85,66,12,'#16121a');box(369,86,43,5,'#dfcdb7')
 for(let k=0;k<8;k++)box(371+k*5,86,2,k%3===0?5:3,'#30272e')
 const y=(seated?84:74)+head-(acknowledge?2:0)
 const face=x-(acknowledge?3:0)
 box(x-7,y+10,15,17,'#16131b');box(x-4,y+11,8,12,'#f1e1d3')
 box(x-4,y+11,3,3,'#221b23');box(x+1,y+11,3,3,'#221b23')
 box(face-6,y-3,13,13,'#a06449');box(face-7,y-6,15,5,'#201822')
 box(face-5,y+5,11,5,'#4e3028');box(face-2,y+4,6,2,'#d69b78')
 box(face+(acknowledge?-4:3),y+1,2,1,'#201822')
 if(seated){
  box(x-6,y+24,13,10,'#201822');box(x+2,y+31,8,5,'#16131b')
  if(acknowledge){box(x-12,y+12,7,3,'#27212a');box(x-14,y+9,4,5,'#b37757')}
  for(let hand=acknowledge?1:0;hand<2;hand++){
   const reach=Math.floor((Math.sin(time*(5+hand*2)+hand*2)+1)*(4+energy*7))
   const px=372+reach+hand*7
   box(x+3,y+14,Math.max(4,px-x),3,'#27212a')
   box(px,85+Math.floor(Math.sin(time*9+hand)*1.5),4,3,'#b37757')
  }
 }else for(let foot=0;foot<2;foot++)box(x-6+foot*8,y+25,5,12+Math.sin(time*12+foot*3)*3,'#221c26')
}
