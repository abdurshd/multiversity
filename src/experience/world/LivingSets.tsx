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
            seed={52} scale={1.86} palette={coats} stroll={5}/>
        <InstancedBoxes items={[-1,1].map(s=>b(0,5.43,12.2+s*.46,122,.048,.048,'#33383b'))}/>
        <group ref={bus} position={[-13,0,12.2]}>
            <Model build={trolleybus} rotation={[0, Math.PI / 2, 0]} roughness={.42} grain="none"/>
            <mesh position={[0,.03,0]} rotation-x={-1.57}><planeGeometry args={[15,5]}/><meshBasicMaterial transparent map={softSprite()} color="#101820" opacity={.8} depthWrite={false}/></mesh>
            {late && <pointLight position={[6.3,1,0]} intensity={9} distance={6} color="#ffce76"/>}
        </group>
    </>;
}

export function WardMonitor() {
    const sweep = useRef<Group>(null);
    const reduced = useMemo(still,[]);
    useFrame(({clock})=>{ if(sweep.current && !reduced) sweep.current.position.x=(clock.elapsedTime*1.6)%4.8-2.4; });
    const trace = useMemo(()=>Array.from({length:86},(_,i)=>{
        const k=i%27;
        const y=k===10 ? 1 : k===11 ? -.58 : k===9 ? .36 : k===16 ? .18 : .065*Math.sin(k);
        return b(-2.39+i*.056,y,.08,.066,k>=9&&k<=11?.84:.088,.06,'#44ffd2');
    }),[]);
    return <group position={[-6.3,6.6,-4.41]} rotation-y={.08}>
        <InstancedBoxes shadow items={[b(0,0,-.26,5.8,3.7,.44,'#dde3dd'),b(0,0,0,5.28,3.15,.12,'#071c28'),
            b(2.26,-1.34,.11,.44,.12,.1,'#eca648'),b(-1.69,-1.34,.11,1.5,.1,.1,'#3f8688')]}/>
        <InstancedBoxes items={trace} glow={.46}/>
        <group ref={sweep}><mesh position={[0,0,.16]}><boxGeometry args={[.06,2.6,.04]}/><meshBasicMaterial color="#baffef"/></mesh></group>
        <pointLight position={[0,0,1.2]} color="#44ffd6" distance={7} intensity={14}/>
    </group>;
}

export function DataPortals({ alert }: { alert:boolean }) {
    const pulse=useRef<Group>(null);
    const reduced=useMemo(still,[]);
    const { frame, lights }=useMemo(()=>{
        const frame=[],lights=[];
        const tint=alert?'#ff633b':'#6defff';
        for(const z of [-21,-15,-9]){
            frame.push(b(0,15.4,z,30,1.2,1.45,'#304655'));
            lights.push(b(0,14.7,z,19,.2,.4,tint));
            for(const s of [-1,1]){
                frame.push(b(s*14,7.5,z,1.45,15,1.45,'#314755'),b(s*13,13.8,z,1,4,1,'#546679',[0,0,-s*.7]));
                lights.push(b(s*13.24,7.5,z,.12,10,.5,tint));
                for(let i=0;i<6;i++)frame.push(b(s*14,2+i*1.6,z+.76,1.22,.19,.09,'#93a4a8'));
            }
        }
        return {frame,lights};
    },[alert]);
    useFrame(({clock})=>{ if(pulse.current && !reduced) pulse.current.position.z=-9-clock.elapsedTime*5%12; });
    return <>
        <InstancedBoxes items={frame} metal={.45} shadow/>
        <InstancedBoxes items={lights} glow={.38}/>
        <group ref={pulse} position-z={-9}>{[-1,1].map(s=><sprite key={s} position={[s*13,9,0]} scale={[7,7,1]}>
            <spriteMaterial color={alert?'#ff6832':'#24caff'} map={softSprite()} opacity={.72} transparent depthWrite={false}/>
        </sprite>)}</group>
        <pointLight position={[0,10,7]} intensity={160} distance={19} color={alert?'#ff6944':'#48d9ff'}/>
    </>;
}
