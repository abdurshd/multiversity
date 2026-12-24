import { Chairs, type Place } from '../Furniture';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { Flag } from '../civilwar';
import { Building } from '../Building';
import { buildBrandenburg, buildSchloss, SANDSTONE } from '../europe/palaces';
import type { House } from '../houseKit';
import { Houses } from '../Houses';
import { Batch, Box, Grove, Surface, type Placement } from './scenery';
import { DispatchTable, PeriodFigure } from './people';
import { Model } from '../Model';
import { buildBlackTourer } from './motors';


/** Blocks of flats and ministries along the avenue. */
const AVENUE: House[] = [-1, 1].flatMap((side) => ['#c3b294', '#d3c2a3', '#b3b4a4', '#cbb08c', '#bfb6a0', '#d2bf9c', '#b9a88c'].map((wall, i): House => ({
    at: [side * 43, 0, -27 + i * 16.9], turn: -side * Math.PI / 2, wide: 13, deep: 12.1, floors: 3 + (i + (side > 0 ? 1 : 0)) % 2, wall, trim: '#e0d3b8', roof: i % 3 ? '#596066' : '#66594f', balconies: i % 2 === 0, shop: i % 3 === 1 ? '#3b3f3a' : undefined, seed: i * 3 + side,
})));
const GATE = buildBrandenburg();

function Palace({ occupation }: { occupation: boolean }) {
    return <>
        <Building build={buildSchloss} at={[0, 0, -90]} courses={SANDSTONE} />
        {!occupation && <Flag position={[0, 41.2, -77]} kind="german-empire" height={4} size={0.54} />}
    </>;
}

function Gate() {
    return <group position={[0, 0, 112]} rotation={[0, Math.PI, 0]} scale={0.95}><Building build={GATE} /></group>;
}

const avenueTrees: Vec3[] = Array.from({ length: 10 }, (_, i): Vec3[] => [[-16.5, 0, -34 + i * 13], [16.5, 0, -31 + i * 13]]).flat();

function Avenue() {
    const beds: Placement[] = avenueTrees.map(([x, , z]) => ({ at: [x, 0.1, z], size: [4.45, 0.18, 6.25], color: '#7e7958' }));
    for (const side of [-1, 1]) {
        for (let z = -63; z < 110; z += 2.3) {
            beds.push({ at: [side * 12, 0.12, z], size: [0.32, 0.2, 2.26], color: '#aaa18d' });
        }
        for (let z = -54; z < 104; z += 25) {
            beds.push(
                { at: [side * 11.8, 1.35, z], size: [0.14, 2.64, 0.13], color: '#454845' },
                { at: [side * 11.8, 2.78, z], size: [0.31, 0.4, 0.3], color: '#c0ad84' },
                { at: [side * 11.8, 3.02, z], size: [0.43, 0.13, 0.41], color: '#41483f' },
            );
        }
    }
    return (
        <>
            <Surface at={[0, 0.061, 25]} size={[23.6, 195]} kind="setts" tile={10} />
            <Surface at={[-17.8, 0.08, 25]} size={[11.5, 192]} kind="limestone" />
            <Surface at={[17.8, 0.08, 25]} size={[11.5, 192]} kind="limestone" />
            <Surface at={[0, 0.081, -50]} size={[84, 24.1]} kind="limestone" tile={9} />
            <Batch items={beds} shadow />
            <Grove positions={avenueTrees} seed={18} />
        </>
    );
}

function CabinetRoom({ variant }: { variant: 'conference' | 'telegraph' | 'abdication' }) {
    const center = variant === 'telegraph' ? 4.2 : variant === 'abdication' ? -3.4 : 0;
    const back = variant === 'telegraph' ? -58.9 : -63;
    const wall = variant === 'conference' ? '#576a62' : variant === 'telegraph' ? '#475d60' : '#6d6556';
    const paneling: Placement[] = [];
    for (let i = -8; i <= 8; i++) {
        const x = 1.62 * i;
        paneling.push(
            { at: [x, 0.91, 0.3], size: [1.62, 1.82, 0.26], color: '#725848' },
            { at: [x, 0.83, 0.45], size: [1.32, 1.27, 0.12], color: '#5d493e' },
            { at: [x + 0.79, 2.6, 0.25], size: [0.12, 5.2, 0.15], color: i % 2 ? '#8e816d' : '#9e8e74' },
        );
    }
    for (let i = -17; i <= 17; i++) {
        paneling.push({ at: [i * 0.8, 0.11, 8.8], size: [0.79, 0.09, 17.6], color: ['#927256', '#886a50', '#9a7c5b'][Math.abs(i) % 3] });
    }
    for (const x of [-10.8, -5.4, 0, 5.4, 10.8]) {
        paneling.push(
            { at: [x, 3.68, 0.34], size: [2.77, 3.37, 0.31], color: '#aa9270' },
            { at: [x, 3.68, 0.53], size: [2.41, 2.97, 0.09], color: '#687a78' },
            { at: [x, 3.77, 0.6], size: [0.1, 3.06, 0.1], color: '#b3a284' },
            { at: [x, 3.74, 0.6], size: [2.49, 0.1, 0.1], color: '#b3a284' },
            { at: [x, 2.17, 0.71], size: [2.84, 0.16, 0.34], color: '#a89072' },
        );
    }
    return (
        <group position={[center, 0, back]}>
            <Box at={[0, 4.65, 0]} size={[27.7, 9.3, 0.38]} color={wall} shadow />
            <Box at={[0, 1.75, 0.31]} size={[27.7, 0.15, 0.44]} color="#a0866b" />
            <Box at={[0, 5.58, 0.28]} size={[27.7, 0.19, 0.46]} color="#ae9d80" />
            <Box at={[-13.73, 4.65, 5.6]} size={[0.31, 9.3, 11.2]} color={wall} shadow />
            <Box at={[-13.58, 0.89, 5.6]} size={[0.28, 1.78, 11.2]} color="#735c4d" />
            <Batch items={paneling} shadow />
            <Box at={[0, 0.17, 6.7]} size={[8.9, 0.055, 6.4]} color={variant === 'conference' ? '#786751' : '#704e43'} />
            <Box at={[0, 0.205, 6.7]} size={[8.3, 0.055, 5.82]} color={variant === 'conference' ? '#665b4b' : '#845d50'} />
            <pointLight position={[-2.5, 4.38, 6.6]} color="#ffe3bb" intensity={46} distance={16} decay={2} />
        </group>
    );
}

function TelegraphDesk() {
    return (
        <group>
            <DispatchTable at={[4, 0, -53]} papers={2} width={5.5} rotation={0.16} />
            <Box at={[5.2, 1.76, -52.85]} size={[0.8, 0.22, 0.52]} color="#71523a" />
            <Box at={[5.12, 1.94, -52.82]} size={[0.46, 0.08, 0.1]} color="#b39a62" rotation={[0, 0.15, 0.19]} />
            <Box at={[5.3, 2, -52.8]} size={[0.16, 0.10, 0.18]} color="#302c24" />
            <Box at={[3.2, 1.69, -52.45]} size={[1.34, 0.052, 0.83]} color="#e4c994" rotation={[0, -0.16, 0]} />
            <pointLight position={[4.1, 3.1, -51.8]} color="#ffc98d" intensity={23} distance={8} decay={2} />
        </group>
    );
}

const CHAIRS: Place[] = Array.from({ length: 8 }, (_, i) => ({ at: [[-2.35, -.9, .9, 2.45][i % 4], .2, i < 4 ? -53.1 : -56.95], turn: i < 4 ? Math.PI : 0 }));

export function BerlinSet() {
    const beat = useExperience((s) => s.beatId);
    const ending = useExperience((s) => s.ending?.id);
    const occupation = beat === 'last-stand' || beat === 'ending' && ending === 'total-defeat';
    const conference = beat === 'conference' || beat === 'ending' && ending === 'long-peace-belgrade';
    const telegraph = beat === 'zimmermann-choice';
    const council = beat === 'july-crisis' || beat === 'crisis-choice' || beat === 'explore-berlin';
    const abdication = beat === 'armistice-choice';
    return (
        <group>
            <Palace occupation={occupation} />
            <Gate />
            <Avenue />
            <Houses list={AVENUE} metre={1.3} lit={.1} />
            {council && (
                <>
                    <DispatchTable at={[0.9, 0, -57]} papers={4} />
                    <Model build={buildBlackTourer} position={[-7, 0.1, -42]} rotation={[0, 0.12, 0]} scale={1.8} />
                    <PeriodFigure at={[-0.9, 0.1, -58.25]} wardrobe="kaiser" coat="#596049" scale={1.68} pose="reach" facing={0.24} />
                    <PeriodFigure at={[2.3, 0.1, -55.4]} wardrobe="diplomat" coat="#514841" scale={1.59} pose="lean" facing={-2.4} />
                    <PeriodFigure at={[-4.7, 0.1, -52.5]} coat="#795f4c" scale={1.25} facing={0.86} />
                    <PeriodFigure at={[-6.7, 0.1, -52]} coat="#4c595b" scale={1.28} facing={1.3} />
                </>
            )}
            {conference && (
                <>
                    <CabinetRoom variant="conference" />
                    <DispatchTable at={[0, 0, -55]} papers={10} width={7.1} />
                    <Chairs style="gilt" cloth="#7a3a3c" scale={1.7} places={CHAIRS} />
                    <PeriodFigure at={[-2.35, 0.25, -56.82]} wardrobe="kaiser" coat="#596049" scale={1.54} pose="seated" />
                    <PeriodFigure at={[0, 0.25, -56.82]} wardrobe="diplomat" coat="#55545b" scale={1.55} pose="reach" facing={0.22} />
                    <PeriodFigure at={[2.45, 0.25, -56.82]} wardrobe="diplomat" coat="#7a5648" scale={1.5} pose="seated" facing={-0.26} />
                    <PeriodFigure at={[1.28, 0.15, -53.13]} wardrobe="diplomat" coat="#4c6356" scale={1.42} pose="lean" facing={2.98} />
                    <PeriodFigure at={[-1.02, 0.25, -53.45]} wardrobe="diplomat" coat="#594f46" scale={1.51} pose="seated" facing={2.98} />
                    <Flag position={[-7, 0, -57]} kind="uk" height={4.5} size={0.45} />
                    <Flag position={[5.9, 0, -57]} kind="habsburg" height={4.5} size={0.45} />
                </>
            )}
            {telegraph && (
                <>
                    <CabinetRoom variant="telegraph" />
                    <TelegraphDesk />
                    <PeriodFigure at={[3.6, 0.1, -54.5]} wardrobe="kaiser" coat="#596049" scale={1.68} pose="lean" facing={0.2} />
                    <PeriodFigure at={[5.65, 0.1, -53.5]} coat="#65594b" scale={1.65} pose="reach" facing={-1.2} />
                    <hemisphereLight args={['#c6c7bf', '#52435a', 0.42]} />
                </>
            )}
            {abdication && (
                <>
                    <CabinetRoom variant="abdication" />
                    <DispatchTable at={[-3.4, 0, -58]} papers={6} />
                    <PeriodFigure at={[-4.7, 0.1, -59.3]} wardrobe="kaiser" coat="#4b5047" scale={1.58} pose="lean" facing={0.07} />
                    <PeriodFigure at={[-1.5, 0.1, -58.6]} wardrobe="soldier" coat="#69664f" scale={1.46} facing={-0.83} />
                    <Box at={[-5.2, 1.72, -57.45]} size={[0.65, 0.26, 0.52]} color="#343630" />
                    {[-11, 7].map((x) => <Flag key={x} position={[x, 0.08, -61]} kind="german-empire" height={4.4} size={0.46} />)}
                </>
            )}
            {occupation && (
                <>
                    <Flag position={[-6, 0, -56]} kind="france" height={7.4} size={0.76} />
                    <Flag position={[7, 0, -56]} kind="uk" height={7.2} size={0.76} />
                    {[-7, -4.4, -2.2, 2.2, 4.4, 7].map((x, i) => (
                        <PeriodFigure key={x} at={[x, 0.1, -51]} wardrobe="soldier" coat={i > 2 ? '#77684e' : '#53677d'} scale={1.38} facing={i > 2 ? -0.25 : 0.25} />
                    ))}
                    <Batch items={[-9, -5.4, 5.4, 9].map((x): Placement => ({ at: [x, 0.67, -48.7], size: [3.45, 1.1, 0.58], rotation: [0.16, x * 0.05, 0], color: '#7a6c52' }))} shadow />
                </>
            )}
        </group>
    );
}
