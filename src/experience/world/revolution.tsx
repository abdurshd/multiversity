import { RoadWatch } from './places/RoadWatch';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { type Group } from 'three';
import { Sea } from '../look/Sea';
import type { CastPlacement, CharacterDef, Vec3 } from '../types';
import { useExperience } from '../store';
import { HeroCharacter } from './HeroCharacter';
import { Air, Berline, Groves, MarengoLandscape, ValmyLandscape, VillageRoad } from './revolution/countryside';
import { Convention, Orangery } from './revolution/Chambers';
import { DirectorySalon, SALON_METRE } from './revolution/DirectorySalon';
import { CHAMBER_METRE } from './revolution/hallKit';
import { CoronationRegalia, Hall, Port, Scaffold, SquareArchitecture } from './revolution/interiors';
import { BastilleDistrict, Cart, Frontage, ParisRoad, Roofscape } from './revolution/paris';
import { Crowd, type Member } from '../people/Crowd';
import { Model } from './Model';
import { buildDrum } from './revolution/square';
import { Arch, Batch, People, Standard, Surface, Wall } from './revolution/scenery';
import { bourbon, crowd, piece, prussian, stone, tricolor, trim, type Person } from './revolution/sceneData';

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

/** A named figure in a hall is as tall as the people round it. */
const INDOORS = CHAMBER_METRE / 1.83;

function Actor({ id, at, facing = 0, pose = 'idle', scale = 1, outfit }: {
    id: string; at: Vec3; facing?: number; pose?: CastPlacement['pose']; scale?: number; outfit?: CharacterDef['outfit'];
}) {
    const character = useExperience((s) => s.script?.characters?.[id]);
    const def = useMemo(() => character && outfit ? { ...character, outfit } : character, [character, outfit]);
    return def ? <HeroCharacter def={def} placement={{ id, position: at, facing, pose }} scale={scale} /> : null;
}

export function ParisBastille({visiting=false}:{visiting?:boolean}) {
    const scene = useFrenchScene();
    const fallen = useExperience(s=>s.flags.includes('bastille:won'));
    const beat = visiting ? fallen ? 'bastille-falls' : 'street' : scene.beat;
    return (
        <>
            <BastilleDistrict beat={beat} />
            {(beat === 'bastille-choice' || beat === 'explore-paris') && (
                <Actor id="danton" at={beat === 'bastille-choice' ? [-1.8, 0.08, -18.5] : [-3.2, 0.08, -8]} facing={0.32} pose="command" />
            )}
            {beat === 'intro' && <Air at={[-7, 1, -21]} area={[43, 19]} color="#d8c5a7" density={13} opacity={0.18} />}
            {beat === 'bastille-massacre' && <Air at={[1, 0.4, -22]} area={[35, 29]} color="#978675" density={20} opacity={0.26} />}
        </>
    );
}

/** The National Guard keeps the people back from the scaffold on three sides. */
const CORDON: Person[] = [
    ...[-4.9, -3.95, -3, -2.05, 2.05, 3, 3.95, 4.9].map((x): Person => ({ at: [x, 0.08, -3.1], angle: 0, coat: '#2f4274', gesture: 'guard' })),
    ...[-1, 1].flatMap((s) => [-4.6, -6, -7.4, -8.8, -10.2, -11.6].map((z): Person => ({ at: [s * 5, 0.08, z], angle: s * 1.55, coat: '#2f4274', gesture: 'guard' }))),
    { at: [-2.5, 1.62, -7.2], angle: 0.4, coat: '#3f3a38' }, { at: [2.5, 1.62, -9.8], angle: -0.5, coat: '#4a4038' },
];
const TUMBREL: Member[] = [{ kind: 'draught', position: [7.6, 0.05, -15.3], facing: 2.5, clip: 'idle', phase: 2 }];
const drum = () => buildDrum();

function Concorde({ state }: { state: 'terror' | 'clemency' | 'exile' }) {
    const dismantled = state !== 'terror';
    return (
        <>
            <ParisRoad />
            <Frontage plaza />
            <Roofscape radius={45} />
            <SquareArchitecture />
            <Scaffold dismantled={dismantled} />
            <Groves trees={Array.from({ length: 19 }, (_, i) => ({ x: 19.4 + (i % 2) * 5.4, z: 27 - i * 4.2, h: 5.1 + (i * 7 % 5) }))} />
            <People people={[
                ...crowd(-8.4, -2.4, 26, 35, 8, 11, 2.2),
                ...crowd(8.9, -3, 26, 46, 8, 11, -2.2),
                ...crowd(-13, -20, 20, 12, 12, 9, 0.8),
                ...crowd(13, -21, 20, 13, 12, 9, -0.8),
                ...(dismantled ? [
                    { at: [-2.65, 1.62, -8.7] as Vec3, angle: 1.62, coat: '#785b3e', gesture: 'point' as const },
                    { at: [2.75, 1.62, -9.6] as Vec3, angle: -1.2, coat: '#6f6544', hat: 'cap' as const },
                    { at: [4.4, 0.05, -6.4] as Vec3, angle: -2.2, coat: '#6f6544', hat: 'cap' as const },
                ] : CORDON),
            ]} />
            {!dismantled && <>
                <Cart at={[5.6, 0.05, -12.6]} turn={2.5} />
                <Crowd metre={1.6} members={TUMBREL} />
                {[[-3.95, -3.1], [3.95, -3.1]].map(([x, z]) => <Model key={x} build={drum} position={[x, 1.42, z + 0.42]} rotation={[0.35, 0, 0]} roughness={0.6} metalness={0.05} grain="none" />)}
            </>}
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
                <Convention bar>
                    <Actor id="louis" at={[0.0, 0.07, 0.08]} facing={-0.3} pose="think" outfit="statesman" scale={INDOORS} />
                    <Actor id="robespierre" at={[-1.72, 0.07, -6.71]} facing={0.25} pose="command" scale={INDOORS} />
                    <Actor id="danton" at={[3.85, 0.07, -3.76]} facing={-0.75} scale={INDOORS} />
                </Convention>
            );
        case 'thermidor-cinematic':
            return index === 0 ? (
                <Convention uproar>
                    <Actor id="robespierre" at={[0.0, 0.07, -3.68]} facing={0.3} pose="think" scale={INDOORS} />
                </Convention>
            ) : (
                <DirectorySalon>
                    <Actor id="napoleon" at={[4.6, 0.2, 0.6]} facing={-0.7} pose="think" scale={SALON_METRE / 1.83} />
                </DirectorySalon>
            );
        case 'brumaire-choice':
            return (
                <Orangery>
                    <Actor id="napoleon" at={[-0.25, 0.07, 0.16]} facing={0.3} pose="command" scale={INDOORS} />
                </Orangery>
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
                    <Actor id="danton" at={[0.05, 0.07, -3.15]} facing={-0.12} pose="command" />
                </>
            );
        case 'terror-intro':
            return (
                <>
                    <Concorde state="terror" />
                    <Actor id="robespierre" at={[-1.9, 0.08, -1.9]} facing={0.24} pose={index === 2 ? 'command' : 'idle'} />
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
            <Orangery calm={departure} />
            <group ref={actor} key={String(departure)}>
                <Actor id="napoleon" at={[0, 0.07, departure ? -1 : 0.4]} facing={departure ? Math.PI - 0.32 : 0.47} pose={departure ? 'idle' : 'think'} scale={INDOORS} />
            </group>
        </>
    );
}

export function Varennes() {
    const { beat, index } = useFrenchScene();
    return (
        <>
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
            <Sea y={0.05} z={-27} size={150} depth={35} color="#4a6a6c" calm />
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
            {!occupied && !restoration && <Actor id="louis" at={[0, 0.07, -1.1]} facing={0.09} pose="command" />}
            {restoration && (
                <People people={[
                    { at: [0, 0.07, -1.1], angle: 0.09, coat: '#506387', hat: 'bicorne', scale: 1.08 },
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
    return <><ValmyLandscape beat={beat} /></>;
}

export function MarengoField() {
    const { beat, index } = useFrenchScene();
    if (beat === 'empire-cinematic') {
        return index === 0 ? (
            <>
                <MarengoLandscape dispatch />
                <Actor id="napoleon" at={[0, 0.06, 1.6]} facing={0.39} pose="command" />
                <People people={crowd(4.9, -1.7, 6, 63, 3.3, 3, -0.5, '#394d70')} />
            </>
        ) : (
            <>
                <Hall style="cathedral" />
                <CoronationRegalia />
                <Actor id="napoleon" at={[0, 1.0, -14.5]} facing={0.07} pose="command" scale={1.1} />
            </>
        );
    }
    if (beat === 'marengo-defeat' && index > 0) return <Seine restoration />;
    return <><MarengoLandscape retreat={beat === 'marengo-defeat'} /></>;
}
