import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Madrasah, Citizens, Banner } from '../world/parts';
import { TimurFigure } from '../world/samarkandDetails';
import { Registan } from './Registan';
import { Draw } from '../look/Warm';

// Render the episode's own models without starting a run or writing a save.
export default function TourModel({step}:{step:number}){
    const [still]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const council=step===1;
    const departure=step===2;
    return <Canvas dpr={1} shadows="basic" frameloop={still?'demand':'always'}
        camera={{position:[0,6.6,20],rotation:[-.17,0,0],fov:36}} gl={{antialias:true}}>
        <color attach="background" args={[departure?'#e59062':'#8fcfe1']}/>
        <hemisphereLight intensity={1.85} groundColor="#af845d"/>
        <directionalLight position={[9,13,7]} intensity={2.6} color="#ffe4bc" castShadow
            shadow-mapSize={[512,512]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-bottom={-14} shadow-camera-top={14}/>
        <group position-z={council?8:departure?6:0}>
            <mesh rotation-x={-Math.PI/2} position-y={-.04} receiveShadow>
                <planeGeometry args={[80,90]}/><meshStandardMaterial color="#cfa56c"/>
            </mesh>
            <group scale={.74} position-z={-19}>
                <Madrasah/>
                {[-1,1].map(s=><Madrasah key={s} position={[s*25,0,10]} rotation={[0,-s*1.04,0]}/>)}
            </group>
            {step===0 ? <>
                <Citizens count={34} radius={14}/>
                <TimurFigure position={[0,0,4]} facing={Math.PI} gesture="listen" outfit="scholar" scale={2.3}/>
                <mesh position={[0,5.5,4]}><octahedronGeometry args={[.53]}/><meshBasicMaterial color="#fff19b"/></mesh>
            </> : <>
                <Registan caravan={departure} west={false} heir={council?3:0} closed={false} open={council}/>
                {council && <TimurFigure position={[0,0,-1]} gesture="command" outfit="prince" scale={2.85}/>}
                {departure && [-1,1].map(s=><Banner key={s} position={[s*7,0,-3]}/>)}
            </>}
        </group>
        <Draw/>
    </Canvas>;
}
