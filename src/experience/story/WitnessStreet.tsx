import { Company } from './Company';
import { Exhibit } from './Exhibit';
import { TimurFigure } from '../world/TimurFigure';
import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Check, MessageCircle } from 'lucide-react';
import { figureScale, streets, useStreetBeat } from '../walk/streets';
import { walkTo } from '../walk/walkState';
import { PerspectiveCamera, Vector3 } from 'three';
import { useExperience } from '../store';
import { WorldScene } from '../world/WorldScene';
import { HeroCharacter } from '../world/HeroCharacter';
import { Street } from '../world/places/Street';
import { b, InstancedBoxes } from '../world/modern/kit';
import { softSprite } from '../world/textures';
import { Neighborhood } from './Neighborhood';
import { Homecoming } from './Homecoming';
import { Registan } from './Registan';
import { homeOf, meeting, sites, streetState, type Site } from './sites';
import { symbols } from './symbols';
import { inspect, useVisit } from './visit';

const stations=[-4.2,0,4.2];

const paper='#f1d49a', timber='#734225';

/** The witness's size on the inspection stage, before the stage itself is scaled. */
const FIGURE=1.52;
const LATE=new Set(['petrov-choice','last-call','reykjavik-choice']);

const Witness=memo(function Witness({site,pose='idle'}:{site:Site;pose?:'idle'|'think'|'command'}) {
    const def=useExperience(s=>s.script?.characters?.['local-'+sites[s.script.chapterId].world]);
    // Karl is a young baker in 1948, fifty when the Wall stands, and an old man in the eighties
    const late=useExperience(s=>[s.beatId,s.decisions[s.decisions.length-1]?.beatId].some(id=>LATE.has(id??'')));
    const model=site.world==='berlin-1962' ? late?'karl-1986':'karl-1962' : undefined;
    if(site.trade==='scribe')return <TimurFigure outfit="scholar" position={[0,0,0]} facing={.1} scale={2.7}
        gesture={pose==='command'?'command':'read'}/>;
    return def?<group scale={[.82,1,.95]}><HeroCharacter def={def} model={model} placement={{id:def.id,position:[0,0,0],facing:pose==='command'?-.38:pose==='think'?.55:.1,pose}}
        scale={FIGURE} nameplate={false}/></group>:null;
});

/** Reappears in the same coat when the player returns to the street. */
export function ArrivalWitness() {
    const script=useExperience(s=>s.script);
    const beat=useStreetBeat();
    const active=useExperience(s=>s.activeHotspotId);
    const visited=useExperience(s=>s.visitedHotspots);
    if(!script || beat?.kind!=='explore')return null;
    const site=sites[script.chapterId];
    const person=beat.hotspots.find(h=>h.speaker?.startsWith('local-'));
    if(!site?.arrival || !person)return null;
    const talk=()=>{
        if(beat.walk)walkTo(person.position[0],person.position[2],person.id);
        else {
            const state=useExperience.getState();
            state.visitHotspot(person.id);
            state.openHotspot(person.id);
        }
    };
    // on a street they are as tall as the one who walks up to them
    const size=site.trade!=='scribe' && streets[beat.environment] ? figureScale('witness',beat.environment)/FIGURE : site.scale;
    return <group position={site.arrival} rotation-y={site.turn??0} scale={size}>
        <Witness site={site}/>
        {!active && <Html center position={[0,6.63,0]} zIndexRange={[16,0]}>
            <button type="button" className="mv-local-name" onClick={talk} aria-label={person.label}>
                {visited.includes(person.id)?<Check size={17}/>:<MessageCircle size={17}/>}
                <span>{person.label}</span>
            </button>
        </Html>}
    </group>;
}

function Desk({closed,site}:{closed:boolean;site:Site}) {
    const pieces=useMemo(()=>{
        const items=[b(0,2,0,3.36,.26,1.78,timber),b(0,1.75,0,3.16,.22,1.58,'#49291c')];
        for(const x of [-1.34,1.34])for(const z of [-.62,.62])items.push(b(x,.88,z,.21,1.76,.21,timber));
        items.push(b(-.36,2.24,0,1.73,.19,1.21,closed?'#812f25':paper));
        if(!closed)for(let i=0;i<6;i++)items.push(b(-.42,2.35,i*.15-.36,1.23,.02,.045,'#533728'));
        for(const x of [-1.25,.53])items.push(b(x,2.32,0,.21,.23,1.31,'#d7aa69'));
        items.push(b(.92,2.39,.31,.43,.48,.42,'#173039'),b(.99,3,.32,.073,1.42,.09,'#ede3c4',[0,0,-.31]));
        return items;
    },[closed]);
    return <group position={[stations[0],0,.3]} rotation-y={.29}>
        <InstancedBoxes items={pieces} shadow/>
        {site.trade==='scribe' && <group position={[0,1.9,.94]}>
            <mesh rotation-x={Math.PI/2}><cylinderGeometry args={[.34,.34,.16,18]}/><meshStandardMaterial color="#b42620"/></mesh>
            {[-.13,.13,0].map((x,i)=><mesh key={i} position={[x,i===2?.11:-.09,.09]}>
                <torusGeometry args={[.095,.018,6,12]}/><meshStandardMaterial color="#ffd47a"/>
            </mesh>)}
        </group>}
    </group>;
}

function Cargo({closed,open}:{closed:boolean;open:boolean}) {
    const items=useMemo(()=>{
        const pieces=[];
        for(let i=0;i<(closed?1:open?3:2);i++){
            const x=i===2?-.21:i===1?.92:-.92, y=i===2?2.06:.68;
            pieces.push(b(x,y,0,1.79,1.28,1.52,'#965c35'));
            for(const z of [-.58,.58])pieces.push(b(x,y,z,1.84,1.34,.16,'#47342a'));
            for(const s of [-1,1])pieces.push(b(x+s*.66,y,.78,.13,1.27,.09,'#422a1b'));
            pieces.push(b(x,y,.84,1.65,.16,.08,'#dd9c50',[0,0,.61]));
        }
        if(closed)pieces.push(b(.4,.13,1.55,1.82,.21,1.35,timber,[0,.36,0]));
        return pieces;
    },[closed,open]);
    return <group position={[stations[2],0,.35]} rotation-y={-.33}><InstancedBoxes items={items} shadow/></group>;
}

function StreetCamera({site}:{site:Site}){
    const focus=useExperience(s=>s.inspection);
    const returning=useVisit()==='result'&&site.trade!=='scribe';
    const camera=useThree(s=>s.camera);
    const aspect=useThree(s=>s.size.width/s.size.height);
    const still=useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,[]);
    const target=useRef(new Vector3());
    const frame=useMemo(()=>{
        const small=aspect<.9;
        const d=small?Math.max(19,10.6/aspect):15;
        const x=stations[focus]??0;
        const point=(a:number,y:number,z:number)=>new Vector3(a,y,z).multiplyScalar(site.scale)
            .applyAxisAngle(new Vector3(0,1,0),site.turn??0).add(new Vector3(...site.at));
        if(returning&&focus<0){
            const left=['radio','press','wire','rail','water'].includes(site.trade)
            const side=left?-1:1;
            return {fov:small?55:43,eye:point(side*5.7,4.83,small?19:12.3),aim:point(side*1.58,small?1.77:2.06,0)};
        }
        return {fov:small?62:46, eye:focus<0?point(.7,6,d):focus===1 && site.trade!=='scribe'?point(-.79,4.59,small?6.3:5.7):point(x*.5+.7,5.3,small?11:8),
            aim:focus<0?point(0,small?1.78:2.08,0):point(x,focus===1?(site.trade==='scribe'?3:3.64):1.69,.1)};
    },[aspect,site,focus,returning]);
    useLayoutEffect(()=>{
        if(!(camera instanceof PerspectiveCamera))return;
        camera.clearViewOffset();
        camera.fov=frame.fov;
        camera.updateProjectionMatrix();
        if(focus<0||still){
            camera.position.copy(frame.eye);target.current.copy(frame.aim);camera.lookAt(frame.aim);
        }
    },[camera,focus,frame,still]);
    useFrame((_,dt)=>{
        const alpha=still?1:1-Math.exp(-dt*5);
        camera.position.lerp(frame.eye,alpha);
        target.current.lerp(frame.aim,alpha);
        camera.lookAt(target.current);
    });
    return null;
}

export function WitnessStreet(){
    const chapter=useExperience(s=>s.script!.chapterId);
    const flags=useExperience(s=>s.flags);
    const decisions=useExperience(s=>s.decisions);
    const place=useExperience(s=>s.beatId);
    const home=useMemo(()=>homeOf(chapter,place,decisions),[chapter,place,decisions]);
    const ending=useExperience(s=>s.ending);
    const beat=useExperience(s=>s.script?.beats[s.beatId]);
    const focus=useExperience(s=>s.inspection);
    const visit=useVisit();
    const {ground:site,away}=useMemo(()=>visit==='search'?meeting(home,beat):{ground:home,away:false},[visit,home,beat]);
    // a room on the home site's own ground: the scene as it is, with a paper table in place of the street stall
    const room=away && site.world===home.world;
    const stall=useMemo<Site>(()=>room?{...site,world:'southwick-1944'}:site,[room,site]);
    const still=useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,[]);
    const state=streetState(site,flags,decisions,ending?.id);
    const {closed,open}=state;
    const count=visit==='search' && beat?.kind==='choice'?beat.options.length:0;
    const light=closed?'#94bcff':open?'#ffcd82':'#ffdba2';
    const snow=site.world==='union-square-1991' && (beat?.id==='departure' || beat?.id==='ending') && ending?.id!=='committee';
    const world=site.trade==='scribe' && closed && !away?'samarkand-dusk':site.world;
    return <>
        <WorldScene environment={world} visiting={!room}/>
        <group position={site.at} scale={site.scale} rotation-y={site.turn??0}>
            {site.trade!=='scribe' && !away && <Street height={4.36} floor={.02}
                dress={snow?'winter':site.world==='philadelphia'?'colonial':site.world==='paris-1789'?'worker':site.trade==='clinic'?'medic':site.trade==='water'?'future':site.world==='senate-1825'?'imperial':site.trade==='wire'?'victorian':site.world==='seoul-1945'?'hanbok':site.trade==='network'||site.world==='union-square-1991'?'modern':'coat'}
                lanes={[[-7,-18,0,12,closed?1:open?6:4,still?0:1.79],[6,-6,Math.PI,12,closed?1:open?6:4,still?0:1.93]]}/>}
            {site.trade==='scribe' && !away && <Registan {...state}/>}
            {away && <Company world={site.world}/>}
            {!away && <Homecoming site={site} flags={flags} ending={ending?.id} {...state}/>}
            {site.trade==='scribe'?<Desk site={site} closed={closed}/>:<Exhibit site={stall} {...state} result={visit==='result'}/>}
            <Witness site={site} pose={closed?'think':open?'command':'idle'}/>
            {site.trade==='scribe' ? <Cargo closed={closed} open={open}/> :
                !away && <Neighborhood site={site} flags={flags} {...state}/>}
            <mesh rotation-x={-Math.PI/2} position={[0,.1,0]}>
                <planeGeometry args={[5,3]}/><meshBasicMaterial transparent opacity={.75} depthWrite={false} color="#1f1312" map={softSprite()}/>
            </mesh>
            {closed && !away && !['clinic','network','water'].includes(site.trade) && <InstancedBoxes items={[-1,1].flatMap(s=>[b(0,1.84,-4+s*.16,15,.53,.27,timber,[0,0,s*.14]),b(s*5,1.92,-4,.56,3.9,.63,'#452e25')])} shadow/>}
            <pointLight position={[3,6,5]} color={light} distance={site.scale*17} intensity={site.scale**2*(site.trade==='scribe'?66:24)}/>
            {focus===-1 && stations.slice(0,count).map((x,i)=>{const Icon=symbols[i]; return <Html key={x} position={[x,i===1?6.6:3.85,0]} center zIndexRange={[21,0]}>
                <button type="button" className="mv-source-mark" tabIndex={-1} aria-hidden="true" onClick={()=>inspect(i)}><Icon size={19}/></button>
            </Html>;})}
        </group>
        <StreetCamera site={site}/>
    </>;
}
