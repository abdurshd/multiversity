/* A witness at work: the player comes upon them, they look up, stop, turn round and speak. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { AdditiveBlending, Mesh, MeshStandardMaterial, PerspectiveCamera, Quaternion, TorusGeometry, Vector3, type BufferGeometry, type Group, type Material, type Object3D, type PointLight, type Sprite } from 'three';
import { useExperience } from '../../store';
import type { Vec3 } from '../../types';
import { boneName, type ClipName } from '../../people/clips';
import { Crowd } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { useFigure } from '../../people/models';
import { Person } from '../../people/Person';
import { cut } from '../../director/cut';
import { portrait, subjects } from '../../look/subjects';
import { softSprite } from '../../world/textures';
import { inspect, useVisit } from '../visit';
import { noteId } from '../sites';
import { benches, sandbags, type Bench } from './benches';
import { itemOf, type Friend, type Meeting, type ShotId } from './meetings';
import { between, hands, moves, pause } from './moves';
import { meetingKey, useNotice } from './notice';
import { items, loads, type ItemId, type LoadId } from './things';
import { Weather } from './Weather';

/** Scene units in a metre inside the figure's own group: the lamp and the lens beside it count in these. */
const UNIT = 1.83;
/** Seconds at work before the witness notices the player, and seconds for the turn. */
const WORK = 1.7, TURN = 1.1;
/** How far the witness is turned towards the bench. */
const ASIDE = .86;
const FAR: Partial<Record<Meeting['bench'], number>> = { platform: .36, stove: .56, barrel: .62, brazier: .6, barrow: .66, sacks: .5, fieldkey: .5, bicycle: .42 };
/** Height of the hands' work above or below a table's. */
const HALF: Partial<Record<LoadId, number>> = { proof: .15, wet: .15, paper: .1, form: .11, snapshot: .065, postcard: .08, tome: .2, chart: .24, loaf: .1, tray: .3, mail: .1, envelope: .1, sack: .2, logs: .2, bundle: .19, apron: .15, module: .2, carton: .2, clipboard: .13, slate: .11, book: .1, parcel: .13, scroll: .14 };

interface Shot { around: number; away: number; eye: number; aim: number; aside: number; fov: number }
const shots: Record<ShotId, Shot> = {
    waist: { around: .08, away: 2.5, eye: 1.5, aim: 1.2, aside: .42, fov: 36 },
    close: { around: -.3, away: 1.85, eye: 1.57, aim: 1.35, aside: .29, fov: 34 },
    low: { around: -.2, away: 2.25, eye: 1.08, aim: 1.27, aside: .38, fov: 36 },
    over: { around: .58, away: 2.55, eye: 1.74, aim: 1.17, aside: .3, fov: 36 },
    wide: { around: .02, away: 2.8, eye: 1.55, aim: 1.2, aside: .36, fov: 36 },
};

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (k: number) => k * k * (3 - 2 * k);

/** One merged model; wood, plaster and iron take their grain from their colour. */
function Solid({ build, metal = 0, rough = .78, grain }: { build: () => BufferGeometry; metal?: number; rough?: number; grain?: 'none' }) {
    const [shape, paint] = useMemo(() => {
        const material = new MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal });
        if (grain) material.userData.grain = grain;
        return [build(), material] as const;
    }, [build, metal, rough, grain]);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    return <mesh geometry={shape} material={paint} castShadow receiveShadow />;
}

/** A lamp or a fire, which never burns quite evenly. */
function Glow({ glow, metre }: { glow: NonNullable<Bench['glow']>; metre: number }) {
    const light = useRef<PointLight>(null), halo = useRef<Sprite>(null);
    const strength = glow.power * metre * metre * .8;
    useFrame(({ clock }) => {
        const t = clock.elapsedTime, k = glow.flame ? .86 + Math.sin(t * 11) * .06 + Math.sin(t * 17.3) * .05 + Math.sin(t * 4.1) * .05 : 1;
        if (light.current) light.current.intensity = strength * k;
        halo.current?.scale.setScalar(glow.wide * (.94 + k * .06));
    });
    return <group position={glow.at}>
        <pointLight ref={light} color={glow.colour} intensity={strength} distance={metre * 3.4} />
        <sprite ref={halo} scale={glow.wide}><spriteMaterial map={softSprite()} color={glow.colour} opacity={.5} transparent depthWrite={false} blending={AdditiveBlending} /></sprite>
    </group>;
}

/** Something to look at: it glints until it has been looked at. */
function Item({ id, at, index, quiet }: { id: ItemId; at: Vec3; index: number; quiet: boolean }) {
    const glint = useRef<Sprite>(null);
    useFrame(({ clock }) => {
        if (!glint.current) return;
        const beat = Math.max(0, Math.sin(clock.elapsedTime * 1.6 + index * 1.3));
        glint.current.scale.setScalar(.05 + beat * .13);
        glint.current.material.opacity = .15 + beat * .6;
    });
    return <group name={`witness-item-${index}`} position={at}
        onClick={event => { if (event.delta > 6) return; event.stopPropagation(); inspect(index); }}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = ''; }}>
        <Solid build={items[id]} grain="none" />
        <mesh visible={false} position-y={.08}><boxGeometry args={[.42, .24, .4]} /><meshBasicMaterial /></mesh>
        {!quiet && <sprite ref={glint} position={[.07, .07, .06]} scale={.1}><spriteMaterial map={softSprite()} color="#fff0c4" transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} /></sprite>}
    </group>;
}

function Friends({ friends }: { friends: Friend[] }) {
    const crowd = useMemo(() => friends.filter(f => f.kind).map((f, i) => ({ kind: f.kind!, position: f.at, facing: f.facing, clip: f.clip, tint: f.tint, size: f.size, phase: i * 2.3 + 1 })), [friends]);
    return <>
        {!!crowd.length && <Crowd members={crowd} />}
        {friends.filter(f => f.model).map(f => <Notable key={f.model} model={f.model!} at={f.at} facing={f.facing} clip={f.clip} />)}
    </>;
}

const ring = (radius: number, thick: number, colour: string) => {
    const mesh = new Mesh(new TorusGeometry(radius, thick, 10, 28).rotateY(Math.PI / 2), new MeshStandardMaterial({ color: colour, roughness: .95 }));
    mesh.castShadow = true;
    return mesh;
};

/** What a story has put on somebody: a black band, a scarf, or the shimmer of a mere copy. Taken off again on leaving. */
function dress(body: Object3D, { band, scarf, copy }: Meeting): () => void {
    const undo: (() => void)[] = [];
    const tie = (name: string, mesh: Mesh, along: number, size: Vec3 = [1, 1, 1]) => {
        const bone = body.getObjectByName(boneName(`Bip01 ${name}`));
        if (!bone) return;
        // bones may count in other units than the figure
        const scale = bone.getWorldScale(new Vector3()).x / body.getWorldScale(new Vector3()).x || 1;
        mesh.scale.set(size[0] / scale, size[1] / scale, size[2] / scale);
        mesh.position.x = along / scale;
        bone.add(mesh);
        undo.push(() => { bone.remove(mesh); mesh.geometry.dispose(); (mesh.material as Material).dispose(); });
    };
    if (band) tie('L UpperArm', ring(.054, .016, band), .14, [2.4, 1, 1]);
    if (scarf) { tie('Neck', ring(.073, .032, scarf), .03, [1.25, 1.12, 1]); tie('Neck', ring(.082, .028, scarf), -.012, [1.2, 1.15, 1.02]); }
    if (copy) body.traverse(node => {
        if (!(node instanceof Mesh) || !(node.material instanceof MeshStandardMaterial)) return;
        const before = node.material, light = before.clone();
        light.emissive.set('#2aa7b8');
        light.emissiveIntensity = .22;
        light.color.lerp(light.color.clone().set('#9fe9f2'), .35);
        light.transparent = true;
        light.opacity = .86;
        node.material = light;
        node.castShadow = false;
        undo.push(() => { node.material = before; light.dispose(); });
    });
    return () => undo.forEach(f => f());
}

/** The projector a copy stands in, with slow lines of light climbing through it. */
function Projector() {
    const lines = useRef<Group>(null);
    useFrame(({ clock }) => lines.current?.children.forEach((line, i) => { line.position.y = (clock.elapsedTime * .22 + i / 5) % 1 * 1.95; }));
    return <>
        <mesh position-y={.03} receiveShadow><cylinderGeometry args={[.46, .5, .06, 40]} /><meshStandardMaterial color="#2c3a40" metalness={.5} roughness={.4} /></mesh>
        <mesh position-y={.064} rotation-x={-Math.PI / 2}><ringGeometry args={[.36, .42, 48]} /><meshBasicMaterial color="#8ff4ff" toneMapped={false} /></mesh>
        <group ref={lines}>{[0, 1, 2, 3, 4].map(i => <mesh key={i} rotation-x={-Math.PI / 2}><ringGeometry args={[.385, .4, 48]} /><meshBasicMaterial color="#6fe6f4" transparent opacity={.32} depthWrite={false} blending={AdditiveBlending} toneMapped={false} side={2} /></mesh>)}</group>
        <mesh position-y={1}><cylinderGeometry args={[.42, .4, 1.9, 40, 1, true]} /><meshBasicMaterial color="#4fd3e6" transparent opacity={.06} depthWrite={false} blending={AdditiveBlending} side={2} /></mesh>
    </>;
}

const spin = new Quaternion(), above = new Quaternion(), across = new Vector3(), own = new Quaternion();

export function Encounter({ model, who, meeting, at, turn, metre, options, talkative = true }: {
    model: string;
    /** Id of the character in the script: lines spoken by it move the lips. */
    who: string;
    meeting: Meeting;
    /** Where the witness stands, in the scene's own units. */
    at: Vec3;
    turn: number;
    metre: number;
    /** The decision's options: the first and the third have something to look at. */
    options: { beat: string; ids: string[] };
    talkative?: boolean;
}) {
    const { side = 1, shot: shotId = 'waist', stock = 1, load, tool, hold = 'free', friends, copy } = meeting;
    const visit = useVisit(), beat = useExperience(s => s.beatId), focus = useExperience(s => s.inspection), visited = useExperience(s => s.visitedHotspots);
    const key = meetingKey(visit, beat);
    const noticed = useNotice(s => s.met === key);
    const still = useMemo(reduced, []);
    const figure = useFigure(model);
    const root = useRef<Group>(null), stage = useRef<Group>(null), shown = useRef<Group>(null), held = useRef<Group>(null), tooled = useRef<Group>(null);
    const [now, setNow] = useState<'work' | 'talk' | 'rest'>(noticed ? 'talk' : 'work');
    const bench: Bench = benches[meeting.bench];
    const build = useMemo(() => () => bench.build(stock), [bench, stock]);
    const pose = useMemo(() => ({ work: hands(), rest: hands() }), []);
    const grip = useRef(useMemo(hands, []));
    const life = useRef({ t: noticed ? WORK + TURN : 0, k: noticed ? 1 : 0, since: 0, pitch: 0, mine: new Quaternion(), base: new Quaternion(), set: false });
    const reach = FAR[meeting.bench] ?? .47;
    const aside = ASIDE * side;
    const shot = shots[shotId], around = shot.around * side;

    useEffect(() => {
        const group = root.current;
        if (!group) return;
        subjects.add(group);
        portrait.on = true;
        return () => { subjects.delete(group); portrait.on = false; document.body.style.cursor = ''; };
    }, []);
    useEffect(() => {
        if (!figure || !root.current) return;
        // the body is put in place by the figure's own render, a moment after it has arrived
        let undo: (() => void) | undefined;
        const wait = window.setInterval(() => {
            if (!root.current?.getObjectByName(boneName('Bip01 Head'))) return;
            window.clearInterval(wait);
            undo = dress(root.current, meeting);
        }, 40);
        return () => { window.clearInterval(wait); undo?.(); };
    }, [figure, meeting]);

    useFrame(({ clock }, delta) => {
        const l = life.current, dt = Math.min(delta, .1), person = root.current;
        if (figure && !cut.closed || l.t > 0) l.t += dt;
        if (l.t > WORK && useNotice.getState().met !== key) { useNotice.setState({ met: key }); l.since = 0; }
        l.k = still ? (l.t > WORK ? 1 : 0) : Math.min(1, Math.max(0, (l.t - WORK) / TURN));
        const k = ease(l.k);
        if (l.k > 0) l.since += dt;
        const phase = l.k < .25 ? 'work' : l.since < 1 + useNotice.getState().length * .066 ? 'talk' : 'rest';
        if (phase !== now) setNow(phase);
        moves[meeting.move](pose.work, clock.elapsedTime);
        pause(pose.rest, hold, load ? HALF[load] ?? .12 : .1, clock.elapsedTime);
        // the thing in both hands needs its own width while it is worked on, too
        if (load && (meeting.move === 'read' || meeting.move === 'carry' || meeting.move === 'lift' || meeting.move === 'hang')) pose.work.half = HALF[load] ?? .12;
        between(grip.current, pose.work, pose.rest, k);
        if (!person) return;
        person.rotation.y = aside * (1 - k) + (around * .85 + aside * .1) * k;
        // bent over the work, upright to speak
        person.rotation.x = (1 - k) * (meeting.move === 'read' || meeting.move === 'record' || meeting.move === 'hang' || meeting.move === 'dial' ? .02 : .1);
        const free = hold === 'free' || hold === 'folded';
        held.current?.position.set(grip.current.load.x, grip.current.load.y, grip.current.load.z);
        if (held.current) held.current.visible = !free || k < .4;
        tooled.current?.position.set(grip.current.right.x - grip.current.half, grip.current.right.y, grip.current.right.z);
        if (tooled.current) tooled.current.visible = k < .4;
        if (shown.current) shown.current.rotation.y = meeting.show ? Math.PI * k : 0;
        // eyes on the hands while they work
        const head = person.getObjectByName(boneName('Bip01 Head'));
        if (!head?.parent) return;
        if (l.set && head.quaternion.equals(l.mine)) head.quaternion.copy(l.base);
        const bow = (1 - k) * (meeting.move === 'record' || meeting.move === 'hang' ? -.04 : meeting.move === 'dial' ? .12 : .34);
        l.set = bow !== 0;
        if (!l.set) return;
        l.base.copy(head.quaternion);
        across.set(1, 0, 0).applyQuaternion(person.getWorldQuaternion(own));
        head.parent.getWorldQuaternion(above);
        head.quaternion.premultiply(above).premultiply(spin.setFromAxisAngle(across, bow)).premultiply(above.invert());
        l.mine.copy(head.quaternion);
    });

    const talk: ClipName = meeting.clip ?? (hold === 'both' || hold === 'folded' ? 'listen' : meeting.mood === 'stern' ? 'talk2' : 'talk');
    const clip: ClipName = now === 'work' ? 'breathe' : now === 'talk' && talkative ? talk : hold === 'free' ? 'wait' : 'breathe';
    const first = options.ids[0] ? itemOf(options.beat, options.ids[0]) : undefined, third = options.ids[2] ? itemOf(options.beat, options.ids[2]) : undefined;
    const known = (index: number) => !noticed || focus >= 0 || visited.includes(noteId(options.beat, options.ids[index]));
    const lift: Partial<Record<LoadId, Vec3>> = { paper: [.03, .02, 0], proof: [.05, .02, 0], form: [.04, .01, 0], mail: [0, 0, .02] };
    return <>
        <group position={at} rotation-y={turn + (meeting.swing ?? 0)} scale={metre} ref={stage}>
            <group ref={root} name={model} rotation-order="YXZ" scale={1 / UNIT}>
                <Person model={model} who={who} metre={UNIT} size={metre / UNIT} clip={clip} phase={2.4} watch={now !== 'work'} mood={now === 'work' ? undefined : meeting.mood} grip={grip}
                    load={<>
                        <group ref={held}><group position={load && hold === 'left' ? lift[load] : undefined}><group ref={shown}>{load && <Solid build={loads[load]} grain="none" />}</group></group></group>
                        <group ref={tooled}>{tool && <Solid build={loads[tool]} grain="none" metal={tool === 'pot' || tool === 'punch' ? .5 : 0} rough={tool === 'pot' ? .35 : .7} />}</group>
                    </>} />
            </group>
            <mesh rotation-x={-Math.PI / 2} position-y={.02} renderOrder={1}><planeGeometry args={[1.4, 1.2]} /><meshBasicMaterial map={softSprite()} color="#15131a" transparent opacity={.5} depthWrite={false} /></mesh>
            <group position={[Math.sin(aside) * (reach + .06), 0, Math.cos(aside) * (reach + .06)]} rotation-y={aside} scale={[side, 1, 1]}>
                <Solid build={build} metal={bench.metal ?? .05} />
                {meeting.bench === 'wireless' && <group position={[.1, 0, 1.15]}><Solid build={sandbags} rough={1} /></group>}
                {bench.glow && !(stock === 0 && !bench.glow.flame) && <Glow glow={bench.glow} metre={metre} />}
                {first && <Item id={first} at={bench.first} index={0} quiet={known(0)} />}
                {third && <Item id={third} at={bench.third} index={2} quiet={known(2)} />}
            </group>
            {friends && <Friends friends={friends} />}
            {copy && <Projector />}
            {meeting.weather && <Weather kind={meeting.weather} />}
            <pointLight position={[side * -1.1, 2.3, 1.9]} color={meeting.mood === 'grieving' ? '#a9c2ea' : '#ffdcae'} distance={metre * 5.5} intensity={metre * metre * 1.7} />
        </group>
        <Lens stage={stage} shot={shot} around={around} side={side} aside={aside} still={still} life={life} focus={focus} />
    </>;
}

const eye = new Vector3(), aim = new Vector3(), spot = new Vector3(), workEye = new Vector3(), workAim = new Vector3();

/** The camera: at the hands first, then up to the face as it turns, and on to whatever the player wants to see. */
function Lens({ stage, shot, around, side, aside, still, life, focus }: {
    stage: RefObject<Group | null>; shot: Shot; around: number; side: number; aside: number; still: boolean; life: RefObject<{ t: number; k: number }>; focus: number;
}) {
    const camera = useThree(s => s.camera), aspect = useThree(s => s.size.width / Math.max(1, s.size.height));
    const placed = useRef(false), look = useRef(new Vector3());
    const tall = aspect < .9;
    useLayoutEffect(() => {
        if (!(camera instanceof PerspectiveCamera)) return;
        camera.clearViewOffset();
        camera.fov = tall ? 52 : shot.fov;
        camera.updateProjectionMatrix();
        placed.current = false;
    }, [camera, shot, tall]);
    useFrame((_, delta) => {
        const group = stage.current;
        if (!group) return;
        const { t, k } = life.current, dt = Math.min(delta, .1);
        const near = focus === 1, away = near ? 1.35 : shot.away * (1 - .07 * Math.min(1, t / 16)), a = around + (still ? 0 : Math.sin(t * .13) * .035);
        eye.set(Math.sin(a) * away, (near ? 1.58 : shot.eye) + (still ? 0 : Math.sin(t * .19) * .015), Math.cos(a) * away);
        aim.set(tall ? 0 : Math.cos(a) * side * (near ? .16 : shot.aside), near ? 1.47 : tall ? shot.aim - .08 : shot.aim, tall ? 0 : -Math.sin(a) * side * (near ? .16 : shot.aside));
        if (k < 1 && !near) {
            const up = ease(k);
            workAim.set(Math.sin(aside) * .26, 1.21, Math.cos(aside) * .26);
            workEye.copy(eye).lerp(workAim, .07);
            workEye.y = Math.max(1.5, eye.y);
            eye.lerp(workEye, 1 - up);
            aim.lerp(workAim, (1 - up) * .72);
        }
        const item = focus === 0 || focus === 2 ? group.getObjectByName(`witness-item-${focus}`) : undefined;
        group.localToWorld(eye);
        group.localToWorld(aim);
        if (item) {
            const metre = group.scale.x;
            item.getWorldPosition(spot);
            spot.y += metre * .05;
            eye.sub(spot).setY(0).normalize().multiplyScalar(metre * .46).add(spot);
            eye.y = spot.y + metre * .56;
            aim.copy(spot);
            aim.y -= metre * .07;
        }
        const pace = placed.current && !still ? 1 - Math.exp(-dt * (focus >= 0 ? 3.4 : 5)) : 1;
        camera.position.lerp(eye, pace);
        look.current.lerp(aim, pace);
        camera.lookAt(look.current);
        placed.current = true;
    });
    return null;
}
