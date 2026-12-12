import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { b, InstancedBoxes } from '../world/modern/kit';
import { Banner } from '../world/parts';
import { TimurFigure } from '../world/samarkandDetails';

/** A pack train passes the pool in the direction ordered at council. */
function PackTrain({ west }: {west:boolean}) {
    const group=useRef<Group>(null);
    const still=useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,[]);
    const cargo=useMemo(()=>{
        const pieces=[];
        for(let i=0;i<4;i++){
            const x=i*5-7.5, coat=['#bb7946','#724c39','#ce9c62','#844f35'][i];
            pieces.push(b(x,1.98,0,2.77,1.2,1.06,coat),b(x+1.4,2.95,0,.65,2.3,.73,coat,[0,0,-.34]),
                b(x+2,4,0,1.05,.56,.58,coat),b(x+2.36,3.8,0,.6,.23,.49,'#5e3d31'),
                b(x-.34,2.75,0,1.6,.92,.92,coat),b(x-1.42,1.55,0,.12,1.33,.12,'#392820',[0,0,-.3]));
            for(const s of [-1,1]){
                pieces.push(b(x+1.77,4.35,s*.19,.14,.27,.12,coat),b(x+1.99,4.08,.3*s,.11,.11,.08,'#241918'),
                    b(x,2.1,s*.63,2.1,1.46,.3,i%2?'#235566':'#9a3934'),b(x,1.53,s*.8,2.09,.12,.08,'#ffb44c'),
                    b(x,2.41,s*.91,1.72,.81,.65,'#bf965f'),b(x,2.42,s*.92,.17,.89,.73,'#5e493a'));
            }
        }
        return pieces;
    },[]);
    const legs=useMemo(()=>[-1,1].map(side=>[-1,1].flatMap(k=>[
        b(k*.91,-.76,side*k*.33,.26,1.62,.24,'#976540'),
        b(.08+k*.91,-1.54,side*k*.33,.42,.17,.29,'#442e25')
    ])),[]);
    const elapsed=useRef(0);
    useFrame((_,dt)=>{
        if(!group.current || still)return;
        const t=elapsed.current+=Math.min(.1,dt);
        group.current.position.x=(west?-1:1)*((t*1.6+27)%54-27);
        for(let i=1;i<=8;i++)group.current.children[i].rotation.z=Math.sin(t*5+i*Math.PI+Math.floor((i-1)/2))*.21;
    });
    return <group ref={group} position={[0,0,-7]} rotation-y={west?Math.PI:0}>
        <InstancedBoxes items={cargo} shadow/>
        {Array.from({length:4},(_,n)=>legs.map((items,i)=><group position={[n*5-7.5,1.61,0]} key={n*2+i}>
            <InstancedBoxes items={items} shadow/>
        </group>))}
    </group>;
}

export function Registan({caravan,west,heir,closed,open}:{caravan:boolean;west:boolean;heir:number;closed:boolean;open:boolean}) {
    const rug=useMemo(()=>{
        const tiles=[b(0,.01,0,11,.04,4.7,'#832f42')];
        for(const z of [-2,2]){
            tiles.push(b(0,.05,z,10.7,.02,.15,'#edc16b'));
            for(let i=-8;i<=8;i++)tiles.push(b(i*.61,.061,z*.82,.28,.02,.28,i%2?'#f0c471':'#57bca9',[0,.785,0]));
        }
        return tiles;
    },[]);
    return <>
        <InstancedBoxes items={rug}/>
        {caravan && <PackTrain west={west}/>}
        {!closed && !caravan && [-1,1].map((s,i)=><group key={i} position={[s*5.7,0,-4]}>
            <Banner height={6.6} color={heir===1?'#942e44':heir===2?'#00888f':i?'#295283':'#bd6f2e'}/>
            <TimurFigure outfit={heir===1?'rider':heir===2?'scholar':'prince'} scale={2.25}
                position={[s*-.92,0,.2]} facing={s*-.85} gesture={heir===2?'read':'listen'}/>
        </group>)}
        {open && <TimurFigure outfit={heir===1?'prince':'scholar'} gesture="read" position={[2.7,0,-2.8]} facing={-.58} scale={2.38}/>}
        {heir===3 && <TimurFigure outfit="rider" gesture="listen" position={[-2.8,0,-3]} scale={2.25}/>}
    </>;
}
