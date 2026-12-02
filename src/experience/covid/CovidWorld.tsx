import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Check, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import * as THREE from 'three';
import { useCurrentBeat, useExperience } from '../store';
import type { Vec3 } from '../types';
import { BAYS, BAY_Z, buildArchitecture, crateModel, cratePosition, createProps, pressChairModel, VAN_CARGO, VAN_RAMP, type CovidEnvironment, type PropBatch } from './architecture';
import { useReducedCovidMotion } from './motion';
import { Actor, BaySign, Board, Cargo, PropMeshes } from './CovidProps';
import { CRATES, DESTINATIONS, DESTINATION_STYLE, openCovidReport, REQUESTED, shipmentRow, totalCrates, useCovidShift } from './model';

const fadeVertex = `
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;
const poolFragment = `
    varying vec2 vUv;
    uniform vec3 color;
    uniform float strength;
    void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float radius = dot(p, p);
        gl_FragColor = vec4(color, (1.0 - smoothstep(0.04, 1.0, radius)) * strength);
        #include <colorspace_fragment>
    }
`;

function Pool({ position, size, color, opacity }: { position: Vec3; size: [number, number]; color: string; opacity: number }) {
    const uniforms = useMemo(() => ({ color: { value: new THREE.Color(color) }, strength: { value: opacity } }), [color, opacity]);
    return <mesh position={position} rotation-x={-Math.PI / 2}>
        <planeGeometry args={size} />
        <shaderMaterial vertexShader={fadeVertex} fragmentShader={poolFragment} uniforms={uniforms} transparent depthWrite={false} />
    </mesh>;
}

function NightWeather({ reduced }: { reduced: boolean }) {
    const geometry = useMemo(() => {
        const result = new THREE.BufferGeometry();
        const positions: number[] = [];
        for (let i = 0; i < 520; i++) {
            const seed = (n: number) => ((Math.sin(n * 156.27) * 21848.71) % 1 + 1) % 1;
            const window = i >= 440;
            const column = i % 5;
            const x = window ? -9.5 + column * 4.6 + (seed(i) - .5) * 3.1 : (seed(i * 3 + 11) - .5) * 64;
            const z = window ? -8.022 : i % 2 ? -9 - seed(i * 5 + 19) * 12 : 9.6 + seed(i * 3 + 23) * 11.5;
            const offset = seed(i * 13 + 12);
            for (const tip of [0, 1]) positions.push(x + tip * .032, offset + tip * (window ? .035 : .027), z);
        }
        result.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        return result;
    }, []);
    useEffect(() => () => geometry.dispose(), [geometry]);
    const uniforms = useMemo(() => ({ time: { value: 0 } }), []);
    useFrame(({ clock }) => { uniforms.time.value = reduced ? 0 : clock.elapsedTime; });
    return <>
        <mesh position={[0, 0, -15]}>
            <sphereGeometry args={[87, 24, 16]} />
            <shaderMaterial side={THREE.BackSide} depthWrite={false}
                vertexShader={`
                    varying vec3 direction;
                    void main() { direction = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
                `}
                fragmentShader={`
                    varying vec3 direction;
                    void main() {
                        vec3 d = normalize(direction);
                        float rise = smoothstep(-0.12, 0.46, d.y);
                        vec3 horizon = mix(vec3(0.13, 0.195, 0.24), vec3(0.28, 0.26, 0.24), pow(max(dot(d, normalize(vec3(-0.65, 0.03, -0.9))), 0.0), 6.0));
                        gl_FragColor = vec4(mix(horizon, vec3(0.045, 0.08, 0.15), rise), 1.0);
                    }
                `} />
        </mesh>
        <lineSegments geometry={geometry} frustumCulled renderOrder={2}>
            <shaderMaterial uniforms={uniforms} transparent depthWrite={false}
                vertexShader={`
                    uniform float time;
                    varying float wet;
                    void main() {
                        bool pane = abs(position.z + 8.022) < 0.01;
                        float fall = fract(position.y - time * (pane ? .49 : .87));
                        wet = pane ? .28 : mix(.05, .18, fall);
                        vec3 p = vec3(position.x + (pane ? .08 : .43) * fall, (pane ? 2.96 : .25) + fall * (pane ? 1.78 : 10.5), position.z);
                        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
                    }
                `}
                fragmentShader={`
                    varying float wet;
                    void main() { gl_FragColor = vec4(.71, .84, .91, wet); }
                `} />
        </lineSegments>
        <Pool position={[-10, -.105, 10.3]} size={[9, 2.6]} color="#91bcd8" opacity={.26} />
        <Pool position={[6, -.105, 11.3]} size={[10, 3.3]} color="#d4a474" opacity={.22} />
    </>;
}

function HospitalScene({ reduced }: { reduced: boolean }) {
    const { t } = useTranslation('experience-covid-pandemic');
    const beat = useExperience(s => s.beatId);
    const preview = useCovidShift(s => s.preview);
    const flags = useExperience(s => s.flags);
    const reroute = useRef<THREE.Group>(null);
    const roster = preview?.beat === 'roster' ? preview.option : flags.includes('continuity') ? 'continuity' : flags.includes('surge') ? 'surge' : null;
    const route = roster === 'surge';
    useFrame((_, delta) => {
        if (!reroute.current) return;
        const amount = reduced ? 1 : 1 - Math.exp(-delta * 2.1);
        reroute.current.position.x = THREE.MathUtils.lerp(reroute.current.position.x, route ? 2.72 : 7.36, amount);
        reroute.current.position.z = THREE.MathUtils.lerp(reroute.current.position.z, route ? -.25 : .37, amount);
        reroute.current.rotation.y = THREE.MathUtils.lerp(reroute.current.rotation.y, route ? -1.4 : -2.5, amount);
    });
    const color = !roster ? '#e8b97e' : route ? '#ec9e7f' : '#9fdbbf';
    return <>
        <Pool position={[-5.5, .127, -4.45]} size={[13, 9]} color="#a4ddd9" opacity={.23} />
        <Pool position={[-3.55, .115, 4.42]} size={[6.5, 4.1]} color="#ffcb7f" opacity={.23} />
        <pointLight position={[-6, 4.7, -3.9]} color="#a6e5e7" intensity={34} distance={12} />
        <pointLight position={[-4.8, 3.18, 4.42]} color="#ffc27d" intensity={19} distance={8} />
        <Actor role="nurse" position={[-6.98, .11, -2.65]} facing={2.65} pose="check" reduced={reduced} />
        <Actor role="planner" position={[5.18, .25, -3.81]} facing={.18} pose={roster ? 'talk' : 'check'} reduced={reduced} />
        <Actor role="radio" position={[-2.19, .094, 3.35]} facing={-.28} pose="talk" reduced={reduced} />
        <Actor role="relief" position={[7.36, .085, .37]} facing={-2.5}
            pose={route ? 'walk' : beat === 'roster' ? 'talk' : 'listen'} reduced={reduced} outer={reroute} />
        <Board title={t('ui.board.roster')} rows={[
            { label: t(!roster ? 'ui.board.pending' : route ? 'ui.board.deferred' : 'ui.board.covered'), color },
            { label: t('ui.board.ward'), value: '08:00' },
            { label: t('ui.board.clinic'), value: route || !roster ? '—' : '08:00' },
        ]} position={[6.0, 3.66, -7.745]} size={[4.67, 2.43]} accent={color} />
    </>;
}

function StagedCrate({ parts, at, active, reduced }: { parts: PropBatch; at: Vec3; active: boolean; reduced: boolean }) {
    const object = useRef<THREE.Group>(null);
    const presence = useRef(0);
    useFrame((_, delta) => {
        const group = object.current;
        if (!group) return;
        presence.current = reduced ? Number(active) : THREE.MathUtils.damp(presence.current, Number(active), 11, delta);
        const mix = presence.current;
        group.visible = mix > .02;
        group.position.set(at[0], at[1] + (1 - mix) * .3, at[2] + (1 - mix) * 1.45);
        group.rotation.y = (1 - mix) * .24;
        group.scale.setScalar(.67 + .33 * mix);
    });
    return <group ref={object} position={at} visible={false}><Cargo parts={parts} /></group>;
}

function useCrateModels() {
    const models = useMemo(() => ({
        hospital: crateModel('hospital'),
        clinic: crateModel('clinic'),
        outreach: crateModel('outreach'),
    }), []);
    useEffect(() => () => Object.values(models).flat().forEach(part => { part.geometry.dispose(); part.material.dispose(); }), [models]);
    return models;
}

const chunkSeconds = 1.62;
function LoadingCrew({ reduced, load, onLoaded, models }: {
    reduced: boolean; load: { at: Vec3; destination: typeof DESTINATIONS[number] }[];
    models: ReturnType<typeof useCrateModels>; onLoaded: () => void;
}) {
    const [done, setDone] = useState(false);
    const elapsed = useRef(0);
    const worker = useRef<THREE.Group>(null);
    const carried = useRef<THREE.Group[]>([]);
    const cart = useRef<THREE.Group>(null);
    const cartParts = useMemo(() => {
        const p = createProps();
        p.box('steel', [0, .235, 0], [1.12, .14, .99]);
        p.beam('chrome', [-.47, .29, -.42], [-.47, 1.04, -.49], .065);
        p.beam('chrome', [.47, .29, -.42], [.47, 1.04, -.49], .065);
        p.beam('chrome', [-.47, 1.04, -.49], [.47, 1.04, -.49], .073);
        for (const x of [-.41, .41]) for (const z of [-.32, .32]) p.cylinder('black', [x, .131, z], .112, .11, [0, 0, Math.PI / 2]);
        return p.finish();
    }, []);
    useFrame((_, delta) => {
        elapsed.current = reduced ? load.length * chunkSeconds : elapsed.current + Math.min(delta, .25);
        const progress = elapsed.current / chunkSeconds;
        const active = Math.floor(progress);
        const shown = active < load.length;
        if (!shown && !done) {
            setDone(true);
            onLoaded();
        }
        if (cart.current) cart.current.visible = shown;
        for (const [i, group] of carried.current.entries()) {
            if (!group) continue;
            group.visible = i >= active;
            if (i !== active) continue;
            const at = load[i].at;
            const part = progress - i;
            const from: Vec3 = [at[0], at[1], at[2]];
            const lift: Vec3 = [at[0], .65, at[2] + 1.67];
            const apron: Vec3 = [VAN_RAMP[0] - 1.19, .65, VAN_RAMP[2]];
            const drop: Vec3 = [VAN_CARGO[0] - .97, VAN_CARGO[1] + .4, VAN_CARGO[2]];
            const [a, b, t] = part < .17 ? [from, lift, part / .17]
                : part < .72 ? [lift, apron, (part - .17) / .55] : [apron, drop, (part - .72) / .28];
            const ease = THREE.MathUtils.smoothstep(t, 0, 1);
            const x = THREE.MathUtils.lerp(a[0], b[0], ease);
            const y = THREE.MathUtils.lerp(a[1], b[1], ease);
            const z = THREE.MathUtils.lerp(a[2], b[2], ease);
            const heading = Math.atan2(b[0] - a[0], b[2] - a[2]);
            group.position.set(x, y, z);
            group.rotation.y = heading * ease;
            if (cart.current) { cart.current.position.set(x, Math.max(.08, y - .56), z); cart.current.rotation.y = heading; }
            if (worker.current) {
                worker.current.position.set(x - Math.sin(heading) * .77, Math.max(.08, y - .91), z - Math.cos(heading) * .77);
                worker.current.rotation.y = heading;
            }
        }
        if (!shown && worker.current) {
            worker.current.position.set(3.2, .09, 5.22);
            worker.current.rotation.y = .4;
        }
    });
    return <>
        <group ref={cart} visible={false}><PropMeshes parts={cartParts} /></group>
        {load.map(({ at, destination }, i) => <group key={i} position={at} ref={group => { if (group) carried.current[i] = group; }}><Cargo parts={models[destination]} /></group>)}
        <Actor outer={worker} role="loader" position={[-1, .08, 1.67]} facing={.5} pose={done ? 'listen' : 'carry'} reduced={reduced} pace={1.3} />
    </>;
}

function DepotScene({ reduced }: { reduced: boolean }) {
    const { t } = useTranslation('experience-covid-pandemic');
    const [loaded, setLoaded] = useState(false);
    const beat = useCurrentBeat();
    const allocation = useCovidShift(s => s.allocation);
    const isLoading = beat?.id === 'loading';
    const shutter = useRef<THREE.Group>(null);
    const shutterParts = useMemo(() => {
        const p = createProps();
        for (let i = 0; i < 15; i++) p.box(i % 3 === 0 ? 'zinc' : 'steel', [0, -.14 - i * .12, 0], [.13, .113, 2.42]);
        p.box('chrome', [-.018, -1.93, 0], [.18, .12, 2.45]);
        p.box('ink', [-.115, -1.84, 0], [.06, .07, .37]);
        return p.finish();
    }, []);
    useFrame((_, delta) => {
        if (!shutter.current) return;
        const scale = loaded && isLoading ? 1 : .001;
        shutter.current.scale.y = reduced ? scale : THREE.MathUtils.damp(shutter.current.scale.y, scale, 4.7, delta);
    });
    const models = useCrateModels();
    const load = DESTINATIONS.flatMap((destination, i) => Array.from({ length: allocation[destination] }, (_, n) => ({ at: cratePosition(i, n), destination })));
    const state = !isLoading ? 'ready' : loaded ? 'loaded' : 'loading';
    const accent = loaded ? '#a1e0b4' : '#ebbc78';
    return <>
        <Pool position={[-3.4, .125, -2]} size={[18, 7]} color="#9cd1d3" opacity={.14} />
        <Pool position={[4.35, .119, 4.37]} size={[7.4, 4.8]} color="#f2c287" opacity={.38} />
        <pointLight position={[4.2, 4.1, 2.6]} color="#fbbd7d" intensity={39} distance={12} />
        <pointLight position={[6.5, 2.71, 4.39]} color="#ffc681" intensity={13} distance={4.2} />
        {DESTINATIONS.map((destination, i) => <BaySign key={destination} destination={destination} label={t(`ui.shortNames.${destination}`)} position={[BAYS[i], .43, BAY_Z + 1.364]} />)}
        {!isLoading && DESTINATIONS.flatMap((destination, i) => Array.from({ length: CRATES }, (_, n) =>
            <StagedCrate key={`${destination}-${n}`} at={cratePosition(i, n)} parts={models[destination]} active={allocation[destination] > n} reduced={reduced} />))}
        {isLoading ? <LoadingCrew reduced={reduced} load={load} models={models} onLoaded={() => setLoaded(true)} />
            : <Actor role="loader" position={[2.96, .1, 2.68]} facing={-.7} pose="check" reduced={reduced} />}
        <Actor role="planner" position={[-8.8, .1, 2.25]} facing={1.8} pose="check" reduced={reduced} />
        <Board title={t('ui.board.dispatch')} rows={[{ label: t(`ui.board.${state}`), color: accent }]} position={[7.21, 3.94, 2.52]} size={[2.7, .95]} accent={accent} />
        <group ref={shutter} position={[VAN_CARGO[0] - 1.97, 2.95, VAN_CARGO[2]]} scale-y={.001}><PropMeshes parts={shutterParts} /></group>
        <mesh position={[5.22, 2.94, 5.63]}>
            <boxGeometry args={[.1, .11, .21]} /><meshBasicMaterial color={accent} toneMapped={false} />
        </mesh>
    </>;
}

function Signal({ position, color, pulse, reduced }: { position: Vec3; color: string; pulse?: boolean; reduced: boolean }) {
    const bulb = useRef<THREE.Mesh>(null);
    useFrame(({ clock }) => {
        if (bulb.current) bulb.current.scale.setScalar(!pulse || reduced ? 1 : .69 + .47 * ((Math.sin(clock.elapsedTime * 7) + 1) * .5));
    });
    return <mesh ref={bulb} position={position}><sphereGeometry args={[.079, 10, 8]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>;
}

const outcomeColors: Record<string, string> = { trust: '#ffc083', gap: '#e6a68a', shared: '#9ee3d1', partial: '#abcce9' };
function BriefingScene({ reduced }: { reduced: boolean }) {
    const { t } = useTranslation('experience-covid-pandemic');
    const beatId = useExperience(s => s.beatId);
    const flags = useExperience(s => s.flags);
    const ending = useExperience(s => s.ending?.id);
    const allocation = useCovidShift(s => s.allocation);
    const preview = useCovidShift(s => s.preview);
    const crisis = beatId === 'correction';
    const handover = beatId === 'handover';
    const end = beatId === 'end';
    const quiet = handover || end;
    const guaranteed = preview?.option === 'certainty' || flags.includes('uncorrected') || (crisis && preview?.option !== 'correct');
    const corrected = flags.includes('corrected') || (crisis && preview?.option === 'correct');
    const accent = end ? outcomeColors[ending ?? 'partial'] : guaranteed ? '#ef9a80' : '#a1e0d4';
    const short = DESTINATIONS.reduce((sum, id) => sum + shipmentRow(allocation, id).short, 0);
    const sent = totalCrates(allocation);
    const chairParts = useMemo(pressChairModel, []);
    const chair = useRef<THREE.Group>(null);
    const book = useRef<THREE.Group>(null);
    const bookProgress = useRef(0);
    const bookParts = useMemo(() => {
        const p = createProps();
        for (const y of [0, .14]) p.box('ink', [0, y, 0], [1.29, .049, .98]);
        p.box('paper', [0, .07, 0], [1.24, .11, .92]);
        p.box('chrome', [0, .18, -.381], [.38, .085, .15]);
        p.box('gold', [.44, .167, .113], [.065, .035, .64], [0, .26, 0]);
        return p.finish();
    }, []);
    useFrame((_, delta) => {
        if (chair.current) {
            const angle = crisis ? -.32 : quiet ? .26 : .04;
            const back = crisis ? -3.03 : quiet ? -2.72 : -2.54;
            chair.current.rotation.y = reduced ? angle : THREE.MathUtils.damp(chair.current.rotation.y, angle, 4, delta);
            chair.current.position.z = reduced ? back : THREE.MathUtils.damp(chair.current.position.z, back, 4, delta);
        }
        if (!book.current) return;
        if (!quiet) bookProgress.current = 0;
        else if (handover) bookProgress.current = reduced ? 1 : Math.min(1, bookProgress.current + delta / 2.85);
        else bookProgress.current = 1;
        const p = THREE.MathUtils.smoothstep(bookProgress.current, .07, .95);
        book.current.position.set(.31 + p * 2.4, 1.56 + Math.sin(p * Math.PI) * .103, -1.04 + p * 2.13);
        book.current.rotation.y = -.12 + p * .29;
    });
    const outcomeRows = ending === 'gap' ? [
        { label: t('ui.board.stopsNotServed'), value: String(DESTINATIONS.filter(id => allocation[id] === 0).length), color: accent },
        { label: t(flags.includes('surge') ? 'ui.board.deferred' : 'ui.board.covered') },
    ] : ending === 'partial' ? [
        { label: t('ui.belowTarget'), color: accent },
        { label: t('ui.board.missing'), value: String(short) },
    ] : null;
    return <>
        <Pool position={[.3, .107, -.37]} size={[14, 7.8]} color={accent} opacity={quiet ? .16 : .24} />
        <pointLight position={[3.72, 3.1, .34]} intensity={quiet ? 34 : 15} color={quiet ? '#ffd29a' : '#b1eee6'} distance={9} />
        <pointLight position={[-2, 4.85, -4.9]} intensity={quiet ? 8 : 23} color={accent} distance={12} />
        <group ref={chair} position={[.5, .02, -2.54]}><PropMeshes parts={chairParts} shadow /></group>
        {!quiet && <Actor role="press" position={[-8.43, .09, -4.52]} facing={.12} pose="talk" reduced={reduced} />}
        <Actor role="press" position={[.28, .09, -1.84]} facing={quiet ? .36 : .07} pose={quiet ? handover ? 'reach' : 'listen' : crisis ? 'check' : 'talk'} handoff={{ progress: bookProgress }} reduced={reduced} />
        <Actor role="relief" position={quiet ? [3.22, .09, 2.06] : [3.36, .09, -2.15]}
            facing={quiet ? -2.72 : -.1} pose={quiet ? handover ? 'reach' : 'check' : 'listen'} handoff={{ progress: bookProgress, receiving: true }} reduced={reduced} />
        <Board title={t('ui.board.dispatch')}
            rows={DESTINATIONS.map(id => ({ label: t(`ui.shortNames.${id}`), value: String(allocation[id]), color: DESTINATION_STYLE[id].color }))}
            position={[-4.78, 3.23, -6.968]} size={[4.48, 3.14]} accent={accent} />
        <Board title={t(end ? 'ui.board.handoff' : handover ? 'ui.board.log' : crisis ? 'ui.board.call' : 'ui.board.air')}
            rows={outcomeRows ?? (crisis && corrected ? [
                { label: t('ui.board.promise'), color: '#efb499' },
                { label: t('ui.board.correctionReady'), color: accent },
            ] : [{ label: t(guaranteed ? 'ui.board.promise' : corrected ? 'ui.board.corrected' : 'ui.board.facts'), color: accent }])}
            position={[0, 3.23, -6.968]} size={[4.48, 3.14]} accent={accent} />
        <Board title={t(guaranteed ? 'ui.board.unconfirmed' : 'ui.board.bulletin')}
            rows={[
                { label: t('ui.board.request'), value: String(totalCrates(REQUESTED)) },
                { label: t('ui.board.missing'), value: String(short), color: '#efbf86' },
                ...(guaranteed ? [] : [{ label: t('ui.board.update'), value: quiet ? '08:00' : crisis ? '00:00' : '23:00' }]),
            ]}
            position={[4.78, 3.23, -6.968]} size={[4.48, 3.14]} accent={accent} />
        {!quiet && <Signal position={[.57, 2.078, -.32]} color={crisis ? '#ffb16c' : '#ff5964'} reduced={reduced} pulse={crisis} />}
        {crisis && <Signal position={[2.07, 1.795, -.4]} color={corrected ? '#80e4c6' : '#ffa655'} reduced={reduced} pulse={!corrected} />}
        {quiet && <group ref={book}>
            <PropMeshes parts={bookParts} />
            <Board paper title={t('ui.board.log')} rows={[{ label: t('ui.board.delivery'), value: String(sent) }, { label: t('ui.board.missing'), value: String(short) }]}
                position={[-.055, .169, .055]} size={[1.09, .79]} rotation={[-Math.PI / 2, 0, 0]} accent={accent} />
        </group>}
    </>;
}

export function CovidWorld({ environment }: { environment: CovidEnvironment }) {
    const architecture = useMemo(() => buildArchitecture(environment), [environment]);
    const reduced = useReducedCovidMotion();
    const beat = useCurrentBeat();
    const visited = useExperience(s => s.visitedHotspots);
    const active = useExperience(s => s.activeHotspotId);
    const press = environment === 'covid-briefing';
    return <>
        <color attach="background" args={['#132335']} />
        <fog attach="fog" args={['#273746', 25, 77]} />
        <hemisphereLight args={['#b9dbec', '#46544f', 1.51]} />
        <directionalLight position={[8, 17, 9]} color={press ? '#ffe1b1' : '#f3e1c8'} intensity={press ? 1.72 : 1.86} castShadow
            shadow-mapSize={[1024, 1024]} shadow-camera-left={-16} shadow-camera-right={16}
            shadow-camera-top={15} shadow-camera-bottom={-15} shadow-normalBias={.035} shadow-bias={-.00035} />
        <directionalLight position={[-12, 9, -7]} color="#8fc8fa" intensity={1.58} />
        <NightWeather reduced={reduced} />
        <PropMeshes parts={architecture} shadow />
        {environment === 'covid-hospital' ? <HospitalScene reduced={reduced} />
            : environment === 'covid-depot' ? <DepotScene reduced={reduced} /> : <BriefingScene reduced={reduced} />}
        {beat?.kind === 'explore' && beat.id === 'reports' && !active && beat.hotspots.map(h => <Html key={h.id} position={h.position} center zIndexRange={[13, 10]}>
            <button className="covid-marker" onClick={() => openCovidReport(h.id)} aria-label={h.label} title={h.label}>
                {visited.includes(h.id) ? <Check size={18} aria-hidden /> : <FileText size={18} aria-hidden />}
            </button>
        </Html>)}
    </>;
}
