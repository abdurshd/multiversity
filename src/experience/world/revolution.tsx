import { RoadWatch } from './places/RoadWatch';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Fog, type Group } from 'three';
import type { CastPlacement, CharacterDef, Vec3 } from '../types';
import { useExperience } from '../store';
import { HeroCharacter } from './HeroCharacter';
import { Air, Berline, Groves, MarengoLandscape, ValmyLandscape, VillageRoad } from './revolution/countryside';
import { CoronationRegalia, Hall, Port, Scaffold, SquareArchitecture } from './revolution/interiors';
import { BastilleDistrict, Frontage, ParisRoad, Roofscape } from './revolution/paris';
import { Arch, Batch, People, Standard, Surface, Wall } from './revolution/scenery';
import { bourbon, crowd, piece, prussian, stone, tricolor, trim } from './revolution/sceneData';

function useFrenchScene() {
    const beat = useExperience((s) => s.beatId);
    const index = useExperience((s) => s.narrationIndex);
    const ending = useExperience((s) => s.ending?.id ?? '');
    if (beat !== 'ending') return { beat, index };
    // The ending screen keeps the preceding environment mounted. Keep its final
    // tableau in that environment as the camera and the epilogue settle.
    const finalBeats: Record<string, string> = {
        'old-regime': 'bastille-massacre',
        'old-regime-valmy': 'brunswick-paris',
        'old-regime-marengo': 'marengo-defeat',
        'constitutional-monarchy': 'constitution-cinematic',
        'girondist-victory': 'girondin-cinematic',
        'girondist-victory-danton': 'clemency-cinematic',
        'robespierre-eternal': 'eternal-terror',
        'napoleonic-empire': 'empire-cinematic',
        'directory-republic': 'directory-cinematic',
    };
    return { beat: finalBeats[ending] ?? ending, index: 1 };
}

function Actor({ id, at, facing = 0, pose = 'idle', scale = 1.21, outfit }: {
    id: string; at: Vec3; facing?: number; pose?: CastPlacement['pose']; scale?: number; outfit?: CharacterDef['outfit'];
}) {
    const character = useExperience((s) => s.script?.characters?.[id]);
    const def = useMemo(() => character && outfit ? { ...character, outfit } : character, [character, outfit]);
    return def ? <HeroCharacter def={def} placement={{ id, position: at, facing, pose }} scale={scale} /> : null;
}

function Haze({ color, near, far }: { color: string; near: number; far: number }) {
    const scene = useThree((state) => state.scene);
    useLayoutEffect(() => {
        const previous = scene.fog;
        const fog = new Fog(color, near, far);
        scene.fog = fog;
        return () => {
            if (scene.fog === fog) scene.fog = previous;
        };
    }, [scene, color, near, far]);
    return null;
}

export function ParisBastille({visiting=false}:{visiting?:boolean}) {
    const scene = useFrenchScene();
    const fallen = useExperience(s=>s.flags.includes('bastille:won'));
    const beat = visiting ? fallen ? 'bastille-falls' : 'street' : scene.beat;
    return (
        <>
            <Haze color={beat === 'bastille-massacre' ? '#b2a092' : '#c4bbaa'} near={beat === 'bastille-battle' ? 181 : 95} far={beat === 'bastille-battle' ? 375 : 310} />
            <BastilleDistrict beat={beat} />
            {(beat === 'bastille-choice' || beat === 'explore-paris') && (
                <Actor id="danton" at={beat === 'bastille-choice' ? [-1.8, 0.08, -18.5] : [-3.2, 0.08, -8]} facing={0.32} pose="command" scale={1.36} />
            )}
            {beat === 'intro' && <Air at={[-7, 1, -21]} area={[43, 19]} color="#d8c5a7" density={13} opacity={0.18} />}
            {beat === 'bastille-massacre' && <Air at={[1, 0.4, -22]} area={[35, 29]} color="#978675" density={20} opacity={0.26} />}
        </>
    );
}

function Concorde({ state }: { state: 'terror' | 'clemency' | 'exile' }) {
    const dismantled = state !== 'terror';
    return (
        <>
            <Haze color="#a7a19e" near={48} far={188} />
            <ParisRoad />
            <Frontage plaza />
            <Roofscape radius={45} />
            <SquareArchitecture />
            <Scaffold dismantled={dismantled} />
            <Groves trees={Array.from({ length: 19 }, (_, i) => ({ x: 19.4 + (i % 2) * 5.4, z: 27 - i * 4.2, h: 5.1 + (i * 7 % 5) }))} />
            <People people={[
                ...crowd(-6.3, -1.5, 17, 35, 6.8, 9.3, -2.46),
                ...crowd(6.8, -2.2, 16, 46, 6.6, 8.1, 2.44),
                ...(dismantled ? [
                    { at: [-2.65, 1.62, -8.7] as Vec3, angle: 1.62, coat: '#785b3e', gesture: 'point' as const },
                    { at: [3.17, 0.05, -7.5] as Vec3, angle: -1.67, coat: '#6f6544', gesture: 'raise' as const },
                ] : crowd(0, -11.6, 5, 8, 7, 1.8, 0.1, '#344355')),
            ]} />
            <Standard at={[-6.3, 0, -10.4]} colors={tricolor} height={7} />
            <Air at={[0, 0.8, -20]} area={[22, 21]} color="#d9c4ab" density={10} opacity={0.13} />
        </>
    );
}

export function ParisTerror() {
    const { beat, index } = useFrenchScene();
    switch (beat) {
        case 'kings-trial':
            return (
                <>
                    <Hall style="assembly" />
                    <Actor id="louis" at={[0, 0.08, -1.3]} facing={0.08} pose="think" outfit="statesman" />
                    <Actor id="robespierre" at={[-3.2, 0.08, -3.55]} facing={0.66} pose="command" />
                    <Actor id="danton" at={[3.2, 0.08, -3.55]} facing={-0.55} />
                </>
            );
        case 'thermidor-cinematic':
            return index === 0 ? (
                <>
                    <Hall style="assembly" arrest />
                    <Actor id="robespierre" at={[0, 0.62, -4.22]} facing={0.34} pose="think" />
                    <People people={[
                        { at: [-1.85, 0.07, -3.25], angle: 0.72, coat: '#364763', gesture: 'guard' },
                        { at: [1.89, 0.07, -3.15], angle: -0.72, coat: '#364763', gesture: 'guard' },
                    ]} />
                </>
            ) : (
                <>
                    <Hall style="directory" />
                    <People people={Array.from({ length: 5 }, (_, i) =>
                        ({ at: [-2.4 + i * 1.2, 0.07, -4.8] as Vec3, angle: 0.05, coat: '#644c4c', hat: 'bicorne' as const })
                    )} />
                </>
            );
        case 'brumaire-choice':
            return (
                <>
                    <Hall style="orangery" />
                    <Actor id="napoleon" at={[-0.5, 0.08, 0]} facing={0.37} pose="command" scale={1.37} />
                    <People people={[
                        { at: [-3.5, 0.08, -2.2], angle: 1.02, coat: '#76463d', gesture: 'point' },
                        { at: [3.05, 0.08, -2.3], angle: -1.12, coat: '#655044', gesture: 'raise' },
                    ]} />
                </>
            );
        case 'directory-cinematic':
            return <FailedCoup departure={index > 0} />;
        case 'girondin-cinematic':
            return index === 0
                ? <><Port /><Actor id="louis" at={[0, 0.3, 2]} facing={-0.8} pose="think" outfit="statesman" /></>
                : <Concorde state="exile" />;
        case 'clemency-cinematic':
            return (
                <>
                    <Concorde state="clemency" />
                    <Actor id="danton" at={[0.05, 0.07, -3.15]} facing={-0.12} pose="command" scale={1.39} />
                </>
            );
        case 'terror-intro':
            return (
                <>
                    <Concorde state="terror" />
                    <Actor id="robespierre" at={[-1.9, 0.08, -1.9]} facing={0.24} pose={index === 2 ? 'command' : 'idle'} scale={1.43} />
                </>
            );
        case 'terror-choice':
            return (
                <>
                    <Concorde state="terror" />
                    <Actor id="robespierre" at={[-2.65, 0.08, -2.0]} facing={0.47} pose="command" />
                    <Actor id="danton" at={[2.65, 0.08, -2.0]} facing={-0.47} pose="think" />
                </>
            );
        case 'eternal-terror':
            return (
                <>
                    <Concorde state="terror" />
                    {index === 0
                        ? <Actor id="danton" at={[0.14, 1.62, -6.23]} facing={0.14} pose="command" />
                        : <Actor id="robespierre" at={[-0.76, 0.07, -3.15]} facing={0.07} pose="idle" />}
                </>
            );
        default:
            return <Concorde state="terror" />;
    }
}

function FailedCoup({ departure }: { departure: boolean }) {
    const actor = useRef<Group>(null);
    const elapsed = useRef(0);
    const lastDeparture = useRef(departure);
    useFrame((_, dt) => {
        if (!actor.current) return;
        if (lastDeparture.current !== departure) elapsed.current = 0;
        lastDeparture.current = departure;
        elapsed.current += Math.min(dt, 0.25);
        if (departure) {
            const travel = Math.min(1, elapsed.current * 0.17);
            actor.current.position.set(Math.sin(travel * 1.05) * -2.4, 0, -travel * 7);
        } else {
            const loseBalance = Math.min(1, Math.max(0, (elapsed.current - 2.2) / 1.15));
            actor.current.rotation.z = Math.sin(loseBalance * Math.PI / 2) * -0.38;
            actor.current.position.y = -loseBalance * 0.32;
        }
    });
    return (
        <>
            <Hall style="orangery" refusal />
            <group ref={actor} key={String(departure)}>
                <Actor id="napoleon" at={[0, 0.07, departure ? -1.1 : 1.1]} facing={departure ? Math.PI - 0.32 : 0.47} pose={departure ? 'idle' : 'think'} />
            </group>
            <People people={[
                { at: [-2.35, 0.07, -1.05], angle: 1.2, coat: '#76463d', gesture: 'point' },
                { at: [2.75, 0.07, -0.8], angle: -1.2, coat: '#655044', gesture: 'raise' },
            ]} />
        </>
    );
}

export function Varennes() {
    const { beat, index } = useFrenchScene();
    return (
        <>
            <Haze color="#26283d" near={24} far={119} />
            <VillageRoad />
            <RoadWatch/>
            {((beat === 'varennes-intro' && index > 0) || beat === 'varennes-choice') && (
                <>
                    <Actor id="louis" at={[-1.68, 0.08, 4.9]} facing={0.22} pose="think" outfit="statesman" />
                    <Actor id="marie-antoinette" at={[1.75, 0.08, 4.6]} facing={-0.14} />
                </>
            )}
        </>
    );
}

function Seine({ occupied = false, restoration = false }: { occupied?: boolean; restoration?: boolean }) {
    return (
        <>
            <Haze color={occupied ? '#a9a8a2' : '#c4b7a2'} near={54} far={218} />
            <Surface at={[0, 0.045, -27]} size={[114, 35]} color="#749099" style="water" repeat={[9, 3]} wet />
            <Surface at={[0, 0.048, 2]} size={[101, 25]} color="#aa9c83" style="cobbles" repeat={[10, 2]} />
            <Wall at={[0, 0.44, -10]} size={[102, 0.88, 1.0]} color="#a69076" courses={[9, 1]} />
            <Wall at={[0, 1.06, -9.6]} size={[102, 0.45, 0.77]} color="#b0a087" courses={[9, 1]} />
            <group position={[0, 0, -18.5]}>
                <Batch pieces={[
                    piece([0, 4.8, 0], [64, 0.53, 4.1], trim),
                    piece([0, 4.28, 0], [64, 0.55, 4.7], stone),
                    piece([0, 5.12, 2.08], [64, 0.19, 0.29], '#b49877'),
                ]} />
                {[-24, -12, 0, 12, 24].map((x) => (
                    <group key={x} position={[x, 0, 0]}>
                        <Arch radius={4.5} spring={-0.96} width={0.63} depth={4.25} />
                        <Wall at={[6.0, 2.02, 0]} size={[2.4, 4.11, 4.32]} color="#a99377" />
                    </group>
                ))}
            </group>
            <group position={[0, 0, -48]}><SquareArchitecture /></group>
            <group position={[0, 0, -92]}><Roofscape radius={37} /></group>
            <Standard at={[-4.75, 0.07, -4.3]} height={7.9} colors={occupied ? prussian : bourbon} royal={!occupied} />
            <Standard at={[4.82, 0.07, -3.9]} height={7.3} colors={occupied ? prussian : restoration ? bourbon : tricolor} turned={0.22} royal={restoration} />
            <People people={occupied ? [
                ...crowd(-5, -2.7, 8, 39, 6, 2.9, -0.28, '#31394e'),
                ...crowd(5, -2.8, 9, 43, 6, 2.5, 0.2, '#31394e'),
            ] : [
                ...crowd(-6, 0, 15, 81, 8, 7, 1.25),
                ...crowd(6, 0, 15, 84, 8, 7, -1.25),
                ...crowd(-4.8, -4.2, 5, 40, 4.9, 1.7, 0.1, '#34465d'),
            ]} />
            {!occupied && !restoration && <Actor id="louis" at={[0, 0.07, -1.1]} facing={0.09} pose="command" scale={1.52} />}
            {restoration && (
                <People people={[
                    { at: [0, 0.07, -1.1], angle: 0.09, coat: '#506387', hat: 'bonnet', scale: 1.29 },
                    { at: [-1.8, 0.08, -2.43], angle: 0.25, coat: '#9a824d', gesture: 'guard' },
                    { at: [1.8, 0.08, -2.44], angle: -0.18, coat: '#9a824d', gesture: 'guard' },
                ]} />
            )}
            {(occupied || restoration) && <Berline at={[-2.8, 0.05, -7.3]} turn={1.3} />}
        </>
    );
}

export function ValmyField() {
    const { beat, index } = useFrenchScene();
    if (beat === 'constitution-cinematic') return <Seine />;
    if (beat === 'brunswick-paris') {
        return index > 0 ? <Seine occupied /> : (
            <>
                <Haze color="#abb1ab" near={72} far={285} />
                <ValmyLandscape beat={beat} />
                <People people={[
                    ...crowd(-4.3, -1.1, 11, 58, 9, 8.6, 0.18, '#4c5776'),
                    ...crowd(5.4, 5.8, 13, 74, 10, 8.5, 0.26, '#536581'),
                    ...crowd(0, -17, 12, 47, 18, 3.8, 0.07, '#333b4f'),
                ]} />
                <Batch pieces={[-4.3, 0.7, 4.8].map((x, i) => piece([x, 0.1, -3 + i * 3], [0.13, 0.13, 2.15], '#5c4635', [0, i * 0.95, 0]))} />
            </>
        );
    }
    return <><Haze color="#bbc0b2" near={180} far={482} /><ValmyLandscape beat={beat} /></>;
}

export function MarengoField() {
    const { beat, index } = useFrenchScene();
    if (beat === 'empire-cinematic') {
        return index === 0 ? (
            <>
                <Haze color="#b5a690" near={62} far={312} />
                <MarengoLandscape dispatch />
                <Actor id="napoleon" at={[0, 0.06, 1.6]} facing={0.39} pose="command" />
                <People people={crowd(4.9, -1.7, 6, 63, 3.3, 3, -0.5, '#394d70')} />
            </>
        ) : (
            <>
                <Hall style="cathedral" />
                <CoronationRegalia />
                <Actor id="napoleon" at={[0, 1.0, -14.5]} facing={0.07} pose="command" scale={1.55} />
            </>
        );
    }
    if (beat === 'marengo-defeat' && index > 0) return <Seine restoration />;
    return <><Haze color="#bdaf97" near={186} far={495} /><MarengoLandscape retreat={beat === 'marengo-defeat'} /></>;
}
