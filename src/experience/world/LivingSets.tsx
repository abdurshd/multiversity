import { Model } from './Model';
import { buildTrolleybus } from './vehicles';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { b, Crowd, InstancedBoxes } from './modern/kit';
import { softSprite } from './textures';

const coats = ['#314453','#664534','#48443d','#89503c','#31302f'];
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** News vendors. The awning, type blocks and folded broadsheets share one draw. */
export function NewsStand({ munich = false }: { munich?: boolean }) {
    const boards = useMemo(() => {
        const wood = '#62402a';
        const pieces = [
            b(0, .66, 0, 3.9, 1.3, 1.9, wood), b(0,1.35,0,4.2,.15,2.1,'#b28150'),
            b(0,2.18,-.83,3.8,1.8,.15,'#312820'),
            ...[-1,1].map(s=>b(1.86*s,1.7,-.72,.16,3.4,.16,wood)),
        ];
        for (let i=0;i<9;i++) {
            const color = i%2 ? '#f5dcad' : munich ? '#336b69' : '#983633';
            pieces.push(b((i-4)*.5,3.32,0,.5,.1,2.85,color,[.22,0,0]),
                b((i-4)*.5,2.86,1.34,.5,.38,.09,color));
        }
        for (let i=0;i<4;i++) {
            const x=(i-1.5)*.88;
            pieces.push(b(x,2.17,-.72,.78,1.11,.04,'#ecd9b2'), b(x,2.55,-.677,.65,.14,.05,'#392b23'),
                b(x,1.57,.28,.8,.25,1,'#ead2a8'), b(x,1.7,.28,.16,.02,1.04,'#90603a'));
            for(let j=0;j<7;j++) pieces.push(b(x,2.36-j*.095,-.678,j===6?.37:.62,.036,.03,'#775f44'));
        }
        return pieces;
    },[munich]);
    return <group position={munich?[13,.1,-1]:[-6,.13,10]} rotation-y={munich?-.72:.48} scale={munich?2.45:1}>
        <InstancedBoxes items={boards} shadow/>
        <Crowd spots={[{at:[-2.95,0,.8],count:1,facing:1.9,spread:.1},{at:[.6,0,2.25],count:3,spread:2.4,facing:Math.PI}]} palette={coats} scale={munich?2.25:1.74}/>
        <Crowd spots={[{at:[0,0,3.8],count:3,facing:1.57,spread:3}]} palette={coats} seed={18} scale={munich?2.18:1.74} stroll={7}/>
        <pointLight position={[0,2.64,.74]} intensity={munich?19:15} distance={munich?9:8.8} color="#ffbd72"/>
        <sprite position={[0,2.82,.94]} scale={[2.8,1.7,1]}>
            <spriteMaterial map={softSprite()} color="#ffbf5b" depthWrite={false} transparent opacity={.55}/>
        </sprite>
    </group>;
}

const wrapped = ['winter-man','winter-woman','winter-man-2','winter-woman','coat-man'];
const trolleybus = () => buildTrolleybus();

/** A late-Soviet trolleybus crossing the foreground, clear of the square. */
export function Trolleybus({ late }: { late:boolean }) {
    const bus = useRef<Group>(null);
    const reduced = useMemo(still,[]);
    useFrame(({clock})=>{
        if(bus.current && !reduced) bus.current.position.x=((clock.elapsedTime*4.5+28)%82)-41;
    });
    return <>
        <Crowd spots={[{at:[-6,0,6.8],count:5,spread:4,facing:1.57},{at:[7,0,6],count:4,spread:3,facing:-1.57}]}
            seed={52} scale={1.86} palette={coats} kinds={late?wrapped:undefined} stroll={5}/>
        <InstancedBoxes items={[-1,1].map(s=>b(0,5.43,12.2+s*.46,122,.048,.048,'#33383b'))}/>
        <group ref={bus} position={[-13,0,12.2]}>
            <Model build={trolleybus} rotation={[0, Math.PI / 2, 0]} roughness={.42} grain="none"/>
            <mesh position={[0,.03,0]} rotation-x={-1.57}><planeGeometry args={[15,5]}/><meshBasicMaterial transparent map={softSprite()} color="#101820" opacity={.8} depthWrite={false}/></mesh>
            {late && <pointLight position={[6.3,1,0]} intensity={9} distance={6} color="#ffce76"/>}
        </group>
    </>;
}
