import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef, useState } from 'react'
import type { Group, OrthographicCamera } from 'three'
import { YeezyFounder } from './YeezyFounder'
import { outfitIds, outfits, type Outfit } from './outfits'

function Turntable({outfit,spin}:{outfit:Outfit;spin:boolean}){
 const turn=useRef<Group>(null)
 const {camera,size}=useThree()
 useLayoutEffect(()=>{if(turn.current)turn.current.rotation.y=0},[outfit])
 useLayoutEffect(()=>{
  camera.lookAt(0,.64,0)
  const ortho=camera as OrthographicCamera
  ortho.zoom=Math.min(size.width,size.height)/1.78
  camera.updateProjectionMatrix()
 },[camera,size])
 useFrame((_,dt)=>{if(spin&&turn.current)turn.current.rotation.y+=dt*.68})
 return <>
  <ambientLight intensity={1.6}/>
  <directionalLight position={[3,5,4]} intensity={2.6} color="#ffe3bb"/>
  <directionalLight position={[-4,2,-3]} intensity={1.2} color="#e6e0ff"/>
  <mesh position={[0,-.056,0]}>
   <cylinderGeometry args={[.54,.56,.115,12]}/>
   <meshStandardMaterial color="#655044" roughness={.96}/>
  </mesh>
  <group ref={turn}><YeezyFounder outfit={outfit} walking={false} atDesk={false}/></group>
 </>
}

export function Wardrobe({equipped,onEquip}:{equipped:Outfit;onEquip:(outfit:Outfit)=>void}){
 const [selected,setSelected]=useState(equipped)
 const [spin,setSpin]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
 const look=outfits[selected]
 return <div className="wardrobe">
  <section className="wardrobe-display" aria-label={`${look.era} outfit preview`}>
   <div className="wardrobe-preview">
    <Canvas orthographic camera={{position:[2,1.46,4],near:.1,far:15}} dpr={.8} gl={{antialias:false}} fallback={<p>3D preview unavailable</p>}>
     <Turntable outfit={selected} spin={spin}/>
    </Canvas>
   </div>
   <button type="button" className="wardrobe-spin" onClick={()=>setSpin(v=>!v)}>{spin?'Pause rotation':'Rotate preview'}</button>
  </section>
  <div className="wardrobe-options">
   <div className="wardrobe-list" aria-label="Outfits">
    {outfitIds.map(id=>{
     const item=outfits[id]
     return <button type="button" key={id} className="wardrobe-look" aria-pressed={selected===id} onClick={()=>setSelected(id)}>
      <span className="wardrobe-swatch" style={{background:item.accent}} aria-hidden="true"/>
      <span><strong>{item.era}</strong><small>{item.year}{equipped===id?' · Equipped':''}</small></span>
     </button>
    })}
   </div>
   <p className="wardrobe-detail">{look.description}</p>
   <button className="gold wardrobe-equip" disabled={selected===equipped} onClick={()=>onEquip(selected)}>{selected===equipped?'Equipped':'Equip outfit'}</button>
  </div>
 </div>
}
