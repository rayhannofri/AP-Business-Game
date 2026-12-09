import { businessStage } from './business-story'
import { YeezyFounder } from './YeezyFounder'
import { hasWardrobe, type Outfit } from './outfits'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { CanvasTexture, NearestFilter, RepeatWrapping, SRGBColorSpace, Vector3, type Group } from 'three'
import { canPlace, furniture, type Career, type Item, type ItemKind } from './engine.ts'

type V = [number, number, number]
const wood='#90604c', steel='#303b3d', cream='#edc79c', dark='#272c2d'
function Box({p,s,c,glow=false}:{p:V;s:V;c:string;glow?:boolean}){
 return <mesh position={p} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c} roughness={.9} emissive={glow?c:'#000000'} emissiveIntensity={glow?.45:0}/></mesh>
}
function Plant({p,small=false}:{p:V;small?:boolean}){
 return <group position={p} scale={small?.58:1}>
  <mesh position={[0,.19,0]} castShadow><cylinderGeometry args={[.26,.18,.36,8]}/><meshStandardMaterial color="#b77557"/></mesh>
  <Box p={[0,.37,0]} s={[.32,.04,.32]} c="#4a3b30"/>
  <Box p={[0,.64,0]} s={[.07,.55,.07]} c="#455331"/>
  {[[.15,.63,.02],[-.17,.74,-.04],[.08,.9,-.12],[-.07,1.04,.02],[.03,.79,.19]].map(([x,y,z],i)=><group key={i} position={[x,y,z]} rotation={[i*.21,0,i%2?.35:-.4]}><Box p={[0,0,0]} s={[.35,.16,.23]} c={['#6c8e46','#55753a','#83a751'][i%3]}/><Box p={[0,.08,0]} s={[.12,.025,.18]} c="#a3b365"/></group>)}
 </group>
}
function Shoe({p,c='#bb9b78',r=0}:{p:V;c?:string;r?:number}){
 return <group position={p} rotation={[0,r,0]}><Box p={[0,.045,0]} s={[.51,.09,.22]} c="#dfc8a1"/><Box p={[-.03,.12,0]} s={[.43,.09,.19]} c={c}/><Box p={[.12,.18,0]} s={[.17,.11,.18]} c={c}/><Box p={[-.015,.18,.015]} s={[.09,.03,.12]} c="#e1bf99"/></group>
}
function Carton({p,size=.58}:{p:V;size?:number}){
 return <group position={p}><Box p={[0,size*.36,0]} s={[size,size*.72,size*.78]} c="#bc8b5e"/><Box p={[0,size*.725,0]} s={[.09,.012,size*.79]} c="#e6b57e"/><Box p={[.10,size*.44,size*.392]} s={[.19,.12,.012]} c="#e4c9a1"/><Box p={[.10,size*.44,size*.40]} s={[.12,.025,.007]} c="#6b5743"/></group>
}
function Table({width=1.65,depth=.66}:{width?:number;depth?:number}){
 return <><Box p={[0,.8,0]} s={[width,.13,depth]} c={wood}/><Box p={[0,.87,0]} s={[width,.02,depth]} c="#bc8861"/>
 {[-1,1].flatMap(x=>[-1,1].map(z=><Box key={x+','+z} p={[x*(width/2-.1),.39,z*(depth/2-.09)]} s={[.085,.78,.085]} c={steel}/>))}</>
}
function Monitor({p}:{p:V}){
 return <group position={p}><Box p={[0,.05,0]} s={[.34,.1,.23]} c={steel}/><Box p={[0,.31,0]} s={[.64,.43,.18]} c="#2b3835"/><Box p={[0,.31,.098]} s={[.53,.33,.02]} c="#507b70" glow/>
 {[0,1,2].map(i=><Box key={i} p={[-.11+i*.03,.23+i*.075,.112]} s={[.19+i*.06,.019,.009]} c={i%2?'#d7b16e':'#a1d0a7'} glow/>)}
 <Box p={[0,.018,.33]} s={[.54,.036,.18]} c="#514f45"/>
 </group>
}
function Stitch({p}:{p:V}){
 return <group position={p}><Box p={[0,.05,0]} s={[.55,.1,.27]} c="#495852"/><Box p={[.16,.20,0]} s={[.21,.26,.22]} c="#ded5b6"/><Box p={[-.04,.32,0]} s={[.53,.16,.22]} c="#ded5b6"/><Box p={[-.24,.22,0]} s={[.08,.10,.09]} c="#b6a58b"/><Box p={[-.23,.14,0]} s={[.022,.09,.022]} c={steel}/><Box p={[.04,.43,0]} s={[.08,.08,.08]} c="#ad6556"/></group>
}
function Shelf(){
 return <>{[-.42,.42].flatMap(x=>[-.2,.2].map(z=><Box key={x+','+z} p={[x,.64,z]} s={[.07,1.28,.065]} c={steel}/>))}
 {[.15,.57,1.03].map((y,i)=><group key={y}><Box p={[0,y,0]} s={[.94,.08,.48]} c={wood}/>{i===2?<><Shoe p={[-.18,y+.04,.06]}/><Shoe p={[.18,y+.04,-.09]} c="#858774"/></>:<><Carton p={[-.22,y+.04,0]} size={.33}/><Carton p={[.22,y+.04,0]} size={.36}/></>}</group>)}</>
}
function Lamp(){
 return <><Box p={[0,.035,0]} s={[.34,.07,.34]} c={dark}/><Box p={[0,.66,0]} s={[.055,1.32,.055]} c={steel}/>
 <mesh position={[0,1.35,0]} castShadow><cylinderGeometry args={[.13,.29,.28,8]}/><meshStandardMaterial color="#cc9764" emissive="#d78e45" emissiveIntensity={.35}/></mesh>
 <pointLight position={[0,1.2,0]} intensity={4} color="#ffbc75" distance={3}/></>
}
function Equipment({kind}:{kind:ItemKind}){
 switch(kind){
  case 'shelf':return <Shelf/>
  case 'machine':return <><Table width={.9}/><Stitch p={[0,.9,0]}/></>
  case 'plant':return <Plant p={[0,0,0]}/>
  case 'lamp':return <Lamp/>
  case 'register':return <><Table width={.75}/><Box p={[0,.94,0]} s={[.38,.16,.31]} c="#334b46"/><Box p={[0,1.032,-.055]} s={[.30,.04,.10]} c="#adcc9d" glow/></>
  case 'sign':return <><Box p={[0,.5,0]} s={[.09,1,.14]} c="#57413b"/><Box p={[0,1.03,0]} s={[.85,.36,.16]} c="#d3a36f"/><Box p={[0,1.04,.09]} s={[.70,.07,.01]} c="#f4da9e" glow/></>
  case 'workbench':return <><Table width={.9}/><Box p={[0,.92,0]} s={[.34,.10,.24]} c="#596c61"/><Box p={[.27,.97,-.05]} s={[.10,.23,.13]} c="#a49071"/></>
  case 'storage':return <><Box p={[0,.67,0]} s={[.83,1.34,.50]} c="#87664e"/>{[.25,.65,1.04].map(y=><Box key={y} p={[0,y,.265]} s={[.25,.045,.035]} c="#d0ab77"/>)}</>
  case 'research':return <><Table width={.94}/><Monitor p={[0,.88,-.08]}/></>
 }
}
function Clickable({children,action}:{children:ReactNode;action?:()=>void}){
 return <group onClick={action?(e)=>{e.stopPropagation();action()}:undefined}>{children}</group>
}
function Character({p,jacket,skin,hair,action,walking=false,seed=0}:{p:V;jacket:string;skin:string;hair:string;action?:()=>void;walking?:boolean;seed?:number}){
 const body=useRef<Group>(null)
 const arm=useRef<Group>(null)
 const left=useRef<Group>(null)
 const right=useRef<Group>(null)
 useFrame(({clock})=>{
  const t=clock.elapsedTime+seed
  const stride=Math.sin(t*7)*(walking?.36:.035)
  if(body.current)body.current.position.y=Math.abs(Math.sin(t*(walking?7:3.3)))*(walking?.037:.023)
  if(arm.current)arm.current.rotation.x=Math.sin(t*4)*.24-.2
  if(left.current)left.current.rotation.x=stride
  if(right.current)right.current.rotation.x=-stride
 })
 return <Clickable action={action}><group position={p}><group ref={body}>
  {[-1,1].map((sign,i)=><group key={sign} ref={i?right:left} position={[sign*.105,.32,0]}><Box p={[0,-.11,0]} s={[.18,.28,.21]} c="#393c3b"/><Box p={[0,-.26,.04]} s={[.19,.12,.31]} c="#c9b694"/></group>)}
  <Box p={[0,.51,0]} s={[.40,.35,.28]} c={jacket}/><Box p={[0,.56,.145]} s={[.12,.23,.018]} c="#ded1ac"/>
  <Box p={[0,.81,0]} s={[.18,.15,.17]} c={skin}/><Box p={[0,1.02,0]} s={[.50,.44,.39]} c={skin}/>
  <Box p={[0,1.24,-.03]} s={[.54,.14,.43]} c={hair}/><Box p={[-.20,1.145,.105]} s={[.14,.15,.25]} c={hair}/><Box p={[.13,1.19,.17]} s={[.21,.12,.10]} c={hair}/>
  <Box p={[-.1,1.03,.2]} s={[.052,.064,.012]} c={dark}/><Box p={[.12,1.03,.2]} s={[.052,.064,.012]} c={dark}/><Box p={[.025,.94,.20]} s={[.12,.023,.013]} c="#704d3c"/>
  {[-1,1].map((sign,i)=><group key={sign} ref={i?arm:undefined} position={[sign*.26,.65,0]}><Box p={[0,-.08,0]} s={[.12,.20,.19]} c={jacket}/><Box p={[0,-.20,.055]} s={[.11,.10,.14]} c={skin}/></group>)}
 </group></group></Clickable>
}
function Floor({w,color}:{w:number;color:string}){
 const tex=useMemo(()=>{
  const cvs=document.createElement('canvas');cvs.width=128;cvs.height=96
  const ctx=cvs.getContext('2d')!
  ctx.fillStyle=color;ctx.fillRect(0,0,128,96)
  for(let y=0;y<96;y+=12){
   ctx.fillStyle='#593f3265';ctx.fillRect(0,y,128,1)
   for(let x=(y%3===0?(y*7)%32:0)-32;x<128;x+=32){
    ctx.fillStyle='#4e382959';ctx.fillRect(x,y,1,12)
    ctx.fillStyle='#f0c58437';ctx.fillRect(x+1,y+2,30,2)
    ctx.fillStyle='#63453134';ctx.fillRect(x+5,y+7,13+(y+x+64)%10,1)
   }
  }
  const t=new CanvasTexture(cvs);t.minFilter=NearestFilter;t.magFilter=NearestFilter;t.colorSpace=SRGBColorSpace;t.wrapS=RepeatWrapping;t.wrapT=RepeatWrapping;return t
 },[color])
 useEffect(()=>()=>tex.dispose(),[tex])
 return <><Box p={[0,-.18,0]} s={[w+.12,.35,6.12]} c="#48382e"/><Box p={[0,-.065,0]} s={[w+.07,.10,6.07]} c="#9c7051"/>
 <mesh position={[0,.002,0]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[w,6]}/><meshStandardMaterial map={tex}/></mesh></>
}
const colors=['#b88968','#d8bc8c','#918672','#78897b','#817367']
function Room({game,goal,placing,onPlace,onPick,board,angle,outfit,rackHover,onRackHover,onWardrobe,onComputer,onManage}:{game:Career;onManage?:(area:'finance'|'inventory'|'team'|'marketing'|'music'|'trophies')=>void;onComputer?:()=>void;angle:number;outfit?:Outfit;rackHover:boolean;onRackHover:(hover:boolean)=>void;onWardrobe:()=>void;goal:()=>void;placing:{kind:ItemKind;id?:number;turn:number}|null;onPlace:(x:number,z:number)=>void;onPick:(i:Item)=>void;board:boolean}){
 const w=game.expanded?9:7
 const view=((angle%4)+4)%4
 const back=view===0||view===3
 const left=view===0||view===1
 const [hover,setHover]=useState<[number,number]|null>(null)
 const [pos,setPos]=useState<V>([.7,0,1.62])
 const [atDesk,setAtDesk]=useState(false)
 const yeezy=hasWardrobe(game)
 const rackInteractive=yeezy&&!placing&&!board
 const rackLit=rackInteractive&&rackHover
 const deskX=2-w/2+.5-.14
 const deskZ=-1.67
 const move=useRef<Record<string,boolean>>({})
 const actor=useRef<Group>(null)
 const walking=useRef(false)
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{
   if(board || ['INPUT','SELECT','TEXTAREA','BUTTON'].includes((e.target as HTMLElement)?.tagName))return
   if(['w','a','s','d','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();move.current[e.key]=e.type==='keydown'}
  }
  const reset=()=>{move.current={}}
  window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',reset)
  return ()=>{window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',reset);reset()}
 },[board])
 useFrame((_,dt)=>{
  if(!actor.current||board||placing)return
  const k=move.current
  const x=Number(!!(k.d||k.ArrowRight))-Number(!!(k.a||k.ArrowLeft))
  const z=Number(!!(k.s||k.ArrowDown))-Number(!!(k.w||k.ArrowUp))
  const p=actor.current.position
  if(x||z){
   if(atDesk)setAtDesk(false)
   p.x=Math.max(-w/2+.2,Math.min(w/2-.2,p.x+x*dt*2.3))
   p.z=Math.max(-2.65,Math.min(2.7,p.z+z*dt*2.3))
   actor.current.rotation.y=Math.atan2(x,z)
  }
  if(walking.current!==Boolean(x||z)){walking.current=Boolean(x||z);setPos([p.x,0,p.z])}
 })
 const xx=(x:number)=>x-w/2+.5
 const zz=(z:number)=>z-2.5
 const selectFloor=(e:ThreeEvent<MouseEvent>)=>{
  if(placing||board)return
  e.stopPropagation()
  setAtDesk(false)
  setPos([e.point.x,0,e.point.z])
 }
 const workAtDesk=()=>{
  if(!yeezy||placing||board||!actor.current)return
  setPos([deskX,0,deskZ])
  actor.current.rotation.y=Math.PI
  setAtDesk(true)
 }
 return <>
 <Floor w={w} color={game.floor}/>
 <mesh position={[0,.005,0]} rotation={[-Math.PI/2,0,0]} onClick={selectFloor}><planeGeometry args={[w,6]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
 {back&&<><Box p={[0,1.41,-3.055]} s={[w+.14,2.82,.16]} c={game.wall}/>
 <Box p={[0,2.83,-3.06]} s={[w+.23,.11,.22]} c="#303c38"/>
 <Box p={[0,.10,-2.94]} s={[w,.16,.055]} c="#493c32"/>
 <group position={[-1.29,1.86,-2.94]}>
  <Box p={[0,0,0]} s={[2.58,1.35,.12]} c="#473e34"/>
  <Box p={[0,0,.069]} s={[2.41,1.18,.025]} c="#9cbab0" glow/>
  {[-1,-.7,-.34,.02,.43,.8].map((x,i)=><Box key={x} p={[x,-.41+(i%3)*.07,.091]} s={[.23,.34+(i%3)*.14,.012]} c={i%2?'#627f7c':'#748e87'}/>)}
  {[-1.24,0,1.24].map(x=><Box key={x} p={[x,0,.12]} s={[.073,1.29,.09]} c="#c49b71"/>)}
  <Box p={[0,-.64,.13]} s={[2.64,.09,.24]} c="#c49b71"/><Box p={[0,.19,.13]} s={[2.49,.045,.055]} c="#af906b"/>
 </group>
 <group position={[1.28,1.89,-2.95]}>
  <Box p={[0,0,0]} s={[1.08,1.23,.08]} c="#423a30"/><Box p={[0,0,.053]} s={[.97,1.12,.035]} c="#d5bc93"/>
  <group rotation={[0,0,.17]} position={[0,0,.082]}><Box p={[0,-.085,0]} s={[.69,.13,.012]} c="#736859"/><Box p={[-.04,.03,0]} s={[.59,.14,.012]} c="#a08562"/><Box p={[.13,.135,0]} s={[.26,.14,.012]} c="#8d7154"/></group>
  <Box p={[0,-.37,.083]} s={[.45,.026,.012]} c="#8f7a60"/>
 </group>
 </>}
 {left&&<>
 <Box p={[-w/2-.07,1.41,0]} s={[.16,2.82,6.14]} c={game.wall}/>
 <Box p={[-w/2-.07,2.83,0]} s={[.22,.11,6.23]} c="#303c38"/>
 <Box p={[-w/2+.035,.10,0]} s={[.055,.16,6]} c="#493c32"/>
 <group position={[-w/2+.05,1.86,-.55]} rotation={[0,Math.PI/2,0]}>
 <Box p={[0,0,0]} s={[1.42,.97,.1]} c="#423a30"/><Box p={[0,0,.062]} s={[1.30,.85,.04]} c="#ad835d"/>
 {[-.4,0,.42].map((x,i)=><group key={x} position={[x,i===1?-.13:.13,.092]} rotation={[0,0,i===1?.15:-.1]}><Box p={[0,0,0]} s={[.29,.38,.015]} c={i===1?'#e1b477':'#e4cfaa'}/><Box p={[0,.06,.01]} s={[.19,.023,.008]} c="#8c6c55"/><Box p={[-.03,-.04,.01]} s={[.14,.02,.008]} c="#8c6c55"/></group>)}
 </group>
 </>}
 <group position={[xx(2),0,zz(0)+.15]}><Table width={2.37}/><Clickable action={board||placing?undefined:onComputer}><group name="Office computer" position={[-.37,.89,-.08]}><Monitor p={[0,0,0]}/></group></Clickable><Shoe p={[.57,.88,.08]} r={.3}/><Plant p={[.97,.88,-.12]} small/></group>
 <Clickable action={yeezy&&!placing&&!board?workAtDesk:undefined}><group position={[deskX,0,deskZ]}><Box p={[0,.39,0]} s={[.44,.12,.42]} c="#594c40"/><Box p={[0,.62,.19]} s={[.44,.41,.12]} c="#675749"/><Box p={[0,.19,0]} s={[.09,.36,.09]} c={steel}/><Box p={[0,.055,0]} s={[.43,.07,.11]} c={steel}/></group></Clickable>
 <group position={[xx(5)+.27,0,-2.44]}><Table width={1.63}/><Stitch p={[.27,.88,-.02]}/><Box p={[-.47,.91,.08]} s={[.35,.07,.29]} c="#a67860"/><Box p={[-.49,.962,.06]} s={[.32,.035,.23]} c="#ccaf8a"/></group>
 <group name="Clothing rack" position={[xx(0)-.20,0,-.15]} rotation={[0,Math.PI/2,0]}>
  {rackInteractive&&<mesh position={[0,.80,0]} onPointerMove={()=>onRackHover(true)} onPointerOut={()=>onRackHover(false)} onClick={e=>{e.stopPropagation();onRackHover(false);onWardrobe()}}>
   <boxGeometry args={[1.52,1.43,.56]}/><meshBasicMaterial visible={false}/>
  </mesh>}
  {[-.71,.71].map(x=><group key={x}><Box p={[x,.73,0]} s={[.07,1.47,.07]} c={rackLit?'#e0aa6c':steel} glow={rackLit}/><Box p={[x,.07,0]} s={[.11,.12,.55]} c={steel}/></group>)}
  <Box p={[0,1.45,0]} s={[1.47,.065,.065]} c={rackLit?'#e0aa6c':steel} glow={rackLit}/>
  {colors.map((c,i)=><group key={c} position={[-.51+i*.245,1.1,0]}><Box p={[0,.25,0]} s={[.03,.17,.05]} c="#c1aa84"/><Box p={[0,0,0]} s={[.14,.43,.36]} c={c}/><Box p={[0,.064,.18]} s={[.13,.25,.12]} c={c}/><Box p={[.074,.12,0]} s={[.006,.03,.12]} c="#d3c3a2"/></group>)}
 </group>
 <Clickable action={!board&&!placing&&onManage?()=>onManage('inventory'):undefined}><group name="Inventory storage">
  <Carton p={[xx(0),0,1.68]} size={.68}/>{game.stock>20&&<Carton p={[xx(0)+.10,.49,1.65]} size={.46}/>}
  {game.stock>40&&<Carton p={[xx(1)-.14,0,1.53]} size={.52}/>}
 </group></Clickable>
 <Clickable action={!board&&!placing&&onManage?()=>onManage('finance'):undefined}><group name="Cash register" position={[xx(2)+.35,.88,zz(0)+.30]}>
  <Box p={[0,.06,0]} s={[.31,.12,.22]} c="#283d38"/><Box p={[0,.13,-.045]} s={[.22,.04,.08]} c="#8ba991" glow/>
 </group></Clickable>
 {businessStage(game)>=2&&<Box p={[xx(5),2.03,-3.01]} s={[1.56,.29,.06]} c={businessStage(game)>=4?'#e9b573':'#adbca4'} glow/>}
 {Array.from({length:businessStage(game)-1},(_,i)=><Character key={i} p={[xx(6)-i*.55,0,2.35-i%2*.43]} jacket={['#945f51','#8d8a61','#627b89','#8a7085'][i]} skin="#a87357" hair="#352a27" walking seed={i}/>)}
 <group position={[xx(6),0,.98]} rotation={[0,-Math.PI/2,0]}><Shelf/></group>
 <Clickable action={!board&&!placing&&onManage?()=>onManage('marketing'):undefined}><group name="Marketing meeting table" position={[xx(3)+.37,.015,.75]}>
  <Box p={[0,0,0]} s={[2.62,.022,1.83]} c="#6b7160"/>
  {[-1,1].map(z=><Box key={z} p={[0,.014,z*.80]} s={[2.47,.01,.065]} c="#a5a07d"/>)}
  {[-1,1].map(x=><Box key={x} p={[x*1.17,.014,0]} s={[.065,.01,1.66]} c="#a5a07d"/>)}
  <Table width={1.55} depth={.92}/><Box p={[-.29,.886,.06]} s={[.38,.034,.39]} c="#dfc8a3"/><Box p={[-.28,.91,.05]} s={[.24,.018,.045]} c="#8a7860"/><Shoe p={[.33,.88,-.13]} r={.15}/><Shoe p={[.33,.88,.17]} c="#7b7971" r={.15}/>
 </group></Clickable>
 <Clickable action={!board&&!placing&&onManage?()=>onManage('music'):undefined}><group name="Office record player" position={[xx(1),0,-2.45]}>
  <Box p={[0,.37,0]} s={[.48,.74,.38]} c="#6b514a"/><Box p={[0,.78,0]} s={[.44,.10,.34]} c="#303737"/>
  <mesh position={[0,.84,0]}><cylinderGeometry args={[.11,.11,.013,16]}/><meshStandardMaterial color="#221e28"/></mesh>
  <Box p={[.14,.849,.03]} s={[.025,.015,.19]} c="#d0a97f"/>
 </group></Clickable>
 {game.expansion?.achievements?.length&&<Clickable action={!board&&!placing&&onManage?()=>onManage('trophies'):undefined}>
  <group name="Trophy cabinet" position={[xx(7),0,-2.45]}><Box p={[0,.7,0]} s={[.53,1.4,.33]} c="#574840"/>
  {game.expansion.achievements.slice(0,6).map((award,i)=><group key={award} position={[-.15+i%2*.28,.35+Math.floor(i/2)*.38,.22]}>
   <Box p={[0,0,0]} s={[.12,.07,.10]} c="#987151"/><Box p={[0,.085,0]} s={[.075,.13,.06]} c="#e2ba77" glow/>
  </group>)}</group>
 </Clickable>}
 <group name="Office bookshelf and city window" position={[xx(4),0,-2.78]}>
  <Box p={[0,1.85,0]} s={[1.18,.69,.1]} c="#b28a68"/><Box p={[0,1.85,.06]} s={[1.04,.55,.04]} c="#728c8b"/>
  {[.09,.19,.26,.14].map((height,i)=><Box key={i} p={[-.39+i*.24,1.59+height/2,.09]} s={[.18,height,.045]} c="#506169"/>)}
  <Box p={[0,1.85,.122]} s={[.04,.56,.025]} c="#e3c298"/>
  <Box p={[0,.63,.08]} s={[1,.09,.32]} c="#88654f"/>
  {['#d0ac78','#9b6d6e','#758f78','#b294b9'].map((color,i)=><Box key={color} p={[-.35+i*.19,.77,.095]} s={[.135,.21,.18]} c={color}/>)}
 </group>
 <Plant p={[xx(0),0,-2.57]}/>
 <Character p={[1.38,0,-1.47]} jacket="#b17657" skin="#bc8564" hair="#392e2b" action={goal} seed={1}/>
 <group ref={actor} position={pos}>
  {yeezy?<YeezyFounder walking={walking.current} atDesk={atDesk} outfit={outfit}/>:<Character p={[0,0,0]} jacket="#53685b" skin="#bf8c6b" hair="#352d2b" walking={walking.current}/>}
 </group>
 {game.staff>0&&<Character p={[xx(5),0,1.98]} jacket="#657e8e" skin="#865b47" hair="#262a27" action={!board&&!placing&&onManage?()=>onManage('team'):undefined}/>}
 {game.items.filter(i=>!i.stored&&i.id!==placing?.id).map(i=><Clickable key={i.id} action={placing?undefined:()=>onPick(i)}><group position={[xx(i.x),0,zz(i.z)]} rotation={[0,i.turn*Math.PI/2,0]}><Equipment kind={i.kind}/></group></Clickable>)}
 {placing&&hover&&canPlace(game,...hover,placing.id)&&<group position={[xx(hover[0]),.035,zz(hover[1])]} rotation={[0,placing.turn*Math.PI/2,0]}><Equipment kind={placing.kind}/></group>}
 {placing&&Array.from({length:w*6},(_,i)=>{
  const x=i%w,z=Math.floor(i/w),valid=canPlace(game,x,z,placing.id),selected=hover?.[0]===x&&hover[1]===z
  return <mesh key={i} position={[xx(x),.035,zz(z)]} rotation={[-Math.PI/2,0,0]} onPointerOver={()=>setHover([x,z])} onPointerOut={()=>setHover(null)} onClick={e=>{e.stopPropagation();if(valid)onPlace(x,z)}}><planeGeometry args={[.94,.94]}/><meshBasicMaterial color={valid?furniture[placing.kind].color:'#b84d48'} transparent opacity={selected?.81:valid?.34:.23}/></mesh>
 })}
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.37,0]} receiveShadow><planeGeometry args={[65,65]}/><shadowMaterial opacity={.25}/></mesh>
 </>
}
function Camera({zoom,angle,pan,computerFocus,wide}:{zoom:number;angle:number;pan:number;computerFocus:boolean;wide:boolean}){
 const {camera,size}=useThree()
 const focus=useRef(new Vector3(0,.64,0))
 const look=useRef(new Vector3())
 const target=useMemo(()=>new Vector3(),[])
 useFrame(()=>{
  const az=.77+angle*Math.PI/2
  target.set(Math.sin(az)*13,10.4,Math.cos(az)*13)
  camera.position.lerp(target,.14)
  look.current.set(computerFocus?(wide?-2.37:-1.37):0,computerFocus?1.17:.64+pan,computerFocus?-2.37:0)
  focus.current.lerp(look.current,.13)
  camera.lookAt(focus.current)
  const desired=Math.min(size.width/12.3,size.height/9.25)*(computerFocus?2.15:zoom)
  camera.zoom+=(desired-camera.zoom)*.16
  camera.updateProjectionMatrix()
 })
 return null
}
function City(){
 return <group position={[0,-.7,0]}>
 <Box p={[0,-.12,0]} s={[12,.18,11]} c="#414b47"/>
 {Array.from({length:18},(_,i)=>{
  const x=(i%6-2.5)*1.62,z=(Math.floor(i/6)-1)*2.5-1,h=.5+(i*7%8)*.29
  return <group key={i} position={[x,0,z]}><Box p={[0,h/2,0]} s={[1.16,h,1.12]} c={['#425850','#80614e','#606d62','#999071'][i%4]}/>
  <Box p={[0,h,0]} s={[1.26,.13,1.20]} c="#303a36"/>
  {Array.from({length:Math.floor(h/.33)},(_,j)=><group key={j}>{[-.35,0,.35].map(a=><Box key={a} p={[a,.22+j*.33,.567]} s={[.17,.15,.015]} c={(i+j)%4?'#ddb273':'#67827d'} glow/>)}</group>)}
  </group>
 })}
 {[0,1,2,3].map(i=><Traffic key={i} i={i}/>)}
 </group>
}
function Traffic({i}:{i:number}){
 const r=useRef<Group>(null)
 useFrame(({clock})=>{if(r.current)r.current.position.x=((clock.elapsedTime*(.65+i*.1)+i*2.9)%13)-6.5})
 return <group ref={r} position={[0,0,i%2?2.78:4.05]}><Box p={[0,.14,0]} s={[.55,.20,.30]} c={i%2?'#c49764':'#708b83'}/><Box p={[.02,.27,0]} s={[.28,.13,.27]} c="#9ea39a"/><Box p={[.282,.14,.09]} s={[.015,.055,.07]} c="#ffdfad" glow/></group>
}
export function Studio({game,quality,night,zoom,angle,pan,computerFocus=false,...props}:{computerFocus?:boolean;game?:Career;quality:boolean;night:boolean;zoom:number;angle:number;pan:number} & Omit<Parameters<typeof Room>[0],'game'|'angle'>){
 return <Canvas orthographic camera={{position:[9,9,12],zoom:50,near:.1,far:90}} dpr={quality?1:.66} shadows={quality} gl={{antialias:false}} fallback={<p className="fallback">3D rendering is unavailable. Use the decision and management controls to continue.</p>}>
 <color attach="background" args={[night?'#202928':'#37423d']}/>
 <ambientLight intensity={night?.95:1.53}/>
 <directionalLight position={[3,7,5]} intensity={night?2.1:2.9} color={night?'#eeb77b':'#ffe0ae'} castShadow={quality} shadow-mapSize={[1024,1024]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-normalBias={.035}/>
 <directionalLight position={[-3,4,-6]} intensity={.8} color="#adcfc2"/>
 <Camera zoom={zoom} angle={angle} pan={pan} computerFocus={computerFocus} wide={Boolean(game?.expanded)}/>
 {game?<Room game={game} angle={angle} {...props}/>:<City/>}
 </Canvas>
}

function Storefront({ending,brand,opening=false,showcase=false,launchDay=false}:{ending:'successful'|'average'|'failed';brand:string;opening?:boolean;showcase?:boolean;launchDay?:boolean}){
 const {camera,size}=useThree()
 const light=useRef<import('three').AmbientLight>(null)
 const failed=ending==='failed',busy=ending==='successful'
 useFrame(({clock})=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,clock.elapsedTime/7)
  camera.position.set(10-5*motion,6-2*motion,13-2*motion)
  camera.lookAt(0,1,0)
  camera.zoom=Math.min(size.width/10,size.height/5.75)
  camera.updateProjectionMatrix()
  if(light.current)light.current.intensity=failed?Math.max(.34,1.4-clock.elapsedTime*.24):busy?2.0:1.15
 })
 const collectible=brand.toLowerCase().includes('pokémon')||brand.toLowerCase().includes('labubu')
 return <>
  <ambientLight ref={light} intensity={1.4}/>
  <directionalLight position={[3,6,5]} intensity={failed?.3:1.6} color="#ffe3be"/>
  <Box p={[0,-.13,0]} s={[9,.22,7]} c="#4c5d52"/>
  <Box p={[0,.01,2]} s={[8.8,.05,2.4]} c="#758074"/>
  {Array.from({length:9},(_,i)=><Box key={i} p={[-4+i,0,2]} s={[.025,.08,2.4]} c="#536960"/>)}
  <Box p={[0,1.43,-1.65]} s={[6.9,2.9,.19]} c="#5e7166"/>
  {[-1,1].map(side=><group key={side} position={[side*3.3,0,0]}>
   <Box p={[0,1.4,-.55]} s={[.2,2.85,2.25]} c="#596c63"/>
   <Box p={[0,1.4,1.22]} s={[.27,2.85,.31]} c="#344b49"/>
  </group>)}
  <Box p={[0,2.91,.55]} s={[7.15,.27,1.6]} c="#2f4543"/>
  <Box p={[0,2.81,1.37]} s={[6.3,.29,.11]} c={failed?'#655142':'#d7ad72'} glow={!failed}/>
  <Box p={[0,.01,-.28]} s={[6.4,.1,3.05]} c="#ab8868"/>
  <Box p={[2.1,.46,-.56]} s={[1.34,.91,.54]} c="#536e60"/>
  {[.42,.78,1.13].flatMap(y=>[-2.22,-.98,1.3].map(x=><group key={x+','+y} position={[x,y,-1.2]}>
   <Box p={[0,0,0]} s={[1.12,.07,.46]} c="#a78463"/>
   {(busy||y<.8)&&[-.26,.26].map(z=>collectible?<Carton key={z} p={[z,.04,0]} size={.26}/>:<Shoe key={z} p={[z,.04,0]} c={y>.7?'#d1b28d':'#7d9291'}/>)}
  </group>))}
  {!failed&&<Character p={[2.16,0,-1]} jacket="#728d87" skin="#bb8665" hair="#2c2626"/>}
  {!failed&&!opening&&Array.from({length:showcase?12:busy?8:2},(_,i)=><Shopper key={i} i={i} many={busy}/>)}
  {failed&&!launchDay&&<Box p={[0,1.29,1.29]} s={[1.38,2.55,.08]} c="#42524c"/>}
 </>
}
function Shopper({i,many}:{i:number;many:boolean}){
 const ref=useRef<Group>(null)
 const purchase=useRef<Group>(null)
 useFrame(({clock})=>{
  if(!ref.current)return
  const t=(clock.elapsedTime*.42+i*.79)%(many?8:6)
  const points=[[-3.9,2.25],[-1.6,2.25],[0,2.25],[0,.6],[-.75,-.25],[1.8,-.25],[.7,.8],[2.7,2.35],[4.1,2.35]]
  const j=Math.floor(t),a=points[j],b=points[j+1],u=t-j
  ref.current.position.set(a[0]+(b[0]-a[0])*u,0,a[1]+(b[1]-a[1])*u)
  ref.current.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1])
  if(purchase.current)purchase.current.visible=t>=5.1
 })
 return <group ref={ref}><Character p={[0,0,0]} jacket={['#9c856a','#7e9290','#a8726e','#83866f'][i%4]} skin={i%2?'#a8765f':'#cb9474'} hair="#372d2a" walking seed={i}/><group ref={purchase} visible={false}><Carton p={[.29,.2,.15]} size={.25}/></group></group>
}
export function BusinessCinematic({ending,brand,opening,showcase,launchDay}:{ending:'successful'|'average'|'failed';brand:string;opening?:boolean;showcase?:boolean;launchDay?:boolean}){
 return <section className={`business-cinematic cinematic-${ending}`} aria-label={`${ending} business storefront cinematic`}>
  <Canvas orthographic dpr={.85} gl={{antialias:false}} fallback={<p className="fallback">Storefront preview requires 3D rendering.</p>}>
   <color attach="background" args={[ending==='failed'?'#26352f':'#526961']}/>
   <Storefront ending={ending} brand={brand} opening={opening} showcase={showcase} launchDay={launchDay}/>
  </Canvas>
  <span className="cinematic-sign">{ending==='failed'&&!launchDay?'CLOSED':brand.toUpperCase()}</span>
 </section>
}
