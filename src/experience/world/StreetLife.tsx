import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { b, Crowd, InstancedBoxes, SmokeColumn } from './modern/kit';
import { softSprite } from './textures';
import { useVisit } from '../story/visit';

const coats=['#343743','#7d4938','#445747','#412c24','#304856','#826550'];
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Winter clothes in Moscow. */
const wrapped=['winter-man','winter-woman','winter-man-2','winter-woman','coat-man'];
const iron='#283442',wood='#754426',pine='#b58857',cream='#ffebb9';

function LampPool({color,width}:{color:string;width:number}){
    return <mesh position-y={.035} rotation-x={-Math.PI/2}>
        <planeGeometry args={[width,width]}/>
        <meshBasicMaterial map={softSprite()} color={color} opacity={.51} transparent depthWrite={false}/>
    </mesh>;
}

/** Bread queue and a field kitchen beside the tram lines on the wet avenue. */
export function BreadLine({empty,animate}:{empty:boolean;animate:boolean}){
    const still=useMemo(reduced,[])||!animate;
    const visiting=useVisit();
    const parts=useMemo(()=>{
        const cart=[b(0,.76,0,3.8,.22,1.9,wood),b(0,1.22,0,3.58,.81,1.77,'#4d5847'),
            b(1.05,2.38,-.46,.38,2.82,.38,iron),b(1.05,3.8,-.46,.62,.18,.62,'#504940'),
            b(-1.22,1.58,0,1.24,.19,2,pine)];
        for(const z of [-1,1])for(let i=0;i<8;i++){
            const angle=i*Math.PI/8;
            cart.push(b(.52,.74,z,1.26,.051,.056,pine,[0,0,angle]));
        }
        for(const x of [-1.52,1.52])cart.push(b(x,1.2,.9,.18,.82,.16,iron));
        if(!empty)for(let i=0;i<8;i++)cart.push(b(-1.5+i%2*.58,1.84,Math.floor(i/2)*.46-.67,.51,.28,.39,i%2?'#e1a061':'#c88340'));
        return cart;
    },[empty]);
    const rails=useMemo(()=>[-1,1].flatMap(s=>[
        b(1.22*s,.132,22,.12,.025,121,'#7c8585'),b(1.22*s+.11,.133,22,.07,.026,121,'#352f2d'),
        ...Array.from({length:25},(_,i)=>b(1.27*s,.14,18-i*2.35,.24,.017,.24,iron))
    ]),[]);
    if(visiting)return null;
    return <>
        <InstancedBoxes items={rails} metal={.63}/>
        <group position={[6.3,.16,9]} rotation-y={-.56} scale={1.2}>
            <InstancedBoxes items={parts} shadow/>
            {[-1,1].map(s=><mesh key={s} position={[.52,.74,s]} castShadow>
                <torusGeometry args={[.68,.084,6,16]}/><meshStandardMaterial color={iron}/>
            </mesh>)}
            <mesh position={[.11,1.76,0]} castShadow>
                <cylinderGeometry args={[.68,.55,.42,14]}/><meshStandardMaterial color="#403834" metalness={.5}/>
            </mesh>
            {!still && !empty && <SmokeColumn at={[1.05,3.8,-.46]} height={5} spread={.55} count={7} color="#c6bdab"/>}
            <pointLight position={[-1.2,2.35,1.3]} color="#ffa34b" distance={12.2} intensity={30.6}/>
            <LampPool color="#ff9a49" width={7}/>
        </group>
        <Crowd spots={Array.from({length:empty?14:9},(_,i)=>({at:[4.43+.75*Math.sin(i*.48),.17,10.6-i*1.25],count:1,spread:.36,facing:1.75}))}
            palette={coats} scale={1.74} stroll={still?0:.73}/>
        <Crowd spots={[{at:[-.6,.16,1.5],count:7,spread:3,facing:Math.PI},{at:[2.8,.16,-14],count:6,spread:3}]}
            palette={coats} scale={1.74} seed={41} stroll={still?0:16}/>
    </>;
}

/** Pavement book and produce sellers on either side of the Moscow approach. */
export function PavementMarket({shortage,late}:{shortage:boolean;late:boolean}){
    const visiting=useVisit();
    const awning=useRef<Group>(null);
    const still=useMemo(reduced,[]);
    const parts=useMemo(()=>{
        const items=[];
        for(const s of [-1,1]){
            const x=s*4.8;
            items.push(b(x,.58,0,4,.94,1.67,s===1?'#554438':'#21615d'),b(x,1.07,0,4.23,.14,1.9,pine));
            for(const end of [-1,1])items.push(b(x+end*1.88,1.46,-.65,.094,2.92,.1,iron));
            for(let i=0;i<10;i++){
                const col=i%2?cream:s===1?'#ae4144':'#237a7b';
                items.push(b(x+(i-4.5)*.44,2.84,0,.445,.11,2.76,col,[.18,0,0]),
                    b(x+(i-4.5)*.44,2.39,1.33,.44,.47,.1,col));
            }
            if(s===-1){
                for(let i=0;i<8;i++)for(let j=0;j<4;j++)items.push(
                    b(x-1.68+.48*i,1.17+.08*j,.46,.41,.076,.65,j===3?['#a52d25','#395770','#f1cb85'][i%3]:cream,[0,.09*(i%3),0]));
                for(let i=0;i<4;i++)items.push(b(x-1.4+.9*i,1.65,-.45,.82,.96,.08,cream,[-.3,0,0]),
                    b(x-1.4+.9*i,1.91,-.32,.68,.19,.04,iron,[-.3,0,0]));
            }else{
                for(let i=0;i<4;i++){
                    items.push(b(x-1.48+i*.98,1.26,0,.93,.3,1.32,wood));
                    if(shortage && i<3)continue;
                    for(let j=0;j<12;j++)items.push(b(x-1.77+i*.98+j%3*.29,1.52,-.45+Math.floor(j/3)*.29,.25,.24,.25,
                        ['#d66e31','#a1b040','#d4a044','#98815c'][i],[.1,j,.21]));
                }
            }
        }
        return items;
    },[shortage]);
    useFrame(({clock})=>{
        if(!still && awning.current)awning.current.rotation.y=.25*Math.sin(clock.elapsedTime*1.7);
    });
    if(visiting)return null;
    return <group position={[0,.07,7.15]}>
        <InstancedBoxes items={parts} shadow/>
        <group ref={awning} position={[-3.05,2,-.49]}>
            <InstancedBoxes items={[b(-.44,0,0,.84,1.09,.033,'#e4d7ae'),b(-.44,.32,.022,.7,.14,.015,iron),
                ...Array.from({length:7},(_,i)=>b(-.44,.16-i*.085,.024,.67,.032,.02,'#5e544a'))]}/>
        </group>
        {[-1,1].map(s=><group key={s} position={[4.8*s,0,1]}>
            <LampPool width={6} color={late?'#ffa149':'#ffce87'}/>
            <pointLight position={[0,2.13,.1]} intensity={late?18.4:9.2} distance={8.8} color="#ffcd84"/>
        </group>)}
        <Crowd spots={[-1,1].map(s=>({at:[s*4.8,0,-1.34],count:2,spread:1.8,facing:0}))} scale={1.95} palette={coats} kinds={late?wrapped:undefined}/>
        <Crowd spots={Array.from({length:shortage?13:7},(_,i)=>({at:[2.3-.45*Math.sin(i),0,1.22-i*1.1],count:1,spread:.44,facing:1.65}))}
            seed={32} scale={1.86} palette={coats} kinds={late?wrapped:undefined} stroll={.43}/>
        <Crowd spots={[{at:[-2,0,-1],facing:Math.PI,count:5,spread:3}]} seed={93} scale={1.91} palette={coats} kinds={late?wrapped:undefined} stroll={9}/>
    </group>;
}
