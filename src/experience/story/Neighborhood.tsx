import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { b, Crowd, InstancedBoxes, SmokeColumn } from '../world/modern/kit';
import { softSprite } from '../world/textures';
import type { Site } from './sites';

type Props={site:Site;closed:boolean;open:boolean;flags:string[];route?:string};
const brass='#e1ae55', oak='#724629', chalk='#eddfbc';

function Bakery({closed,open,flags}:Props){
    const oven=useMemo(()=>{
        const pieces=[b(0,.64,0,3.8,1.28,2.4,'#814331'),b(0,2.3,-.25,3.56,2,1.79,'#291c20'),
            b(0,3.9,0,1.24,2.54,1.15,'#85533f'),b(0,5.08,0,1.52,.23,1.42,'#ae7757')];
        for(let i=0;i<11;i++){
            const a=Math.PI*i/10;
            pieces.push(b(Math.cos(a)*1.46,1.53+Math.sin(a)*1.46,1,.54,.73,.77,i%2?'#ca8959':'#ab6251',[0,0,a]));
        }
        pieces.push(b(0,1.23,1.4,4.26,.24,1.14,'#dbc59f'));
        if(closed) for(let i=-1;i<2;i++)pieces.push(b(0,1.94+i*.43,1.55,3,.36,.15,oak,[0,0,.13]));
        const cloth=flags.includes('regicide')?'#8a2324':'#3e677d';
        for(let i=-5;i<=5;i++)pieces.push(b(i*.44,4.32,.82,.44,.17,2.91,i%2?chalk:cloth,[.25,0,0]));
        return pieces;
    },[closed,flags]);
    return <>
        <group position={[4.2,0,-.8]} rotation-y={-.41}>
            <InstancedBoxes items={oven} shadow/>
            {!closed && <>
                <sprite position={[0,2,1.06]} scale={[3.5,2.8,1]}><spriteMaterial map={softSprite()} color="#ff6a17" transparent depthWrite={false}/></sprite>
                <pointLight position={[0,2,2]} color="#ff9d46" distance={7} intensity={17}/>
                {Array.from({length:open?6:2},(_,i)=><mesh key={i} position={[(i%3-1)*1.26,1.53,1.96-.55*Math.floor(i/3)]} scale={[.63,.24,.31]} castShadow>
                    <sphereGeometry args={[1,10,7]}/><meshStandardMaterial color="#d89243"/>
                </mesh>)}
            </>}
        </group>
        {open && <Crowd spots={[{at:[3.02,0,-1.7],count:1,spread:0}]} palette={['#dbc8a4']} scale={3.86}/>}
        <Crowd spots={Array.from({length:closed?2:open?4:9},(_,i)=>({at:[-3-i*.98,0,-3.3-.62*i],count:1,spread:.24,facing:1.04}))}
            palette={['#37394c','#775336','#823f3e']} scale={3.65} stroll={.42}/>
    </>;
}

function Exchange({closed,open,site,flags}:Props){
    const radio=site.trade==='radio';
    const arm=useRef<Group>(null);
    const reduced=useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,[]);
    const parts=useMemo(()=>{
        const board=[b(0,1.94,0,3.69,3.78,.24,oak),b(0,2.37,.14,3.44,2.6,.12,'#293837'),
            b(0,3.97,0,4,.27,.54,brass)];
        for(const x of [-1.6,1.6])board.push(b(x,2,0,.21,4,.36,oak));
        for(let i=0;i<(closed?2:open?12:6);i++){
            const x=-1.05+i%4*.7,y=3.2-Math.floor(i/4)*.79;
            board.push(b(x,y,.23,.58,.68,.03,i%3?chalk:'#dcbb88',[0,0,.04*(i%4-1)]));
            for(let j=0;j<4;j++)board.push(b(x,y+.21-j*.11,.26,.4,.037,.01,'#74442a'));
        }
        const set=[b(0,1.62,0,3.4,.22,1.96,oak),b(0,.72,0,3,1.41,1.6,'#825336')];
        if(radio){
            set.push(b(0,2.53,0,3,1.68,1.16,'#3b4641'),b(0,2.55,.61,2.78,1.47,.07,'#20272b'),
                b(-.56,2.77,.67,1.29,.53,.04,closed?'#332b22':'#ffc273'),b(1.16,4.63,0,.041,4.42,.041,brass));
            for(let i=0;i<8;i++)set.push(b(.77,2.02+i*.15,.68,.87,.058,.06,'#968574'));
            for(const x of [-1,-.28])set.push(b(x,2.12,.74,.34,.28,.16,brass));
        }else{
            set.push(b(0,1.87,0,2.55,.26,1.12,'#3a2a27'),b(-.95,2.24,0,.22,.71,.22,brass),
                b(-.2,2.15,0,.48,.52,.52,'#212020'),b(.52,2.15,0,.48,.52,.52,'#212020'));
            for(const x of [-.2,.52])set.push(b(x,2.39,0,.52,.11,.52,brass));
        }
        return {board,set};
    },[closed,open,radio]);
    useFrame(({clock})=>{
        if(!arm.current||reduced||closed)return;
        arm.current.rotation.z=radio?.28*Math.sin(clock.elapsedTime*3):.11*Math.sin(clock.elapsedTime*22);
    });
    return <>
        <group position={[4.2,0,.25]} rotation-y={-.36}>
            <InstancedBoxes items={parts.set} shadow/>
            <group ref={arm} position={radio?[-.55,2.5,.72]:[-.96,2.62,0]}>
                <InstancedBoxes items={radio?[b(0,.23,0,.05,.44,.02,'#a23834')]:[b(1.16,0,0,2.44,.14,.21,brass),b(2.24,.14,0,.36,.28,.36,'#242028')]}/>
            </group>
        </group>
        <group position={[-5.65,0,-2.62]} rotation-y={.29}><InstancedBoxes items={parts.board} shadow/></group>
        {!radio && flags.includes('emancipation') && <Crowd spots={[{at:[-3.1,0,-4],count:5,spread:4,facing:-.75}]} scale={4.25} palette={['#294473','#332e24']}/>}
        {radio && (flags.includes('bombed-berlin')||closed) && <>
            <SmokeColumn at={[-13,0,-26]} height={34} spread={2.2}/>
            <SmokeColumn at={[15,0,-31]} height={26} spread={1.8}/>
        </>}
    </>;
}

function Workbench({site,open,closed}:Props){
    const trade=site.trade;
    const modern=trade==='clinic'||trade==='water'||trade==='network';
    const items=useMemo(()=>{
        const frame=modern?'#8297a9':oak;
        const parts=[b(0,1.51,0,3.8,.22,1.89,frame),b(0,.35,0,3.6,.19,1.69,frame)];
        for(const x of [-1.6,1.6])for(const z of [-.68,.68]){
            parts.push(b(x,.82,z,.15,1.64,.15,frame));
            if(modern)parts.push(b(x,.17,z,.32,.34,.19,'#182431'));
        }
        const stock=closed?0:open?6:3;
        if(modern){
            parts.push(b(0,2.1,-.56,.31,1,.3,frame),b(0,2.9,-.5,3.1,1.9,.26,'#142234'));
            for(let i=0;i<stock*4;i++){
                const v=trade==='clinic'?(i%9===5?.58:i%9===6?-.43:.05*Math.sin(i)):Math.sin(i*.68)*.42;
                parts.push(b(-1.32+i*.115,2.9+v,-.35,.116,.13,.06,'#52facc'));
            }
            for(let i=0;i<6;i++)parts.push(b(-1.31+i*.52,.91,0,.4,.86,1.46,i<stock?'#46b8c2':'#24354a'),
                b(-1.31+i*.52,1.16,.75,.32,.07,.07,i<stock?'#aaf4ff':'#714141'));
            if(trade==='clinic')for(const s of [-1,1])parts.push(b(0,1.5,.98,s>0?.27:1.04,s>0?1.04:.27,.15,'#2cb399'));
        }else if(trade==='press'){
            for(const x of [-1.44,1.44])parts.push(b(x,2.77,0,.37,2.53,.56,frame));
            parts.push(b(0,3.87,0,3.78,.5,.75,frame),b(0,3.23,0,.39,1.91,.37,'#383234'),
                b(0,3.31,0,3.1,.14,.15,brass,[0,0,.18]),b(0,closed?1.79:2.55,0,2.5,.3,1.48,'#352932'));
            for(let i=0;i<stock;i++)parts.push(b(.13,.5+i*.14,.12,2.23,.12,1.55,chalk,[0,i*.05,0]));
        }else for(let i=0;i<stock;i++){
            const x=(i%3-1)*1.13, y=i<3?1.64:.46;
            parts.push(b(x,y+.4,0,1.04,.8,1.21,i%2?'#8a462b':'#354658'),b(x,y+.44,.64,.15,.25,.07,brass));
            if(trade==='rail')parts.push(b(x,y+.85,0,.48,.15,.21,'#342728'));
            else for(let j=0;j<4;j++)parts.push(b(x,y+.26+j*.14,.63,.79,.048,.03,chalk));
        }
        return parts;
    },[trade,modern,closed,open]);
    return <group position={[4.2,0,.3]} rotation-y={-.33}>
        <InstancedBoxes items={items} shadow/>
        {modern && !closed && <pointLight position={[0,3,1]} intensity={8} distance={5} color="#6eeaff"/>}
    </group>;
}

export function Neighborhood(props:Props){
    if(!['radio','wire','bread'].includes(props.site.trade))return <Workbench {...props}/>;
    return props.site.trade==='bread'?<Bakery {...props}/>:<Exchange {...props}/>;
}
