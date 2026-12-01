import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import * as THREE from 'three';
import { useExperience } from '../../store';
import { Flag } from '../civilwar';
import { mulberry32 } from '../parts';
import { brickTexture, groundNoise, pavingTexture } from '../textures';
import { PeriodFigure } from './figures';
import { Batch, Block, Grove, MountainChain, People, Ribbon, type Instance, type Point } from './scenery';

const roofTiles = '#37474b';
const greenPaint = '#416d5b';
const redPaint = '#943e32';

function TiledRoof({ w, d, h, y, color = roofTiles }: { w: number; d: number; h: number; y: number; color?: string }) {
    const texture = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 64;
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 64, 64);
        for (let x = 0; x < 64; x += 8) {
            ctx.fillStyle = '#101c2144';
            ctx.fillRect(x, 0, 3, 64);
            ctx.fillStyle = '#bcc8bc44';
            ctx.fillRect(x + 3, 0, 2, 64);
            for (let y = (x % 16) / 2; y < 64; y += 8) {
                ctx.fillStyle = '#16252c65';
                ctx.fillRect(x + 2, y, 6, 1);
            }
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(Math.max(1, Math.round(w / 4.5)), Math.max(1, Math.round(d / 3)));
        tex.anisotropy = 4;
        return tex;
    }, [color, d, w]);
    const geometry = useMemo(() => {
        const g = new THREE.PlaneGeometry(w, d, 24, 14);
        g.rotateX(-Math.PI / 2);
        const positions = g.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i);
            const z = positions.getZ(i);
            const edge = Math.abs(z) / (d / 2);
            const tip = Math.abs(x) / (w / 2);
            const hip = Math.max(0, (tip - 0.65) / 0.35);
            positions.setY(i, h * ((1 - edge) ** 1.5 * (1 - hip * 0.88) + tip ** 7 * edge * 0.3));
            positions.setX(i, x * (0.91 + edge * 0.09));
        }
        g.computeVertexNormals();
        return g;
    }, [d, h, w]);
    useEffect(() => () => { geometry.dispose(); texture?.dispose(); }, [geometry, texture]);
    return <group position={[0, y, 0]}>
        <mesh geometry={geometry} castShadow receiveShadow>
            <meshStandardMaterial map={texture} color={texture ? '#ffffff' : color} roughness={0.74} side={THREE.DoubleSide} />
        </mesh>
        <Block at={[0, h * 0.94, 0]} size={[w * 0.61, 0.38, 0.5]} color="#6b7470" />
        <Batch items={[-1, 1].flatMap(sign => Array.from({ length: 16 }, (_, i) => {
            const x = (i - 7.5) * w / 16;
            return { at: [x, -0.15 + h * (Math.abs(x) / (w / 2)) ** 7 * 0.3, sign * (d / 2 - 0.3)], size: [w / 24, 0.285, 0.85], color: ['#785241', '#b98b57', '#42775c'][i % 3] };
        }))} />
    </group>;
}

function Gate() {
    const arch = useMemo(() => {
        const shape = new THREE.Shape().moveTo(-17, 0).lineTo(17, 0).lineTo(17, 7).lineTo(-17, 7).closePath();
        for (const x of [-9, 0, 9]) {
            const radius = x === 0 ? 2.45 : 1.9;
            const opening = new THREE.Path().moveTo(x - radius, 0.025).lineTo(x - radius, 2.9);
            opening.absarc(x, 2.9, radius, Math.PI, 0, true);
            opening.lineTo(x + radius, 0.025).closePath();
            shape.holes.push(opening);
        }
        return new THREE.ExtrudeGeometry(shape, { depth: 9, bevelEnabled: false, curveSegments: 12 });
    }, []);
    useEffect(() => () => arch.dispose(), [arch]);
    return <group position={[0, 0, -28]}>
        <mesh geometry={arch} position={[0, 0, -4.5]} castShadow receiveShadow>
            <meshStandardMaterial color="#b8ae97" roughness={0.98} side={THREE.DoubleSide} />
        </mesh>
        <Block at={[0, 7.13, 0]} size={[35, 0.52, 10]} color="#a69e89" />
        <Batch items={Array.from({ length: 3 }, (_, row) => Array.from<unknown, Instance>({ length: 17 }, (_, i) => {
            const x = (i - 8) * 2 + row % 2 * 0.55;
            return { at: [x, 5.48 + row * 0.47, 4.55], size: [1.89, 0.41, 0.16], color: ['#b3aa94', '#aea58f', '#c3b99f', '#a49b87'][(i + row) % 4] };
        })).flat()} />
        <Batch items={[-9, 0, 9].flatMap(x => Array.from({ length: 13 }, (_, i) => {
            const a = Math.PI * i / 12;
            const radius = x === 0 ? 2.62 : 2.06;
            return { at: [x + Math.cos(a) * radius, 2.9 + Math.sin(a) * radius, 4.66], size: [0.73, 0.53, 0.31], tilt: a, color: i % 2 ? '#a5977e' : '#cfc0a3' };
        }))} />
        <Batch shadow items={[-1, 1].flatMap(side => [-11.6, -5.8, 0, 5.8, 11.6].map(x => ({ at: [x, 9.13, side * 3.62], size: [0.72, 3.75, 0.76], color: redPaint })))} />
        <Block at={[0, 11.08, 0]} size={[25, 0.68, 8.4]} color={greenPaint} />
        <Block at={[0, 10, 0]} size={[20.2, 2.34, 4.7]} color="#423938" />
        <TiledRoof w={31} d={13} h={2.64} y={11.42} />
        <Block at={[0, 14.68, 0]} size={[17.4, 2.2, 6.2]} color="#67392e" />
        <Batch items={Array.from({ length: 11 }, (_, i) => ({
            at: [(i - 5) * 1.48, 14.62, 3.17], size: [i % 2 ? 0.36 : 0.81, 1.55, 0.17], color: i % 2 ? '#c29662' : '#2f5550',
        }))} />
        <Block at={[0, 15.89, 0]} size={[19.4, 0.42, 6.7]} color={greenPaint} />
        <TiledRoof w={25} d={10} h={3.16} y={16.06} />
        <Flag position={[-8.2, 7.4, 4.9]} kind="korea" height={4.6} size={0.85} />
        <Flag position={[7.3, 7.4, 4.9]} kind="korea" height={4.6} size={0.85} />
    </group>;
}

function GovernmentBuilding() {
    const limestone = brickTexture('#d3c4a7', '#b5aa93', [6, 2], 73);
    return <group position={[0, 0, -91]}>
        <Block at={[0, 8.9, 0]} size={[107, 17.8, 24]} color="#ded1b8" texture={limestone} />
        <Block at={[0, 11, 8]} size={[29, 22, 20]} color="#cfc3ac" texture={limestone} />
        <Batch shadow items={[-1, 1].flatMap(side => Array.from({ length: 15 }, (_, i) => {
            const x = side * (16 + i * 2.45);
            return [3.25, 7.72, 12.51, 15.96].flatMap<Instance>((y, row) => [
                { at: [x, y + 0.06, 12.11], size: [1.62, row === 1 ? 2.9 : 2.2, 0.3], color: '#d2c4aa' },
                { at: [x, y + 0.12, 12.29], size: [1.04, row === 1 ? 2.4 : 1.69, 0.09], color: ['#464d50', '#535954', '#646253'][i % 3] },
                { at: [x, y - 1.2, 12.35], size: [1.8, 0.21, 0.6], color: '#a59a83' },
            ]);
        })).flat()} />
        <Batch items={[-54, 54].flatMap(x => [4, 10, 16].map(y => ({ at: [x, y, 8], size: [0.4, 2.8, 1.9], color: '#515650' })))} />
        <Block at={[0, 17.96, 0]} size={[110, 0.75, 25]} color="#b2a78e" />
        <Block at={[0, 22.04, 8]} size={[33, 1.19, 21]} color="#dbd1bb" />
        <Batch shadow items={[-10, -6, -2, 2, 6, 10].map(x => ({ at: [x, 8.5, 19], size: [1.7, 15, 1.6], color: '#c8bca1' }))} />
        <Block at={[0, 6, 18.05]} size={[8.8, 10, 0.55]} color="#54483c" />
        <Block at={[0, 16.05, 19.2]} size={[26, 1.3, 3.7]} color="#d2c5ac" />
        {[0, 1, 2].map(i => <Block key={i} at={[0, 0.28 + i * 0.31, 22 - i * 0.62]} size={[24 - i, 0.63, 3.1]} color="#a79f8b" />)}
        <mesh position={[0, 24.8, 5]} castShadow>
            <cylinderGeometry args={[8.3, 8.9, 6.7, 18]} />
            <meshStandardMaterial color="#b8aa8f" roughness={0.9} />
        </mesh>
        <Batch items={Array.from({ length: 18 }, (_, i) => {
            const angle = i * Math.PI / 9;
            return { at: [Math.sin(angle) * 8.63, 25.1, 5 + Math.cos(angle) * 8.63], size: [1.28, 2.5, 0.34], turn: angle, color: '#555c58' };
        })} />
        <mesh position={[0, 28.36, 5]} scale={[1, 1.05, 1]} castShadow>
            <sphereGeometry args={[8.4, 30, 12, 0, 2 * Math.PI, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#657e78" roughness={0.56} metalness={0.27} />
        </mesh>
        <Block at={[0, 38, 5]} size={[1.1, 4.3, 1.1]} color="#77746a" />
    </group>;
}

function HanokRow() {
    return <>{Array.from({ length: 14 }, (_, i) => {
        const side = i % 2 ? -1 : 1;
        const depth = Math.floor(i / 2);
        const w = 8.8 + (i % 3) * 2.1;
        return <group key={i} position={[side * (21 + depth % 2 * 3), 0, 4 + depth * 12]} rotation={[0, side * -1.57, 0]}>
            <Block at={[0, 0.37, 0]} size={[w + 1, 0.72, 7.5]} color="#a49a82" />
            <Block at={[0, 1.93, 0]} size={[w, 3.2, 6.5]} color={i % 3 ? '#c9bba0' : '#d5cab4'} />
            <Batch items={[-0.4, -0.2, 0, 0.2, 0.4].map((offset, l) => ({ at: [offset * w, 2.1, 3.35], size: [w * 0.15, 2.03, 0.23], color: l % 2 ? '#736348' : '#9a8461' }))} />
            <Block at={[0, 3.52, 0]} size={[w + 0.7, 0.35, 7]} color="#66503b" />
            <TiledRoof w={w + 2.2} d={8.7} h={2.1 + i % 2 * 0.55} y={3.65} color={i % 3 === 1 ? '#4d5754' : roofTiles} />
        </group>;
    })}</>;
}

export function LiberationStreet({ beat }: { beat: string }) {
    const crowd = beat === 'intro';
    const coalition = beat === 'one-korea';
    const stones = useMemo(() => {
        const rand = mulberry32(97);
        return Array.from({ length: 65 }, (_, i) => ({
            at: [(i % 2 ? -1 : 1) * (13.2 + rand()), 0.15, -23 + rand() * 114] as Point,
            size: [0.48, 0.29, 1.15] as Point, color: '#aba48f', turn: rand() * 0.08,
        }));
    }, []);
    return <>
        <Ribbon points={[[0, 0.07, -63], [0, 0.1, -16], [0, 0.08, 54], [0, 0.07, 122]]} width={26} color="#9d8b74" />
        <Ribbon points={[[0.3, 0.12, -61], [-0.2, 0.12, -10], [0.45, 0.12, 54], [0, 0.12, 124]]} width={5} color="#af9b83" />
        <Batch items={stones} />
        <Ribbon points={[[-17.4, 0.086, -20], [-17, 0.086, 23], [-17.4, 0.086, 92]]} width={3.9} color="#8f856f" />
        <Ribbon points={[[17.3, 0.086, -20], [17.9, 0.086, 20], [17.4, 0.086, 92]]} width={3.9} color="#8f856f" />
        <MountainChain centers={[[-122, -212, 116, 101, 56], [-39, -234, 116, 103, 52], [42, -241, 135, 124, 79], [138, -222, 133, 89, 53], [-236, -173, 101, 83, 39]]} />
        <Grove count={110} seed={13} strips={[[-64, -55, 53, 80], [72, -44, 55, 93], [2, -128, 137, 17]]} />
        <HanokRow />
        <GovernmentBuilding />
        <Gate />
        <Flag position={[12.5, 0, 4]} kind="korea" height={9.3} size={1.45} />
        <Flag position={[-23.5, 0, -3]} kind="us-1917" height={8.2} />
        <Flag position={[-12, 0, -11]} kind="korea" height={8.1} size={1.2} />
        <People at={[-10, 0.1, 15]} count={crowd ? 18 : 5} seed={5} military={!crowd} speed={crowd ? 0.72 : 0.31} spread={5} />
        <People at={[11, 0.1, 4]} count={crowd ? 19 : 6} seed={9} heading={3.09} speed={0.62} spread={4.6} />
        <FieldCar at={[-11, 0.03, 17]} turn={0.24} />
        {coalition ? <>
            <PeriodFigure id="rhee" at={[-2.4, 0.12, -5]} facing={0.51} gesture="read" />
            <PeriodFigure id="kim" at={[2.4, 0.12, -5.1]} facing={-0.59} />
            <Block at={[0, 1.84, -3.65]} size={[2.85, 0.19, 1.15]} color="#4d3c2c" />
            <Block at={[0, 0.92, -3.65]} size={[1.89, 1.81, 0.66]} color="#64503b" />
            <Block at={[0.22, 1.96, -3.61]} size={[0.52, 0.055, 0.73]} color="#d8c5a2" turn={0.19} />
        </> : <PeriodFigure id="rhee" at={[0, 0.1, -6]} facing={0.28} gesture={beat === 'trusteeship-choice' ? 'read' : 'wait'} />}
        {beat === 'explore-seoul' && <group position={[-13.3, 1.48, 14.7]} rotation={[0, -0.14, 0]}><MapBoard mode="partition" w={3.8} h={3.3} /></group>}
    </>;
}

export function FieldCar({ at, turn = 0, truck = false }: { at: Point; turn?: number; truck?: boolean }) {
    const length = truck ? 5.5 : 3.6;
    return <group position={at} rotation={[0, turn, 0]}>
        <Block at={[0, 0.76, 0]} size={[1.62, 0.37, length]} color="#56594a" />
        <Block at={[0, 1.04, length * 0.32]} size={[1.57, 0.62, length * 0.38]} color={truck ? '#686f57' : '#4c614a'} />
        <Block at={[0, 1.12, length * 0.505]} size={[1.23, 0.43, 0.09]} color="#383f37" />
        <Batch items={Array.from({ length: 8 }, (_, i) => ({ at: [(i - 3.5) * 0.14, 1.13, length * 0.52], size: [0.048, 0.32, 0.055], color: '#858a6c' }))} />
        <Block at={[0, 1.77, length * 0.11]} size={[1.61, 0.68, 0.12]} color="#66716d" />
        <Block at={[0, 1.78, length * 0.127]} size={[1.36, 0.51, 0.12]} color="#96a4a0" />
        <Block at={[0, 1.77, length * 0.149]} size={[0.083, 0.67, 0.08]} color="#676c58" />
        <Block at={[0, truck ? 1.65 : 1.17, -length * 0.24]} size={[1.61, truck ? 1.33 : 0.43, length * 0.51]} color={truck ? '#898670' : '#575747'} />
        {!truck && <Block at={[0, 1.52, -length * 0.26]} size={[1.45, 0.5, 0.18]} color="#757354" />}
        {[-1, 1].flatMap(side => [-1, 1].map(end => <group key={side * 2 + end} position={[side * 0.82, 0.51, end * length * 0.32]} rotation={[0, 0, Math.PI / 2]}>
            <mesh castShadow><cylinderGeometry args={[0.49, 0.49, 0.3, 14]} /><meshStandardMaterial color="#303331" roughness={1} /></mesh>
            <mesh position={[0, -side * 0.165, 0]}><cylinderGeometry args={[0.235, 0.235, 0.045, 10]} /><meshStandardMaterial color="#676d5d" roughness={0.72} /></mesh>
        </group>))}
        <Batch items={[-1, 1].map(side => ({ at: [side * 0.66, 1.22, length * 0.528], size: [0.26, 0.24, 0.13], color: '#d5cba2' }))} />
    </group>;
}

type MapMode = 'partition' | 'un' | 'incheon' | 'yalu' | 'halt' | 'atomic' | 'fire';
const mainland: [number, number][] = [[61, 18], [48, 21], [44, 31], [38, 41], [42, 48], [35, 55], [35, 63], [40, 68], [37, 77], [43, 82], [41, 92], [49, 102], [58, 103], [64, 96], [71, 94], [71, 83], [64, 68], [60, 60], [61, 52], [60, 42], [67, 34], [71, 26]];

export function MapBoard({ mode, w = 9, h = 7, response = false }: { mode: MapMode; w?: number; h?: number; response?: boolean }) {
    const { t } = useTranslation('experience-korea-destiny');
    const texture = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 460;
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;
        const point = ([x, y]: [number, number]) => [x * 5.12, y * 3.97] as const;
        const path = (coords: [number, number][], closed = false) => {
            ctx.beginPath();
            coords.forEach((p, i) => i ? ctx.lineTo(...point(p)) : ctx.moveTo(...point(p)));
            if (closed) ctx.closePath();
        };
        const line = (coords: [number, number][], color: string, dashed = false) => {
            path(coords);
            ctx.strokeStyle = color;
            ctx.lineWidth = 3.5;
            ctx.setLineDash(dashed ? [7, 5] : []);
            ctx.stroke();
            ctx.setLineDash([]);
        };
        const city = (p: [number, number], name: string, align: CanvasTextAlign = 'left') => {
            const [x, y] = point(p);
            ctx.fillStyle = '#312e28';
            ctx.beginPath();
            ctx.arc(x, y, 4.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.textAlign = align;
            ctx.font = 'bold 21px system-ui';
            ctx.strokeStyle = '#e6d8b3';
            ctx.lineJoin = 'round';
            ctx.lineWidth = 5;
            const tx = x + (align === 'right' ? -9 : 9);
            ctx.strokeText(name, tx, y + 6);
            ctx.fillText(name, tx, y + 6);
        };
        ctx.fillStyle = '#b1b9ac';
        ctx.fillRect(0, 0, 512, 460);
        ctx.strokeStyle = '#87968c80';
        ctx.lineWidth = 1;
        for (let i = 0; i < 512; i += 30) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 460); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
        }
        path([[0, 0], [84, 0], [71, 26], [61, 18], [44, 31], [38, 41], [26, 49], [22, 57], [0, 58]], true);
        ctx.fillStyle = '#d7c6a0';
        ctx.fill();
        path(mainland, true);
        ctx.fillStyle = '#e0d2ad';
        ctx.fill();
        ctx.strokeStyle = '#746d56';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        path([[36, 106], [42, 105], [45, 108], [41, 111], [36, 110]], true);
        ctx.fill();
        ctx.stroke();
        if (mode === 'partition' || mode === 'fire' || mode === 'halt') {
            const boundary = mode === 'halt' ? 56 : 65;
            ctx.save();
            path(mainland, true);
            ctx.clip();
            ctx.fillStyle = '#97604e55';
            ctx.fillRect(0, 0, 512, point([0, boundary])[1]);
            ctx.fillStyle = '#63838255';
            ctx.fillRect(0, point([0, boundary])[1], 512, 460);
            ctx.restore();
        }
        if (mode === 'partition' || mode === 'fire') {
            line([[31, 65], [65, 65]], '#923a34', true);
            city([36, 65], t('map.parallel'), 'right');
        }
        city([45, 71], t('map.seoul'), 'right');
        city([66, 92], t('map.pusan'));
        if (mode === 'incheon' || mode === 'un') {
            line([[65, 93], [50, 95], [23, 80], [31, 72], [42, 72]], '#2e6174', true);
            line([[65, 93], [57, 87], [59, 78], [48, 73]], '#9a6137', true);
            city([45, 77], t('map.incheon'), 'right');
        }
        if (mode === 'yalu' || mode === 'halt') {
            line([[38, 41], [44, 32], [50, 25], [61, 18]], '#315e6a');
            line([[40, 57], [47, 54], [59, 55]], '#96473e', mode !== 'halt');
            if (mode !== 'halt') line([[49, 69], [55, 51], [56, 38], [54, 29]], '#315e6a', true);
            city([46, 37], t('map.yalu'), 'right');
            city([40, 57], t('map.pyongyang'), 'right');
            city([61, 55], t('map.wonsan'));
        }
        if (mode === 'atomic') {
            path([[84, 97], [90, 94], [92, 89], [95, 90], [98, 86], [98, 80], [100, 75], [102, 90], [98, 97], [92, 101], [86, 104], [82, 109], [80, 105]], true);
            ctx.fillStyle = '#d7c7a2';
            ctx.fill();
            ctx.strokeStyle = '#746d56';
            ctx.stroke();
            city([31, 19], t('map.manchuria'));
            city([87, 101], t('map.japan'), 'right');
            const sites: [number, number][] = [[34, 24]];
            if (response) {
                line([[34, 24], [46, 45], [64, 89], [87, 101]], '#933c37', true);
                sites.push([64, 89], [87, 101]);
            }
            for (const p of sites) {
                const [x, y] = point(p);
                for (const radius of [9, 15, 24]) {
                    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
                    ctx.lineWidth = 2.5; ctx.strokeStyle = '#a74437'; ctx.stroke();
                }
            }
        }
        const map = new THREE.CanvasTexture(canvas);
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = 4;
        return map;
    }, [mode, response, t]);
    useEffect(() => () => texture?.dispose(), [texture]);
    return <>
        <Block at={[0, 0, -0.15]} size={[w + 0.44, h + 0.4, 0.29]} color="#6e5542" />
        <mesh position={[0, 0, 0.013]}>
            <planeGeometry args={[w, h]} />
            <meshBasicMaterial map={texture} color={texture ? '#f4ead8' : '#b1b9ac'} />
        </mesh>
    </>;
}

function CongressRostrum() {
    const wood = groundNoise('#8d6a50', [6, 3], 98);
    return <>
        <Block at={[0, 0.06, -1]} size={[39, 0.42, 39]} color="#514640" texture={wood} />
        <Block at={[0, 8.5, -8.2]} size={[39, 17, 1]} color="#6a6660" />
        <Block at={[0, 9.25, -7.64]} size={[39, 0.46, 0.44]} color="#b0a184" />
        <Block at={[0, 5.8, -7.54]} size={[16, 7.85, 0.22]} color="#5b4c46" />
        <Batch items={Array.from({ length: 23 }, (_, i) => ({
            at: [(i - 11) * 0.66, 5.8, -7.37 + (i % 2) * 0.042], size: [0.45, 7.87, 0.19], color: i % 2 ? '#67544c' : '#786457',
        }))} />
        {[-14, -9, 9, 14].map(x => <group key={x} position={[x, 0, -6.72]}>
            <mesh position={[0, 4.65, 0]} castShadow>
                <cylinderGeometry args={[0.53, 0.57, 9.2, 11]} />
                <meshStandardMaterial color="#ac9b80" roughness={0.82} />
            </mesh>
            <Block at={[0, 0.53, 0]} size={[1.45, 0.51, 1.42]} color="#a2927b" />
            <Block at={[0, 8.97, 0]} size={[1.46, 0.41, 1.48]} color="#ac9b83" />
        </group>)}
        <Block at={[0, 0.53, -1.6]} size={[18, 0.68, 10.7]} color="#594439" texture={wood} />
        <Block at={[0, 1.7, -0.61]} size={[3.85, 1.99, 2.46]} color="#775741" texture={wood} />
        <Block at={[0, 2.85, -0.61]} size={[4.35, 0.3, 2.68]} color="#9b7754" />
        <Block at={[0.28, 3.02, -0.82]} size={[1.96, 0.045, 0.89]} color="#e3d4af" turn={0.16} />
        <mesh position={[-1.24, 3.27, 0.03]} rotation={[-0.4, 0, -0.11]} castShadow>
            <cylinderGeometry args={[0.054, 0.075, 0.67, 9]} />
            <meshStandardMaterial color="#434644" roughness={0.61} metalness={0.38} />
        </mesh>
        <Flag position={[-6.9, 0.4, -5.38]} kind="us-1917" height={7.4} size={1.01} />
        <Flag position={[5.9, 0.4, -5.48]} kind="us-1917" height={7.4} size={1.01} />
        <PeriodFigure id="macarthur" at={[-0.75, 0.88, -2.25]} facing={0.12} gesture="signal" />
        <hemisphereLight args={['#ece0c8', '#4c3e3a', 0.45]} />
    </>;
}

export function Briefing({ beat }: { beat: string }) {
    const atomic = beat === 'atomic';
    const hearing = beat === 'macarthur-fired';
    const later = useExperience(s => s.narrationIndex > 0 || s.phase === 'ending');
    if (hearing && later) return <CongressRostrum />;
    const division = beat === 'division';
    const mode: MapMode = atomic ? 'atomic' : hearing || beat === 'nuke-choice' ? 'fire' : division ? 'partition' : 'un';
    return <>
        <Block at={[0, -0.08, 2]} size={[37, 0.34, 31]} color="#d0b99b" texture={pavingTexture([8, 7])} />
        <Block at={[0, 9, -8.4]} size={[37, 18, 1.25]} color={division ? '#748179' : atomic ? '#535750' : '#75604c'} />
        <Block at={[0, 1.67, -7.65]} size={[37, 3.34, 0.41]} color="#483c31" />
        <Batch items={[-15, -11, -7, -3, 1, 5, 9, 13].flatMap(x => [0, 1].map(row => ({
            at: [x, row ? 6.7 : 1.69, -7.64], size: [3.5, row ? 5.9 : 2.65, 0.13], color: row ? '#84705a' : '#5a493a',
        })))} />
        <Block at={[0, 10.22, -7.61]} size={[37, 0.45, 0.6]} color="#aa967a" />
        <Block at={[-18.45, 8.65, 0.3]} size={[0.65, 17.5, 16.2]} color="#76614e" />
        <Block at={[18.45, 8.65, 0.3]} size={[0.65, 17.5, 16.2]} color="#685748" />
        <Block at={[0, 12.9, 0.2]} size={[37, 0.65, 17.5]} color="#82715e" />
        {!atomic && <group position={[-8, 5.8, -7.33]}>
            <Block at={[0, 0, -0.2]} size={[6, 6.2, 0.3]} color="#554536" />
            <Block at={[0, 0, 0]} size={[5.45, 5.61, 0.12]} color="#afbfba" />
            <Batch items={[-1, 0, 1].flatMap(i => [
                { at: [i * 1.49, 0, 0.16], size: [0.13, 5.72, 0.13], color: '#756551' },
                { at: [0, i * 1.56, 0.16], size: [5.52, 0.13, 0.13], color: '#756551' },
            ])} />
            <Block at={[0, -2.95, 0.23]} size={[6.6, 0.25, 0.52]} color="#bcaa91" />
            {!division && <Batch shadow items={[-1, 1].flatMap(side => Array.from({ length: 6 }, (_, i) => ({
                at: [side * (2.35 + i * 0.2), 0.18, 0.26 + (i % 2) * 0.09], size: [0.24, 6.75 - i * 0.12, 0.29],
                color: ['#796846', '#aa915d', '#938057'][i % 3],
            })))} />}
        </group>}
        <group position={[atomic ? 0 : 4.8, atomic ? 5.65 : 5.6, -7.06]}><MapBoard mode={mode} response={atomic && later} w={atomic ? 11.65 : 8.9} h={atomic ? 9.2 : 7.7} /></group>
        <Block at={[0, 0.13, 0]} size={[23, 0.09, 14]} color={division ? '#666f62' : '#73544b'} texture={groundNoise('#977568', [5, 4])} />
        {!atomic && <>
            <Block at={[0, 1.96, 1.26]} size={[9.7, 0.28, 3.5]} color="#604435" texture={groundNoise('#977055', [4, 2])} />
            <Block at={[0, 1, 1.97]} size={[9, 1.72, 1.52]} color="#5e4536" />
            <Block at={[0, 1.07, 2.75]} size={[7.6, 1.35, 0.07]} color="#775b44" />
            <Block at={[1.28, 2.135, 1.33]} size={[1.48, 0.06, 1.08]} turn={0.16} color="#dfcdaa" />
            <Block at={[-1.17, 2.15, 1.56]} size={[1.2, 0.055, 0.96]} turn={-0.17} color="#a6a899" />
            <Block at={[-3.3, 2.23, 1.25]} size={[0.82, 0.17, 0.6]} color="#413d36" />
            <Block at={[-3.3, 2.39, 1.19]} size={[0.78, 0.14, 0.24]} color="#262825" turn={0.15} />
            <Flag position={[-5, 0.18, -5.2]} kind={division ? 'un' : 'us-1917'} height={6.6} size={0.9} />
            <PeriodFigure id={division ? 'kim' : 'truman'} at={[-0.95, 0.19, -1.44]} facing={0.14} gesture={division ? 'signal' : 'read'} />
        </>}
        <hemisphereLight args={['#edcdb0', '#57433e', 0.58]} />
    </>;
}

export function SigningGround({ interior = false }: { interior?: boolean }) {
    if (interior) return <>
        <Block at={[0, 7.45, -23.3]} size={[25, 14.9, 0.65]} color="#77776c" />
        {[-1, 1].map(side => <Block key={side} at={[side * 12.45, 7.45, -12.24]} size={[0.42, 14.9, 22.4]} color="#6e6c60" />)}
        <Block at={[0, 1.66, -22.9]} size={[25, 3.32, 0.18]} color="#6a695c" />
        <Block at={[0, 0.12, -12]} size={[25, 0.26, 26]} color="#817160" texture={pavingTexture([5, 5])} />
        <Batch items={[-8, -5, -2, 1, 4, 7].flatMap(x => [
            { at: [x, 5, -22.92], size: [2.32, 2.2, 0.09], color: '#b4b6a3' },
            { at: [x, 5, -22.85], size: [0.082, 2.2, 0.085], color: '#828374' },
            { at: [x, 3.88, -22.84], size: [2.43, 0.14, 0.32], color: '#a4a290' },
            { at: [x, 5.01, -22.85], size: [2.32, 0.08, 0.09], color: '#858676' },
        ])} />
        <Block at={[0, 1.85, -15]} size={[9.6, 0.23, 3.9]} color="#566254" />
        <Block at={[0, 0.93, -15]} size={[7.8, 1.72, 2.85]} color="#4d594d" />
        <Batch items={[-2.25, 2.25].flatMap(x => [
            { at: [x, 2.0, -14.6], size: [1.7, 0.1, 1.4], color: '#383b35' },
            { at: [x, 2.07, -14.6], size: [1.49, 0.045, 1.15], color: '#d4c9ad' },
            { at: [x + 0.7, 2.112, -14.52], size: [0.06, 0.055, 0.66], turn: 0.21, color: '#514539' },
            { at: [x, 1.65, -17.8], size: [1.05, 2.5, 0.28], color: '#4b4237' },
        ])} />
        <Flag position={[-9, 0.28, -21]} kind="un" height={5.8} size={0.78} />
        <Flag position={[6, 0.28, -21]} kind="un" height={5.8} size={0.78} />
    </>;
    return <>
        <group position={[0, 0, -22]}>
            <Block at={[0, 3.7, 0]} size={[30, 7.4, 16]} color="#b7ad91" texture={groundNoise('#c7bda3', [4, 2])} />
            <TiledRoof w={33} d={19.2} h={2.85} y={7.25} color="#626b63" />
            <Block at={[0, 0.38, 8.37]} size={[18, 0.74, 2.1]} color="#a09883" />
            <Block at={[0, 3, 8.08]} size={[4.6, 5.1, 0.27]} color="#4b5046" />
            <Batch items={[-11, -8, -5, 5, 8, 11].flatMap(x => [
                { at: [x, 4.07, 8.09], size: [2.03, 2.36, 0.17], color: '#625a49' },
                { at: [x, 4.08, 8.2], size: [1.72, 2.02, 0.06], color: '#8c9990' },
                { at: [x, 4.09, 8.28], size: [0.08, 2.06, 0.04], color: '#5a5142' },
            ])} />
        </group>
        {[-1, 1].map(side => <group position={[side * 20, 0, -12]} key={side}>
            <Block at={[0, 2.08, 0]} size={[9.5, 4.25, 6.5]} color="#527581" texture={groundNoise('#537983', [3, 2])} />
            <TiledRoof w={10.7} d={7.64} h={1.32} y={4.25} color="#41555e" />
            <Block at={[0, 1.5, 3.3]} size={[1.24, 3, 0.14]} color="#3a4d50" />
            <Batch items={[-3.1, 3.1].map(x => ({ at: [x, 2.45, 3.32], size: [1.45, 1.42, 0.13], color: '#a6b0a2' }))} />
        </group>)}
        <Ribbon points={[[-75, 0.12, -4.5], [0, 0.12, -4.5], [75, 0.12, -4.5]]} width={2.1} color="#c6b795" />
        <Grove count={75} seed={51} strips={[[0, -47, 115, 14], [-52, -6, 14, 64], [53, -6, 14, 64]]} />
        <MountainChain centers={[[-109, -120, 98, 55, 36], [30, -134, 120, 83, 43], [126, -131, 98, 59, 29]]} />
    </>;
}
