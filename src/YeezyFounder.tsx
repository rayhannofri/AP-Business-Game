import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, NearestFilter, SRGBColorSpace, type Group, type Texture } from 'three'

import { defaultOutfit, type Outfit } from './outfits'

type Point = [number,number,number]
type Paint = (ctx:CanvasRenderingContext2D)=>void

function pixels(width:number,height:number,paint:Paint){
 const canvas=document.createElement('canvas')
 canvas.width=width
 canvas.height=height
 paint(canvas.getContext('2d')!)
 const texture=new CanvasTexture(canvas)
 texture.colorSpace=SRGBColorSpace
 texture.magFilter=NearestFilter
 texture.minFilter=NearestFilter
 return texture
}

function stamp(ctx:CanvasRenderingContext2D,x:number,y:number,rows:string[],palette:Record<string,string>){
 rows.forEach((row,dy)=>Array.from(row).forEach((pixel,dx)=>{
  const color=palette[pixel]
  if(color){ctx.fillStyle=color;ctx.fillRect(x+dx,y+dy,1,1)}
 }))
}

function Block({at,size,color,map}:{at:Point;size:Point;color?:string;map?:Texture}){
 return <mesh position={at} castShadow receiveShadow>
  <boxGeometry args={size}/>
  <meshStandardMaterial key={map?.uuid??'solid'} color={color??'#ffffff'} map={map??null} roughness={.95}/>
 </mesh>
}

const skin='#9d6848'
const shade='#835438'
const hair='#191617'
const glasses='#14161a'

export function YeezyFounder({walking,atDesk,outfit=defaultOutfit}:{walking:boolean;atDesk:boolean;outfit?:Outfit}){
 const body=useRef<Group>(null)
 const head=useRef<Group>(null)
 const leftLeg=useRef<Group>(null)
 const rightLeg=useRef<Group>(null)
 const leftKnee=useRef<Group>(null)
 const rightKnee=useRef<Group>(null)
 const leftArm=useRef<Group>(null)
 const rightArm=useRef<Group>(null)
 const leftElbow=useRef<Group>(null)
 const rightElbow=useRef<Group>(null)
 const {fabric,lapels,face,knit,underlayer}=useMemo(()=>({
  fabric:pixels(24,24,ctx=>{
   ctx.fillStyle='#848386'
   ctx.fillRect(0,0,24,24)
   for(let i=0;i<24;i+=6){
    ctx.fillStyle='#626166'
    ctx.fillRect(i,0,1,24)
    ctx.fillRect(0,i,24,1)
    ctx.fillStyle='#a7a5a2'
    ctx.fillRect(i+2,0,1,24)
    ctx.fillRect(0,i+2,24,1)
   }
  }),
  lapels:pixels(24,20,ctx=>{
   for(let y=0;y<19;y++){
    const inset=Math.floor(y*.31)
    ctx.fillStyle='#4b494c'
    ctx.fillRect(3+inset,y,18-inset*2,1)
    ctx.fillStyle=y<5?'#e0dcd2':'#f4f0e5'
    ctx.fillRect(5+inset,y,14-inset*2,1)
   }
   stamp(ctx,7,0,['CCC..CCC','.CC..CC','..C.C','....B','....B'],{C:'#fffdf6',B:'#b9b6ad'})
   stamp(ctx,11,7,['B','.','.','B','.','.','B'],{B:'#b4b1a7'})
   stamp(ctx,16,4,['.RR.RR.','RHHHRHR','RRKRRRR','.RRKKR.','..RKR..','...R...'],{R:'#e63449',H:'#ff7b80',K:'#612233'})
  }),
  face:pixels(28,24,ctx=>{
   stamp(ctx,0,0,['HHHHHHHHHHHHHHHHHHHHHHHHHHHH','HHHHHHHHHHHHHHHHHHHHHHHHHHHH','HHHHHHHHHHHHHHHHHHHHHHHHHHHH','HHH.H...................HHHH','HH.......................HHH','H.........................HH'],{H:hair})
   for(const x of [1,16]){
    stamp(ctx,x,7,['..FFFFFFFF.','.FFGGGGGGFF','FFGLLGGGGGF','FFGLGGGGGGF','.FGGGGGGGF.','..FFFFFFF..'],{F:glasses,G:'#232328',L:'#595457'})
   }
   stamp(ctx,12,9,['FFFFF','F...F','..S..','..NS.','..NS.','.SSSS','.....','..BBB','.BBBBB','BBMMBB'],{F:glasses,N:'#bd825c',S:'#774c36',B:'#282020',M:'#563326'})
   stamp(ctx,0,15,['B..........................B','BB........................BB','BBB......................BBB','.BBB....................BBB.','.BBBBBB...MMMM....BBBBBBBB..','..BBBBBBBBBBBBBBBBBBBBBBBB..','...BBBBBBBBBBBBBBBBBBBBBB...','.....BBBBBBBBBBBBBBBBBB.....','......BBBBBBBBBBBBBBBB......'],{B:'#271f20',M:'#624036'})
  }),
  knit:pixels(24,24,ctx=>{
   const stripes=['#245791','#e27926','#245791','#e27926']
   stripes.forEach((color,i)=>{
    ctx.fillStyle=color
    ctx.fillRect(0,i*6,24,6)
    ctx.fillStyle=i%2?'#f89536':'#366ba5'
    ctx.fillRect(0,i*6,24,1)
   })
  }),
  underlayer:pixels(16,16,ctx=>{
   ctx.fillStyle='#a9bf71'
   ctx.fillRect(0,0,16,16)
   ctx.fillStyle='#e1e8ae'
   for(let x=0;x<16;x+=3)ctx.fillRect(x,0,1,16)
  }),
 }),[])
 useEffect(()=>()=>{fabric.dispose();lapels.dispose();face.dispose();knit.dispose();underlayer.dispose()},[fabric,lapels,face,knit,underlayer])

 useFrame(({clock})=>{
  const t=clock.elapsedTime
  const stride=walking?Math.sin(t*8)*.43:0
  const seated=atDesk&&!walking
  const typing=seated?Math.sin(t*6)*.14:0
  if(body.current)body.current.position.y=seated?.014:Math.abs(Math.sin(t*(walking?8:2.1)))*(walking?.037:.012)
  if(head.current)head.current.rotation.x=seated?.13+typing*.15:Math.sin(t*2)*.02
  if(leftLeg.current)leftLeg.current.rotation.x=seated?-Math.PI/2:stride
  if(rightLeg.current)rightLeg.current.rotation.x=seated?-Math.PI/2:-stride
  if(leftKnee.current)leftKnee.current.rotation.x=seated?Math.PI/2:Math.max(0,-stride)*.35
  if(rightKnee.current)rightKnee.current.rotation.x=seated?Math.PI/2:Math.max(0,stride)*.35
  if(leftArm.current)leftArm.current.rotation.x=seated?-.45:-stride*.85
  if(rightArm.current)rightArm.current.rotation.x=seated?-.45:stride*.85
  if(leftElbow.current)leftElbow.current.rotation.x=seated?-1.27+typing:-.13
  if(rightElbow.current)rightElbow.current.rotation.x=seated?-1.27-typing:-.13
 })

 const suit=outfit==='heartbreak'
 const college=outfit==='college'
 const polo=outfit==='registration'
 const puffer=outfit==='donda'
 const trousers=college?'#365471':polo?'#eae3cb':'#a91e2c'
 const shoes=puffer?'#ad2030':college?'#c6baa3':polo?'#c9b59c':'#252324'
 const top=polo?'#da588b':'#a91e2c'

 return <group ref={body} name="Yeezy founder" userData={{outfit}}>
  {[-1,1].map((side,i)=><group key={side} ref={i?rightLeg:leftLeg} position={[side*.11,.45,0]}>
   <Block at={[0,-.105,0]} size={[.19,.22,.22]} color={suit?undefined:trousers} map={suit?fabric:undefined}/>
   <group ref={i?rightKnee:leftKnee} position={[0,-.2,0]}>
    <Block at={[0,-.079,0]} size={puffer?[.192,.18,.209]:[.173,.18,.195]} color={suit?undefined:trousers} map={suit?fabric:undefined}/>
    {college&&<Block at={[side*.084,-.073,.043]} size={[.008,.15,.036]} color="#63809a"/>}
    {puffer&&<Block at={[0,-.121,.058]} size={[.199,.092,.226]} color="#be2636"/>}
    <Block at={[0,-.171,.05]} size={[.19,.105,.292]} color={shoes}/>
    <Block at={[0,-.21,.05]} size={[.194,.026,.296]} color={puffer?'#671b24':suit?'#161618':'#82745e'}/>
   </group>
  </group>)}
  {suit&&<><Block at={[0,.598,0]} size={[.445,.395,.29]} map={fabric}/>
  <mesh position={[0,.598,.146]}>
   <planeGeometry args={[.445,.395]}/>
   <meshStandardMaterial map={lapels} alphaTest={.5} roughness={.95}/>
  </mesh>
  <Block at={[0,.778,0]} size={[.198,.067,.194]} color="#f2ede1"/></>}
  {college&&<>
   <Block at={[0,.592,0]} size={[.465,.367,.294]} map={knit}/>
   <Block at={[0,.404,.008]} size={[.43,.085,.293]} map={underlayer}/>
   <Block at={[0,.765,.035]} size={[.25,.065,.24]} map={underlayer}/>
   <Block at={[0,.713,.151]} size={[.083,.095,.014]} color="#e3dec5"/>
   <Block at={[0,.578,-.213]} size={[.363,.318,.17]} color="#423832"/>
   <Block at={[0,.52,-.305]} size={[.29,.137,.053]} color="#6a5141"/>
   <Block at={[0,.742,-.231]} size={[.134,.033,.053]} color="#2b2625"/>
   {[-1,1].map(side=><group key={side}>
    <Block at={[side*.154,.741,0]} size={[.042,.035,.32]} color="#3d302b"/>
    <Block at={[side*.154,.661,.151]} size={[.04,.148,.014]} color="#43332e"/>
    <mesh position={[side*.054,.658,.159]} rotation={[0,0,side*-.29]}>
     <boxGeometry args={[.016,.218,.012]}/><meshStandardMaterial color="#d4a04b" metalness={.22} roughness={.65}/>
    </mesh>
   </group>)}
   <Block at={[0,.553,.171]} size={[.055,.05,.018]} color="#edbd57"/>
   <Block at={[0,.556,.182]} size={[.023,.02,.006]} color="#926232"/>
  </>}
  {polo&&<>
   <Block at={[0,.594,0]} size={[.45,.381,.29]} color={top}/>
   <Block at={[0,.413,0]} size={[.456,.066,.298]} color="#cd487b"/>
   <Block at={[0,.778,0]} size={[.21,.059,.211]} color="#bd3c71"/>
   <Block at={[0,.711,.149]} size={[.055,.127,.02]} color="#c8497e"/>
   {[-1,1].map(side=><mesh key={side} position={[side*.064,.748,.151]} rotation={[0,0,side*.44]}>
    <boxGeometry args={[.095,.048,.027]}/><meshStandardMaterial color="#f17fa8"/>
   </mesh>)}
   {[.697,.73].map(y=><Block key={y} at={[0,y,.163]} size={[.014,.015,.008]} color="#f9c0c9"/>)}
  </>}
  {puffer&&<>
   <Block at={[0,.619,0]} size={[.548,.432,.346]} color="#891925"/>
   {[.475,.58,.687,.79].map((y,i)=><Block key={y} at={[0,y,0]} size={[i===3?.538:.568,.094,i===3?.362:.386]} color={i%2?'#c92d3b':'#b72131'}/>)}
   <Block at={[0,.819,-.026]} size={[.359,.11,.301]} color="#c83541"/>
   <Block at={[0,.637,.199]} size={[.03,.387,.022]} color="#471521"/>
   <Block at={[.021,.768,.215]} size={[.025,.035,.013]} color="#dc7374"/>
  </>}
  <Block at={[0,.817,0]} size={[.143,.059,.14]} color={puffer?'#252323':shade}/>
  <group ref={head} position={[0,1.026,0]}>
   {puffer?<><Block at={[0,.023,-.005]} size={[.444,.418,.373]} color="#302c2e"/>
    <Block at={[0,.237,-.014]} size={[.37,.057,.326]} color="#393438"/>
    <Block at={[0,-.176,.016]} size={[.362,.055,.312]} color="#252224"/>
    <Block at={[0,.025,.184]} size={[.273,.057,.018]} color="#211f22"/>
    <Block at={[0,-.039,.189]} size={[.073,.075,.02]} color="#363034"/>
   </>:<>
   <Block at={[0,0,-.006]} size={[.46,.373,.387]} color={skin}/>
   <Block at={[0,-.181,.017]} size={[.375,.064,.33]} color={shade}/>
   <Block at={[0,.20,-.015]} size={suit?[.453,.097,.389]:[.455,.067,.39]} color={hair}/>
   <Block at={[0,suit?.246:.239,-.017]} size={suit?[.392,.030,.335]:[.396,.014,.338]} color="#211d1d"/>
   <Block at={[0,.108,-.161]} size={[.461,.122,.075]} color={hair}/>
   {[-1,1].map(side=><group key={side}>
    <Block at={[side*.228,.112,-.009]} size={[.023,.105,.316]} color={hair}/>
    <Block at={[side*.239,-.016,-.027]} size={[.052,.11,.095]} color={skin}/>
    {suit&&<><Block at={[side*.233,.026,.091]} size={[.035,.027,.205]} color={glasses}/>
    <Block at={[side*.227,-.119,.101]} size={[.026,.121,.171]} color="#312323"/>
    <Block at={[side*.201,-.167,.124]} size={[.072,.071,.132]} color="#271e1d"/></>}
   </group>)}
   {suit?<mesh position={[0,.005,.197]}>
    <planeGeometry args={[.46,.404]}/>
    <meshStandardMaterial map={face} alphaTest={.5} roughness={.9}/>
   </mesh>:<>
    {[-1,1].map(side=><group key={side}>
     <Block at={[side*.112,.040,.19]} size={[.064,.035,.012]} color="#2f2223"/>
     <Block at={[side*.098,.001,.19]} size={[.043,.027,.011]} color="#e5cbab"/>
     <Block at={[side*.087,.002,.198]} size={[.021,.027,.009]} color="#34262a"/>
    </group>)}
    <Block at={[0,-.033,.197]} size={[.058,.057,.025]} color="#b27a55"/>
    <Block at={[0,-.108,.189]} size={[.124,.036,.012]} color={polo?'#40282a':'#6f4538'}/>
    <Block at={[0,-.103,.198]} size={[.085,.015,.01]} color="#d8b48f"/>
    {polo&&<Block at={[0,-.156,.186]} size={[.165,.034,.016]} color="#38282a"/>}
   </>}
   </>}
  </group>
  {[-1,1].map((side,i)=><group key={side} ref={i?rightArm:leftArm} position={[side*(puffer?.315:.267),.728,0]}>
   <Block at={[0,-.075,0]} size={puffer?[.195,.19,.221]:[.13,polo?.15:.189,.185]} color={polo||puffer?top:undefined} map={suit?fabric:college?knit:undefined}/>
   {polo&&<Block at={[0,-.148,0]} size={[.113,.063,.142]} color={skin}/>}
   {puffer&&<Block at={[0,-.07,0]} size={[.206,.037,.227]} color="#d33040"/>}
   <group ref={i?rightElbow:leftElbow} position={[0,-.16,0]}>
    <Block at={[0,-.063,0]} size={puffer?[.175,.155,.191]:[.125,.145,.158]} color={polo?skin:puffer?'#c02838':undefined} map={suit?fabric:college?knit:undefined}/>
    {puffer&&<Block at={[0,-.093,0]} size={[.183,.043,.194]} color="#ad1f30"/>}
    {polo&&i===1&&<Block at={[0,-.139,.067]} size={[.077,.055,.044]} color="#efd18b"/>}
    <Block at={[0,-.139,0]} size={suit?[.108,.035,.132]:[.118,.035,.138]} color={puffer?'#90202b':polo?'#ce9c47':suit?'#ebe7dc':undefined} map={college?underlayer:undefined}/>
    <Block at={[0,-.176,.02]} size={[.105,.064,.127]} color={puffer?'#222125':skin}/>
   </group>
  </group>)}
 </group>
}
