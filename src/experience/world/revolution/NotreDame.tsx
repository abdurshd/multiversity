/* The coronation, after David: the Emperor lifts the crown, the Empress kneels, the Pope looks on. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DoubleSide, Vector3, type Group, type Object3D } from 'three';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { loadFigure } from '../../people/models';
import { useExperience } from '../../store';
import { Building } from '../Building';
import { HeroCharacter } from '../HeroCharacter';
import { Model } from '../Model';
import { mulberry32, Particles } from '../parts';
import { Flames, Floor, Lustre, Shafts } from './Chambers';
import { CHAMBER_METRE as M } from './hallKit';
import { buildCrown, buildHangings, buildNave, buildSanctuary, buildStands, CANDLES, DAIS, ermineShape, glassShape, NAVE, paintGlass, trainShape, velvet } from './notreDame';

const gilt = { roughness: .5, metalness: .22, grain: 'none' } as const;
const herTrain = () => trainShape(3.4, .72, 2.5), herErmine = () => ermineShape(3.4, .72, 2.5), hisTrain = () => trainShape(2.5, 1.05, 2.1), hisErmine = () => ermineShape(2.5, 1.05, 2.1);

const GOWNS = ['#f1e7d6', '#e6cfc0', '#cfd8dc', '#e8d9a8', '#d9c2cf', '#f4efe4'], COATS = ['#3a2f5a', '#7a2230', '#2f4a3c', '#26324f', '#5a2440', '#40342c'], COPES = ['#efe2bd', '#d9b98a', '#b9484a', '#efe9da'];
const GUESTS: Member[] = (() => {
    const random = mulberry32(1204), out: Member[] = [];
    const guest = (x: number, y: number, z: number, facing: number, sits: boolean) => {
        const n = out.length, lady = random() < .5;
        out.push({ kind: lady ? 'court-lady' : n % 3 ? 'courtier' : 'colonial-gent', position: [x + (random() - .5) * .16, y, z + (random() - .5) * .2], facing: facing + (random() - .5) * .35, size: (lady ? .94 : 1) * (.97 + random() * .06), clip: sits ? 'sit' : (['look', 'wait', 'listen', 'idle', 'nod'] as const)[n % 5], phase: random() * 9, tint: (lady ? GOWNS : COATS)[Math.floor(random() * 6)] });
    };
    for (const s of [-1, 1]) {
        const inward = -s * (Math.PI / 2 + .5);
        for (let i = 0; i < 17; i++) { guest(s * 4, .36, -8.7 + i * 1.02, inward, false); if (i % 4 !== 3) guest(s * 5.15, .8, -8.3 + i * 1.02, inward, false); }
        for (const z of [4.5, -.5, -5.5, -10.5]) for (let k = 0; k < 7; k++) guest(s * (NAVE.half - .62 + (k % 2) * .75), 3.86, z - 1.62 + k * .54, inward, false);
    }
    // marshals and ministers on the left of the steps, clergy round the altar and behind the Pope
    ([[-3.5, -10.9, 1.2], [-4.1, -11.8, 1.1], [-3.3, -12.4, 1], [-4.2, -13.3, .9], [-3.4, -14.2, .8], [-2.5, -13.5, .7]] as const).forEach(([x, z, f], i) => out.push({ kind: 'courtier', position: [x, DAIS.y, z], facing: f, clip: (['wait', 'look', 'listen', 'idle', 'wait', 'nod'] as const)[i], phase: i * 1.7, tint: ['#26324f', '#7a2230', '#2f3d66', '#5a2440', '#26324f', '#2f4a3c'][i] }));
    ([[2.1, -15.9, -.5], [3.6, -16.3, -.6], [4.5, -15.1, -.8], [4.55, -13.7, -1], [1.5, -16.9, -.2], [-1.7, -16.7, .2], [-2.8, -16.2, .4], [4.2, -12.5, -1.1], [2.8, -17, -.4], [-3.7, -16.4, .5]] as const).forEach(([x, z, f], i) => out.push({ kind: 'bishop', position: [x, DAIS.y, z], facing: f, clip: (['listen', 'nod', 'idle', 'wait', 'look'] as const)[i % 5], phase: i * 1.3, tint: COPES[i % 4] }));
    // two ladies carry the train
    out.push({ kind: 'court-lady', position: [-3.05, .51, -9.75], facing: 1.4, clip: 'listen', phase: 2, size: .94, tint: '#f4efe4' }, { kind: 'court-lady', position: [-2.7, .17, -9.0], facing: 1.75, clip: 'nod', phase: 5, size: .93, tint: '#e8d9a8' });
    // the Guard lines the carpet
    for (const s of [-1, 1]) for (const z of [-7.6, -4.4, -1.2, 2]) out.push({ kind: 'guard-1793', position: [s * 2.35, 0, z], facing: -s * Math.PI / 2, clip: 'breathe', phase: z + 9, tint: '#26355f' });
    return out;
})();

/** The crown between the Emperor's hands: it follows them as he raises it. */
function Raised({ who }: { who: { current: Group | null } }) {
    const crown = useRef<Group>(null), hands = useRef<Object3D[]>([]), a = useMemo(() => new Vector3(), []), b = useMemo(() => new Vector3(), []);
    useFrame(() => {
        const own = crown.current, him = who.current;
        if (!own || !him) return;
        if (hands.current.length < 2 || !hands.current[0].parent) { hands.current = []; him.traverse(o => { if (/^Bip01_[LR]_Hand$/.test(o.name)) hands.current.push(o); }); }
        own.visible = hands.current.length > 1;
        if (!own.visible) return;
        hands.current[0].getWorldPosition(a); hands.current[1].getWorldPosition(b);
        if (Math.abs(a.y - b.y) < .5 * M) a.lerp(b, .5); else if (b.y > a.y) a.copy(b);
        own.position.set(a.x, a.y + .06 * M, a.z);
    });
    return <group ref={crown} scale={M * 1.25} visible={false}><Model build={buildCrown} roughness={.25} metalness={.85} grain="none" both /></group>;
}

/** Fetches the congregation while the scene before is still on. */
export function awaitCoronation() {
    for (const model of ['napoleon-crowned', 'pope', 'josephine', 'c-court-lady', 'c-courtier', 'c-colonial-gent', 'c-bishop', 'c-guard-1793']) void loadFigure(model).catch(() => undefined);
}

export function NotreDame() {
    const def = useExperience(s => s.script?.characters?.napoleon), him = useRef<Group>(null);
    const [shape, glass, cloth, drapes, train, train2] = useMemo(() => [glassShape(), paintGlass(), velvet(), buildHangings(), herTrain(), hisTrain()] as const, []);
    useEffect(() => () => [shape, glass, cloth, drapes, train, train2].forEach(o => o.dispose()), [shape, glass, cloth, drapes, train, train2]);
    return <>
        <group scale={M}>
            <Building build={buildNave} />
            <Floor half={NAVE.half + 5.4} back={NAVE.turn - 7} front={NAVE.front} tiles="stone" />
            <Model build={buildStands} {...gilt} />
            <Model build={buildSanctuary} {...gilt} />
            <mesh geometry={shape}><meshStandardMaterial map={glass} emissiveMap={glass} emissive="#ffffff" emissiveIntensity={1.15} roughness={.4} side={DoubleSide} userData-grain="none" /></mesh>
            <mesh geometry={drapes} castShadow receiveShadow><meshStandardMaterial map={cloth} roughness={.86} side={DoubleSide} userData-grain="none" /></mesh>
            {/* the carpet, up the steps to the altar */}
            <mesh rotation-x={-Math.PI / 2} position={[0, .05, 1.4]} receiveShadow><planeGeometry args={[3.2, 21]} /><meshStandardMaterial map={cloth} color="#d9cfcf" roughness={.95} userData-grain="none" /></mesh>
            <mesh rotation-x={-Math.PI / 2} position={[0, DAIS.y + .012, -13.2]} receiveShadow><planeGeometry args={[4.2, 6]} /><meshStandardMaterial map={cloth} color="#d9cfcf" roughness={.95} userData-grain="none" /></mesh>
            <group position={[-1.2, DAIS.y - .02, -10.75]} rotation-y={-1.15}>
                <mesh geometry={train} castShadow receiveShadow><meshStandardMaterial map={cloth} roughness={.8} side={DoubleSide} userData-grain="none" /></mesh>
                <Model build={herErmine} roughness={.95} metalness={0} grain="none" />
            </group>
            <group position={[.62, DAIS.y, -11.85]} rotation-y={2.15}>
                <mesh geometry={train2} castShadow receiveShadow><meshStandardMaterial map={cloth} roughness={.8} side={DoubleSide} userData-grain="none" /></mesh>
                <Model build={hisErmine} roughness={.95} metalness={0} grain="none" />
            </group>
            <Lustre at={[0, 13, -.5]} /><Lustre at={[0, 13, -8]} />
            {[-1, 1].flatMap(s => [2, -3, -8].map(z => <Lustre key={`${s}${z}`} at={[s * 4.3, 9.4, z]} />))}
            <Flames at={CANDLES} />
            <Shafts x={NAVE.half - .1} holes={[4.5, -.5, -5.5, -10.5]} wide={2} low={16.7} high={19.6} sun={[.62, .72, .3]} power={.02} reach={21} />
        </group>
        <Crowd members={PLACED} metre={M} detail={15} />
        <group ref={him}>{def && <HeroCharacter def={def} model="napoleon-crowned" placement={{ id: 'napoleon', position: [.55 * M, DAIS.y * M, -11.6 * M], facing: -.75, pose: 'idle' }} clip="cheer" scale={M / 1.83} />}</group>
        <Raised who={him} />
        {/* kneeling: the steps and her gown hide the rest */}
        <Notable model="josephine" at={[-1.2 * M, (DAIS.y - .5) * M, -10.75 * M]} facing={1.05} metre={M * .96} clip="nod" watch={false} />
        <Notable model="pope" at={[3.1 * M, (DAIS.y + .24) * M, -14.3 * M]} facing={-.62} metre={M} clip="sit" watch={false} />
        <Particles count={90} area={24} height={26} color="#ffe6b8" size={.05} speed={.05} />
        <pointLight position={[-1.5 * M, 5.4 * M, -8.4 * M]} color="#ffdba6" intensity={120} distance={30} decay={1.6} />
        <pointLight position={[0, 5 * M, -16.4 * M]} color="#ffc67c" intensity={75} distance={24} decay={1.7} />
        <pointLight position={[1 * M, 5 * M, 1 * M]} color="#ffd9a8" intensity={60} distance={30} decay={1.6} />
        <pointLight position={[0, 17 * M, -8 * M]} color="#c9d6ff" intensity={70} distance={50} decay={1.5} />
        {[-1, 1].map(s => <pointLight key={s} position={[s * (NAVE.half + 2.6) * M, 6 * M, -5 * M]} color="#ffb26a" intensity={44} distance={24} decay={1.6} />)}
    </>;
}
const PLACED: Member[] = GUESTS.map(g => ({ ...g, position: [g.position[0] * M, g.position[1] * M, g.position[2] * M] }));
