import { useMemo } from 'react';
import { HeroCharacter } from '../world/HeroCharacter';
import { b, Crowd, InstancedBoxes } from '../world/modern/kit';
import { TimurFigure } from '../world/samarkandDetails';
import type { Site } from './sites';

type Props={site:Site;flags:string[];ending?:string;open:boolean;closed:boolean};
const paper='#efe2b6',iron='#363439';

function Station({site,open,closed,ending,flags}:Props){
    const radio=site.trade==='radio';
    const passengers=radio ? flags.includes('resisted')||flags.includes('fought-on') : flags.includes('emancipation');
    const luggage=useMemo(()=>{
        const cases=[];
        const count=closed?1:passengers?7:open?4:2;
        for(let i=0;i<count;i++){
            const x=-2.24-i%3*1.52,y=.56+Math.floor(i/3)*1.12;
            cases.push(b(x,y,0,1.42,1.04,.84,['#704629','#994e36','#2f544f'][i%3]),
                b(x,y+.58,0,.5,.13,.16,iron),b(x+.18,y+.19,.44,.33,.23,.06,paper,[0,0,.16]));
            for(const s of [-1,1])cases.push(b(x+.45*s,y,0,.12,1.06,.9,'#351f17'));
        }
        // A shelf full of schoolbooks on the London return, a single
        // unanswered register when the school can no longer be reached.
        if(radio){
            for(let i=0;i<(open?9:closed?1:4);i++){
                const x=2.2+i*.28;
                cases.push(b(x,.82,0,.26,1.55,.88,i%2?'#19374d':'#7e302b'),
                    b(x,1.15,.45,.21,.11,.05,paper),b(x,.38,.45,.21,.09,.05,paper));
            }
        }else{
            for(let i=0;i<2;i++)cases.push(b(0,4.52+i*.23,.2,18,.046,.046,iron,[0,0,.024]));
            for(const s of [-1,1])cases.push(b(s*8,2.51,.18,.24,5.02,.24,'#784a28'),
                b(s*8,4.57,.18,1.41,.2,.3,'#724229'));
        }
        return cases;
    },[radio,closed,open,passengers]);
    return <>
        <group position={[0,.03,-2.46]}><InstancedBoxes items={luggage} shadow/></group>
        {passengers && !closed && !ending && <Crowd spots={[-1,1].map(s=>({at:[s*2.9,0,-5.7],count:3,spread:3,facing:-s*1.57}))}
            palette={['#393a4b','#834735','#345449']} seed={49} scale={4.1} stroll={2.2}/>}
        {ending && open && !radio && <HeroCharacter
            def={{id:'isaac-family',name:'',role:'',outfit:'statesman',face:'',robe:'#724358',accent:'#e2b475'}}
            placement={{id:'isaac-family',position:[-1.77,.04,-.45],facing:.84,pose:'idle'}} scale={1.43} nameplate={false}/>}
    </>;
}

function Family({ending,flags}:Props){
    const reunited=ending==='unified-succession';
    const west=ending==='western-campaign';
    const letter=ending==='unified-succession-by-sword';
    if(reunited||west||letter)return <>
        {(west||reunited) && <TimurFigure outfit="rider" gesture="listen" position={[-2.25,0,-1.23]} facing={1.05} scale={2.62}/>}
        {!west && <TimurFigure outfit="scholar" gesture="read" position={[1.72,.05,.05]} facing={-.87} scale={1.54}/>}
        {west && <group position={[2.78,1.82,-.67]} rotation-z={-.27}>
            {[-.37,.37].map((x,i)=><mesh key={x} position-x={x} castShadow>
                <cylinderGeometry args={[.36,.36,3.54,16]}/><meshStandardMaterial color={i?'#295d8b':'#1f9586'}/>
            </mesh>)}
            <InstancedBoxes items={[-1,1].map(s=>b(0,s*1.45,0,1.52,.23,.81,'#d9aa48'))}/>
        </group>}
    </>;
    if(!flags.includes('path-east'))return null;
    return <group position={[-3.61,.12,-2.25]} rotation-y={.29}>
        <InstancedBoxes shadow items={Array.from({length:flags.includes('defied-fever')?6:3},(_,i)=>[
            b(i%3*1.1,Math.floor(i/3)*.74+.37,0,1.05,.72,1.63,'#dad0af'),
            b(i%3*1.1,Math.floor(i/3)*.74+.37,0,.16,.76,1.69,'#704e31')
        ]).flat()}/>
    </group>;
}

export function Homecoming(props:Props){
    const {site,open,ending}=props;
    if(site.trade==='scribe')return <Family {...props}/>;
    if(site.trade==='radio'||site.trade==='wire')return <Station {...props}/>;
    if(site.world==='paris-1789' && ending && open)return <group position={[7.65,0,-3.6]} rotation-y={-.72}>
        <InstancedBoxes shadow items={[
            b(0,1.56,0,3.47,3.12,2.22,'#954932'),b(0,1.7,1.1,2.36,1.75,.24,'#281e20'),
            b(0,1.33,1.34,2.13,.77,.15,'#fe7828'),b(0,3.88,0,.99,1.77,1.12,'#713c37'),
            b(0,.94,1.41,3.77,.24,.93,paper),
        ]}/>
        <pointLight position={[0,1.56,2]} color="#ffa045" intensity={12} distance={7}/>
    </group>;
    return null;
}
