/* Animals that notice the player: pigeons that peck about, go up in a clap of wings and come down farther on,
   and a street dog that comes to see who it is and trots along for a while. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ConeGeometry, DoubleSide, DynamicDrawUsage, InstancedMesh, MeshStandardMaterial, Object3D, Shape, ShapeGeometry, SphereGeometry, type BufferGeometry } from 'three';
import { sound } from '../audio/sound';
import { join, piece } from '../battle/machines';
import { Crowd, type Live, type Member } from '../people/Crowd';
import type { EnvironmentId, FieldPoint } from '../types';
import { Street } from '../world/traffic/Street';
import { walled } from './clearance';
import { walker } from './walkState';

interface Life {
    /** Places where pigeons come down, in scene units. The first ones are taken at the start. */
    pigeons?: FieldPoint[];
    /** Where the dog lies. It is a shepherd dog, a breed of about 1900: not for older streets. */
    dog?: { at: FieldPoint; facing: number };
}
const LIFE: Partial<Record<EnvironmentId, Life>> = {
    philadelphia: { pigeons: [[-6, 14], [8, 0], [24, 27], [-20, 27]] },
    'paris-1789': { pigeons: [[1.5, 8], [-4, -1], [4.5, -6]] },
    'sarajevo-1914': { pigeons: [[-18, -24.6], [-13.4, -21], [-3, -24.4]] },
    'london-1940': { pigeons: [[9, 14], [22, 12], [-2, 14], [30, 18]] },
    'berlin-1914': { pigeons: [[2, 14], [-3, 32], [3, 60], [-4, -28]] },
    'seoul-1945': { dog: { at: [-6, 14], facing: 1.2 }, pigeons: [[4, -16], [-3, -34]] },
    'petrograd-1917': { pigeons: [[-3, 12], [5, -14], [-4, -34]], dog: { at: [9, 6], facing: -1.8 } },
    'samarkand-day': { pigeons: [[0, -6], [8, -10], [-8, -3]] },
    'munich-1923': { pigeons: [[0, 30], [-8, 22], [7, 16]] },
    'berlin-1948': { pigeons: [[8, 5], [-14, 2], [0, -12]] },
    'seoul-1983': { pigeons: [[0, 14], [-14, -8], [14, -18]] },
    'covid-city': { pigeons: [[1, 5], [13, 6], [-12, -6]] },
    'marne-1914': { dog: { at: [2, 30], facing: .4 } },
    'union-square-1991': { pigeons: [[4, 4], [-8, 5], [12, -3]] },
};

const EACH = 9;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A rock dove without its wings, in metres, looking along +z. */
function buildDove() {
    const out: BufferGeometry[] = [
        piece(new SphereGeometry(.062, 14, 10), '#8a93a3', [0, .115, 0], [.18, 0, 0], [.86, .9, 1.75]), piece(new SphereGeometry(.05, 12, 9), '#5f6d78', [0, .15, .07], [.5, 0, 0], [.8, 1.1, .95]),
        piece(new SphereGeometry(.031, 12, 9), '#5d6877', [0, .205, .098], [0, 0, 0], [.9, 1, 1.12]), piece(new ConeGeometry(.0085, .03, 6), '#3b3836', [0, .199, .14], [Math.PI / 2 + .2, 0, 0]),
        piece(new ConeGeometry(.045, .15, 8), '#707a8a', [0, .098, -.145], [-Math.PI / 2 - .12, 0, 0], [1, 1, .3]),
    ];
    for (const s of [-1, 1]) out.push(piece(new ConeGeometry(.006, .065, 5), '#b3574b', [s * .024, .032, .012], [Math.PI, 0, 0]), piece(new SphereGeometry(.006, 6, 5), '#d9752f', [s * .026, .211, .108]));
    return join(out);
}
/** One wing, hinged at the shoulder and stretched along +x. */
function buildWing(side: number) {
    const shape = new Shape();
    shape.moveTo(0, -.05); shape.quadraticCurveTo(.13, -.075, .27, .035); shape.quadraticCurveTo(.15, .05, .1, .09); shape.lineTo(0, .06); shape.closePath();
    const g = new ShapeGeometry(shape, 6).rotateX(Math.PI / 2);
    return join([piece(g.scale(side, 1, 1), '#99a2b0')]);
}

interface Bird { x: number; z: number; facing: number; up: number; to: number; tx: number; tz: number; phase: number }

function Pigeons({ spots, metre, floor }: { spots: FieldPoint[]; metre: number; floor: number }) {
    const n = Math.min(2, spots.length) * EACH;
    const parts = useMemo(() => {
        const paint = new MeshStandardMaterial({ vertexColors: true, roughness: .8, side: DoubleSide });
        return [buildDove(), buildWing(1), buildWing(-1)].map(shape => { const mesh = new InstancedMesh(shape, paint, n); mesh.instanceMatrix.setUsage(DynamicDrawUsage); mesh.frustumCulled = false; mesh.castShadow = true; mesh.userData.passable = true; return mesh; });
    }, [n]);
    useEffect(() => () => parts.forEach(p => { p.geometry.dispose(); (p.material as MeshStandardMaterial).dispose(); p.dispose(); }), [parts]);
    const place = useMemo(() => (spot: number, i: number): FieldPoint => {
        const a = i * 2.4 + spot, r = metre * (.35 + (i * 5 % 9) * .19);
        return [spots[spot][0] + Math.sin(a) * r, spots[spot][1] + Math.cos(a) * r];
    }, [spots, metre]);
    const birds = useMemo(() => Array.from({ length: n }, (_, i): Bird => { const [x, z] = place(Math.floor(i / EACH), i % EACH); return { x, z, facing: i * 1.9, up: -1, to: 0, tx: x, tz: z, phase: i * 1.37 }; }), [n, place]);
    const flocks = useRef(spots.slice(0, 2).map((_, i) => i));
    const doll = useMemo(() => new Object3D(), []), still = useMemo(calm, []);
    useFrame(({ clock }, delta) => {
        const now = clock.elapsedTime, dt = Math.min(delta, .1);
        for (let f = 0; f < flocks.current.length; f++) {
            const [cx, cz] = spots[flocks.current[f]], resting = birds[f * EACH].up < 0;
            if (!walker.active || !resting || Math.hypot(walker.position.x - cx, walker.position.z - cz) > metre * 3.1) continue;
            // off to a place that nobody holds, as far from the player as there is
            let next = -1, far = 0;
            spots.forEach(([x, z], i) => { const gap = Math.hypot(x - walker.position.x, z - walker.position.z); if (!flocks.current.includes(i) && gap > far) { far = gap; next = i; } });
            if (next < 0) next = flocks.current[f];
            flocks.current[f] = next;
            sound.wings();
            for (let i = 0; i < EACH; i++) { const b = birds[f * EACH + i], [x, z] = place(next, i); b.up = now + i * .045; b.to = 4.6 + i % 4 * .4; b.tx = x; b.tz = z; }
        }
        birds.forEach((b, i) => {
            let x = b.x, z = b.z, y = floor, pitch = 0, flap = 1.5, folded = true;
            const k = b.up < 0 ? -1 : (now - b.up) / b.to;
            if (k >= 1) { b.x = b.tx; b.z = b.tz; b.up = -1; x = b.x; z = b.z; }
            else if (k >= 0) {
                const e = k * k * (3 - 2 * k), swerve = Math.sin(k * Math.PI) * metre * (1.4 + i % 3 * .7) * (i % 2 ? 1 : -1), dx = b.tx - b.x, dz = b.tz - b.z, long = Math.hypot(dx, dz) || 1;
                x = b.x + dx * e + dz / long * swerve; z = b.z + dz * e - dx / long * swerve;
                y = floor + Math.sin(Math.min(1, k * 1.08) * Math.PI) ** .7 * metre * (3.6 + i % 4 * .5);
                b.facing = Math.atan2(dx, dz) + Math.cos(k * Math.PI) * .5 * (i % 2 ? 1 : -1);
                pitch = k < .3 ? -.55 : .1; flap = Math.sin(now * 34 + b.phase) * .95; folded = false;
            } else if (!still) {
                // a step, a peck, a look round
                const beat = (now * .7 + b.phase) % 4;
                if (beat < 1.1) { const pace = metre * .22 * dt; b.x += Math.sin(b.facing) * pace; b.z += Math.cos(b.facing) * pace; if (Math.hypot(b.x - b.tx, b.z - b.tz) > metre * .5) b.facing = Math.atan2(b.tx - b.x, b.tz - b.z); }
                else if (beat < 2.3) pitch = Math.max(0, Math.sin(beat * 11)) * .75;
                else if (beat < 2.36) b.facing += Math.sin(b.phase * 7 + now) * .3;
            }
            doll.position.set(x, y, z); doll.rotation.set(pitch, b.facing, 0, 'YXZ'); doll.scale.setScalar(metre * 1.12); doll.updateMatrix();
            parts[0].setMatrixAt(i, doll.matrix);
            for (const s of [1, -1]) {
                const c = Math.cos(b.facing), q = Math.sin(b.facing), off = metre * .045 * s;
                doll.position.set(x + c * off, y + metre * (folded ? .15 : .16), z - q * off);
                doll.rotation.set(pitch, b.facing + (folded ? s * 1.32 : 0), folded ? -s * .35 : s * flap, 'YXZ');
                doll.scale.setScalar(metre * (folded ? .72 : 1.15)); doll.updateMatrix();
                parts[s > 0 ? 1 : 2].setMatrixAt(i, doll.matrix);
            }
        });
        for (const p of parts) p.instanceMatrix.needsUpdate = true;
    });
    return <>{parts.map((p, i) => <primitive key={i} object={p} dispose={null} />)}</>;
}

/** Lies in the street, gets up when somebody comes, trots along at his heel for a while and goes home. */
function Dog({ at, facing, metre, floor }: NonNullable<Life['dog']> & { metre: number; floor: number }) {
    const member = useMemo((): Member[] => [{ kind: 'dog', position: [at[0], floor, at[1]], facing, clip: 'crouch', size: .82 }], [at, facing, floor]);
    const mind = useRef({ keen: 0, met: -99, told: false });
    const drive = (live: Live[], now: number, delta: number) => {
        const l = live[0], m = mind.current, dt = Math.min(delta, .1);
        if (!l) return;
        const px = walker.position.x, pz = walker.position.z, gap = Math.hypot(px - l.x, pz - l.z) / metre;
        if (walker.active && gap < 4.2 && now - m.met > 45) { m.met = now; m.keen = 22; sound.bark(); }
        m.keen = Math.max(0, m.keen - dt);
        // at the player's side while he is curious, then back to his own place
        const side = walker.heading + 1.9, gx = m.keen > 0 ? px + Math.sin(side) * metre * 1.25 : at[0], gz = m.keen > 0 ? pz + Math.cos(side) * metre * 1.25 : at[1];
        const dx = gx - l.x, dz = gz - l.z, left = Math.hypot(dx, dz) / metre;
        const wanted = left > 3 ? 3.4 : left > .35 ? 1.1 : 0, aim = wanted ? Math.atan2(dx, dz) : m.keen > 0 ? Math.atan2(px - l.x, pz - l.z) : facing;
        const off = aim - l.facing;
        l.facing += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-dt * 6));
        if (wanted) {
            const step = Math.min(wanted * metre * dt, left * metre), x = l.x + Math.sin(l.facing) * step, z = l.z + Math.cos(l.facing) * step;
            if (!walker.plan || !walled(walker.plan, x, z)) { l.x = x; l.z = z; } else m.keen = 0;
        }
        const clip = wanted > 2 ? 'run' : wanted ? 'walk' : m.keen > 0 ? 'idle' : 'crouch';
        if (clip !== l.clip) { l.clip = clip; l.since = now; }
        l.rate = wanted > 2 ? .95 : wanted ? 1.7 : 1;
    };
    return <Crowd members={member} metre={metre} clips={DOG_CLIPS} drive={drive} />;
}
const DOG_CLIPS: NonNullable<Member['clip']>[] = ['idle', 'crouch', 'walk', 'run'];

export function StreetLife({ place, metre, floor }: { place: EnvironmentId; metre: number; floor: number }) {
    const life = LIFE[place];
    return <>
        <Street place={place} metre={metre} floor={floor} />
        {life?.pigeons && <Pigeons spots={life.pigeons} metre={metre} floor={floor} />}
        {life?.dog && <Dog {...life.dog} metre={metre} floor={floor} />}
    </>;
}
