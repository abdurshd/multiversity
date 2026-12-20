import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useRussiaStaging } from '../../russia/staging';
import type { Group, PointLight } from 'three';
import { geometryBuilder, palette as p, seeded, type Builder } from './geometry';
import { ContactPatches } from './grounding';
import { Scenery } from './materials';
import { Person } from './people';
import { papers } from './props';
import { Surface } from './surfaces';

function sash(b: Builder,x: number) {
    const {box}=b;
    const z=-9.73;
    box('#827364',[3.91,5.65,.4],[x,5.55,z-.27]);
    box('#7c94a4',[3.23,5.11,.18],[x,5.57,z-.11],undefined,'polished');
    box('#a7c3d2',[3.06,3.29,.11],[x,6.21,z+.005],undefined,'lit');
    box('#809ba8',[3.06,1.68,.11],[x,3.74,z+.012],undefined,'lit');
    for(let i=0;i<4;i++){
        const a=x-1.11+i*.74,h=1.09+(i%3)*.2
        box('#77909e',[.732,h,.034],[a,3.04+h/2,z+.091]);
        box('#d7e1e4',[.744,.078,.042],[a,3.04+h,z+.102]);
        for(const dx of [-.176,.176])box('#506776',[.138,.29,.035],[a+dx,2.64+h,z+.12]);
    }
    box('#c4d3da',[2.98,.14,.04],[x,3.06,z+.122],undefined,'lit');
    for(const sx of [-1,1]){
        box(p.darkOak,[.25,5.39,.37],[x+sx*1.67,5.57,z]);
        box('#c6ad8b',[.124,5.43,.21],[x+sx*1.84,5.57,z+.15]);
    }
    for(const y of [2.86,5.03,6.53,8.19]) box('#8c7861',[3.59,.15,.24],[x,y,z+.19]);
    box('#897660',[.106,5.39,.231],[x,5.54,z+.18]);
    box('#c4ac8d',[4.09,.19,.78],[x,2.85,z+.1]);
    box('#8b6f58',[4.20,.24,.43],[x,8.42,z+.11]);
    for(const side of [-1,1]){
        for(let pleat=0;pleat<5;pleat++){
            const pos=x+side*(2.13+pleat*.156);
            b.column(pleat%2?'#4b3038':'#653945',.109,.14,6.48,[pos,5.62,z+.29],8,[0,0,-side*.024]);
        }
        b.oval('#b28d5a',[.39,.069,.11],[x+side*2.46,5.02,z+.422],undefined,'metal');
    }
    b.beam(p.brass,[x-3.03,8.87,z+.48],[x+3.03,8.87,z+.48],.062);
    for(const side of [-1,1]) b.oval(p.brass,[.15,.11,.11],[x+side*3.08,8.87,z+.48],undefined,'metal');
}

function chair(b: Builder,x:number,z:number, side:number, swatch:string) {
    const {box,beam,oval} = b;
    box(p.darkOak,[1.47,.24,1.26],[x,1.26,z]);
    box(swatch,[1.29,.16,1.12],[x,1.42,z]);
    for (const dx of [-.63,.63]) {
        beam(p.oak,[x+dx,.19,z+.46*side],[x+dx*.88,1.23,z+.43*side],.081,.113);
        beam(p.oak,[x+dx,.19,z-.48*side],[x+dx,2.94,z-.68*side],.074,.092);
        oval(p.oakEdge,[.103,.124,.11],[x+dx,2.94,z-.68*side]);
    }
    const back = z-.61*side;
    box(p.darkOak,[1.28,1.19,.10],[x,2.31,back],[side*.069,0,0]);
    box(swatch,[1.07,.86,.11],[x,2.31,back+.072*side],[side*.069,0,0]);
    box(p.oakEdge,[1.31,.16,.16],[x,2.94,z-.67*side]);
    for(let pin=0;pin<8;pin++) oval(p.brass,[.025,.025,.018],[x-.49+pin*.14,2.68,back+side*.139]);
}

function carpet(b: Builder) {
    const {box}=b;
    box('#522d35',[15.2,.049,10.4],[0,.25,0]);
    box('#6e343d',[14.15,.043,9.32],[0,.274,0]);
    for (const x of [-7.18,7.18]) {
        box('#af885b',[.08,.009,9.72],[x,.283,0]);
        for(let i=0;i<16;i++) box(i%2?'#8e6351':'#9a7657',[.31,.009,.31],[x,.284,-4.5+i*.6],[0,Math.PI/4,0]);
    }
    for (const z of [-4.87,4.87]) {
        box('#af885b',[14.5,.009,.086],[0,.283,z]);
        for(let i=0;i<24;i++) box('#997354',[.32,.009,.32],[-6.9+i*.6,.284,z],[0,Math.PI/4,0]);
    }
    for(const x of [-4,0,4])for(const z of [-3,0,3]){
        box('#85434a',[1.82,.009,1.82],[x,.3,z],[0,Math.PI/4,0]);
        box('#93564f',[1.14,.009,1.14],[x,.308,z],[0,Math.PI/4,0]);
        box('#b08761',[.49,.009,.49],[x,.316,z],[0,Math.PI/4,0]);
    }
}

function cabinet(b: Builder,x:number) {
    const {box}=b;
    const random=seeded(x*71);
    box('#3d2c23',[3.29,4.02,.37],[x,2.27,-8.96]);
    for(const side of [-1,1]) box(p.oak,[.24,4.29,1.22],[x+side*1.51,2.28,-8.58]);
    for(const y of [.53,1.49,2.78,4.42]) box(y===4.42?p.oakEdge:p.oak,[3.33,.19,1.4],[x,y,-8.55]);
    for(const y of [1.61,2.9]){
        let dx=-1.35;
        for(let i=0;i<11;i++){
            const h=.42+random()*.62,w=.12+random()*.12;
            dx+=w/2+.027;
            const z=-8.31 + random()*.12;
            box(['#684444','#666640','#533238','#594e42','#3d5554'][i%5],[w,h,.59],[x+dx,y+h/2,z]);
            for(const fy of [.2,.78])box('#a88652',[w*.84,.026,.016],[x+dx,y+h*fy,z+.3]);
            dx+=w/2;
        }
    }
    for(const side of [-1,1]){
        box(p.darkOak,[1.38,.7,.21],[x+side*.72,1,-7.87]);
        box(p.oak,[1.16,.49,.16],[x+side*.72,1,-7.77]);
        b.oval(p.brass,[.07,.061,.061],[x+side*.17,1,-7.64],undefined,'metal');
    }
    box('#825640',[.88,.3,.53],[x+.62,3.06,-8.09],[0,.08,0]);
    box('#b69769',[.87,.23,.55],[x+.62,3.31,-8.08],[0,.18,0]);
}

function buildRoom() {
    const b=geometryBuilder();
    const {box,column,oval,beam}=b;
    box('#a78e73',[27,12.8,.48],[0,6.53,-10.25]);
    for (const x of [-13.4,13.4]) box('#867561',[.51,12.8,24],[x,6.53,1]);
    box('#695747',[27,.38,23],[0,12.24,.4]);
    for(const x of [-9,-3,3,9]) box('#7b6650',[.26,.35,22],[x,11.98,.5]);
    for(const x of [-7.25,0,7.25]) sash(b,x);
    for(const x of [-10.61,-3.57,3.57,10.61]) {
        box('#a98c6e',[.38,10.83,.37],[x,6.02,-9.78]);
        for(const y of [2.24,10.66]) box('#c0a686',[.69,.29,.52],[x,y,-9.78]);
    }
    for(const z of [-9.92])for(const y of [.51,1.97,10.74,11.16]) {
        box(y>10?'#bfa98e':'#785847',[26.56,.17,.29],[0,y,z+.1]);
    }
    box('#765b49',[26.58,1.28,.28],[0,1.21,-9.86]);
    for (let bay=0;bay<11;bay++) {
        const x = -12+bay*2.4;
        box('#96745b',[2.13,.95,.087],[x,1.22,-9.69]);
        box('#785a46',[1.93,.74,.097],[x,1.22,-9.63]);
    }
    for (const x of [-13.1,13.1]) {
        box('#72584c',[.28,1.63,22.8],[x,1.13,1.14]);
        box('#a58368',[.3,.12,22.8],[x,2.05,1.14]);
        box('#b7a089',[.29,.34,22.8],[x,11.03,1.14]);
    }
    const random=seeded(492);
    for(let i=0;i<49;i++){
        const z=-10.68+i*.47;
        box('#463428',[26.82,.017,.032],[0,.226,z]);
        for(let j=0;j<5;j++){
            const x=-10.4+j*4.76+(random()-.5)*2;
            box('#3c2e29',[.024,.02,.41],[x,.227,z+.235]);
            if(i%3===0) box('#ab8060',[1+random()*1.7,.012,.014],[x-.54,.23,z+.155]);
        }
    }
    carpet(b);
    box(p.darkOak,[10.63,.27,4.6],[0,2.467,0]);
    box(p.oakEdge,[10.83,.125,4.81],[0,2.645,0],undefined,'polished');
    for(const side of [-1,1]){
        box(p.darkOak,[9.87,.39,.19],[0,2.18,side*1.99]);
        box(p.oakEdge,[10.13,.061,.16],[0,2.02,side*2.07],undefined,'polished');
        box('#75513c',[.18,.33,3.84],[side*4.76,2.201,0]);
    }
    for (const x of [-4.37,4.37]) for (const z of [-1.77,1.77]) {
        column(p.oak,.16,.22,1.66,[x,1.25,z]);
        for (const y of [.42,.64,1.84,2.05]) column(p.darkOak,.257,.257,.105,[x,y,z]);
        oval(p.oakEdge,[.201,.28,.217],[x,1.77,z]);
    }
    for (const x of [-4.16,0,4.16]) for (const side of [-1,1]) {
        const z=side===1?3.68:-4.16;
        chair(b,x+(side===1?.2:0),z,side>0?-1:1,x===0?'#69504a':'#47615c');
    }
    for(const x of [-10.77,10.82]) cabinet(b,x);
    for(const x of [-3.7,3.7]) {
        column(p.brass,.235,.42,.092,[x,2.76,-.36],16,undefined,'metal');
        column(p.gold,.11,.205,.38,[x,2.96,-.36],12,undefined,'metal');
        column(p.brass,.254,.156,.11,[x,3.205,-.36],16,undefined,'metal');
        column('#e4c9a0',.092,.111,.65,[x,3.572,-.36],12);
        beam('#48342b',[x,3.89,-.36],[x+.018,3.98,-.36],.013);
    }
    oval('#2d3337',[.157,.106,.15],[1.65,2.73,-.67],undefined,'polished');
    column(p.brass,.073,.073,.035,[1.65,2.833,-.67],10,undefined,'metal');
    box('#c19867',[1.10,.046,1.46],[-2.24,2.735,.31],[0,.22,0]);
    box('#cbb181',[1.07,.031,1.41],[-2.19,2.767,.31],[0,.34,0]);
    column(p.wax,.113,.137,.043,[-2.03,2.798,.57]);
    return b.build();
}

function Flame({ x }: { x: number }) {
    const flame=useRef<Group>(null);
    const light=useRef<PointLight>(null);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    useFrame(({clock})=>{
        const time=clock.getElapsedTime() * 7.4 + x;
        const flicker=Math.sin(time)*.56+Math.sin(time*2.3)*.24;
        if(flame.current && !reduced){
            flame.current.scale.set(1-flicker*.10,1+flicker*.16,1);
            flame.current.rotation.z=flicker*.14;
        }
        if(light.current && !reduced)light.current.intensity=31+flicker*3.0;
    });
    return <group position={[x,4.025,-.36]} ref={flame}>
        <mesh scale={[.095,.192,.099]}><sphereGeometry args={[1,10,7]} /><meshBasicMaterial color="#ff9441" toneMapped={false} transparent opacity={.56} depthWrite={false} /></mesh>
        <mesh scale={[.045,.124,.046]}><sphereGeometry args={[1,10,7]} /><meshBasicMaterial color="#ffedba" toneMapped={false} /></mesh>
        <pointLight ref={light} color="#ffb268" intensity={31} decay={2} distance={8} />
    </group>;
}

function CharterPaper({ signing, ending }: { signing: boolean; ending: boolean }) {
    const [inked,setInked]=useState(false);
    const elapsed=useRef(0);
    const signed = ending || inked;
    useFrame((_,delta)=>{
        if(!signing || signed) return;
        elapsed.current+=Math.min(delta,.25);
        if(elapsed.current>2.3)setInked(true);
    });
    const build=useMemo(()=>()=>{
        const b=geometryBuilder();
        papers(b,[.20,2.738,-1.12],signed,1.02);
        return b.build();
    },[signed]);
    return <Scenery build={build} />;
}

const roomContacts: [number,number,number,number,number][] = [
    [0,.321,0,5.65,3.0], [-4.2,.319,3.72,1.45,1.6], [4.22,.319,3.73,1.45,1.6], [.18,.319,3.74,1.45,1.6],
    [-10.8,.233,-8.5,2.8,1.2], [10.8,.233,-8.5,2.8,1.2],
];

export function MediationRoom({ signing, ending }: { signing: boolean; ending: boolean }) {
    const round = useRussiaStaging(s => s.round);
    const selection = useRussiaStaging(s => s.selection);
    const agree = signing || round > 2;
    return <>
        <Surface kind="timber" width={26.8} depth={23} position={[0,.22,.6]} repeat={[3,16]} />
        <Surface kind="timber" width={10.66} depth={4.66} position={[0,2.711,0]} repeat={[2.8,3.5]} />
        <Surface kind="plaster" width={26.9} depth={12.8} position={[0,6.54,-9.992]} repeat={[6,3]} vertical />
        <Scenery build={buildRoom} castShadow />
        <ContactPatches patches={roomContacts} strength={.41} />
        <Flame x={-3.7} /><Flame x={3.7} />
        <hemisphereLight args={['#f9d4a5','#624652',.72]} />
        <directionalLight position={[-5,9,-7]} color="#c4dfff" intensity={1.26} />
        <pointLight position={[.48,5.48,4.8]} color="#ffdfb3" intensity={37} distance={17} decay={2} />
        <CharterPaper signing={signing} ending={ending} key={signing ? 'sign' : 'draft'} />
        <Person position={[-3.72,.25,-2.81]} costume="courier" variant={2} angle={.47} pose={agree ? 'agree' : round === 1 || selection === 1 ? 'talk' : 'idle'} />
        <Person position={[.2,.25,-2.72]} costume="delegate" variant={1} angle={-.25} pose={signing ? 'sign' : round === 2 ? 'talk' : 'idle'} />
        <Person position={[3.75,.25,-2.81]} costume="loyal" variant={3} angle={-.5} pose={agree ? 'agree' : round === 0 || selection === 0 ? 'talk' : 'idle'} />
    </>;
}
