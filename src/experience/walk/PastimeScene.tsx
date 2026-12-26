/* The things of pastimes.ts as they stand in the street, in metres, and what moves in them while somebody uses them. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import { BoxGeometry, Raycaster, SphereGeometry, TorusGeometry, Vector3, type BufferGeometry, type Group, type Mesh, type Object3D } from 'three';
import { join, piece, pipe, type Triple } from '../battle/machines';
import type { EnvironmentId } from '../types';
import { Fire } from '../world/Flames';
import { Model } from '../world/Model';
import { useSettled } from './leisure';
import { solid } from './clearance';
import { cartAt, pastimesOf, struck, useLeisure, wallAt, type Pastime } from './pastimes';
import { walker, type Mover } from './walkState';

const box = (x: number, y: number, z: number) => new BoxGeometry(x, y, z);
const plain = { roughness: .86, metalness: 0 } as const, iron = { roughness: .55, metalness: .45 } as const;
const ACROSS: Triple = [0, 0, Math.PI / 2];

/** Planks on two trestles, for the older streets. It faces +z. */
const buildPlank = () => {
    const out: BufferGeometry[] = [];
    for (const z of [-.13, .02, .17]) out.push(piece(box(1.72, .045, .135), z ? '#86643f' : '#7a5a38', [0, .45, z]));
    for (const x of [-.64, .64]) for (const z of [-.12, .16]) out.push(piece(box(.07, .44, .06), '#5f452b', [x, .22, z], [z > 0 ? -.12 : .12, 0, 0]));
    out.push(piece(box(1.2, .05, .04), '#5f452b', [0, .2, .02]));
    return join(out);
};
/** Cast-iron ends and painted slats with a leaning back, from about 1880 on. */
const buildParkBench = () => {
    const out: BufferGeometry[] = [], green = '#3e5a44', black = '#24282a';
    for (const z of [-.16, -.05, .06, .17]) out.push(piece(box(1.8, .035, .09), green, [0, .455, z]));
    for (let i = 0; i < 4; i++) out.push(piece(box(1.8, .085, .03), green, [0, .57 + i * .105, -.235 - i * .035], [-.32, 0, 0]));
    for (const x of [-.82, .82]) {
        out.push(piece(box(.05, .43, .05), black, [x, .215, .17], [-.08, 0, 0]), piece(box(.05, .46, .05), black, [x, .22, -.2], [.16, 0, 0]), piece(box(.05, .045, .46), black, [x, .425, 0]),
            piece(box(.05, .56, .045), black, [x, .7, -.3], [-.32, 0, 0]), piece(box(.05, .035, .4), black, [x, .66, .01]), piece(box(.045, .23, .035), black, [x, .55, .19]));
    }
    return join(out);
};

/** A two-wheeled handcart that points along +z, on its props; the wheels are drawn apart. */
const cart = (load: 'sacks' | 'crates' | 'wood') => () => {
    const wood = '#7f6142', dark = '#5c442c', out: BufferGeometry[] = [];
    for (const x of [-.36, .36]) {
        out.push(piece(box(.06, .07, 2.05), dark, [x, .62, -.12]), piece(box(.05, .055, .5), dark, [x, .73, -1.2], [.5, 0, 0]), piece(pipe(.02, .16, .02, 8), '#3b2d20', [x, .85, -1.42], [Math.PI / 2, 0, 0]));
        out.push(piece(box(.04, .26, 1.26), wood, [x * 1.08, .8, .2]), piece(box(.05, .6, .05), dark, [x, .32, -.72], [-.1, 0, 0]));
    }
    for (let i = 0; i < 7; i++) out.push(piece(box(.74, .03, .165), i % 2 ? wood : '#8c6c4a', [0, .67, -.32 + i * .175]));
    out.push(piece(box(.78, .24, .035), wood, [0, .8, .83]), piece(box(.78, .24, .035), wood, [0, .8, -.42]), piece(pipe(.022, .98, .022, 8), '#33363a', [0, .47, .18], ACROSS), piece(pipe(.018, .76, .018, 8), dark, [0, .8, -1.3], ACROSS));
    if (load === 'sacks') for (const [x, y, z, r] of [[-.16, .84, -.1, .2], [.17, .85, .02, -.3], [-.12, .84, .42, .1], [.18, .83, .52, .5], [.02, 1.02, .2, 1.2]] as const) out.push(piece(new SphereGeometry(.23, 14, 10), r > .3 ? '#b39d74' : '#a38d66', [x, y, z], [.1, r, .1], [.86, .62, 1.24]));
    if (load === 'crates') for (const [x, y, z, r, s] of [[-.17, .83, -.12, 0, .3], [.17, .82, -.1, .08, .28], [0, .85, .42, -.05, .36], [-.04, 1.13, .3, .2, .26]] as const) for (const [k, tone] of [[0, '#a07b4d'], [1, '#6e5232']] as const) out.push(piece(k ? box(s * 1.04, .04, s * 1.3) : box(s, s * .92, s * 1.24), tone, [x, y + (k ? s * .2 : 0), z], [0, r, 0]));
    if (load === 'wood') for (let i = 0; i < 17; i++) out.push(piece(pipe(.055 + i % 3 * .012, 1.05, .05, 7), i % 4 ? '#6b533a' : '#8b7350', [-.27 + i % 6 * .108 + Math.floor(i / 6) * .05, .74 + Math.floor(i / 6) * .1, .18 + i % 2 * .05], [Math.PI / 2, i % 5 * .02 - .04, 0]));
    return join(out);
};
const LOADS = { sacks: cart('sacks'), crates: cart('crates'), wood: cart('wood') };
/** Both spoked wheels on the axle, which is the origin. */
const buildWheels = () => {
    const out: BufferGeometry[] = [];
    for (const x of [-.47, .47]) {
        out.push(piece(new TorusGeometry(.44, .028, 8, 34), '#5c442c', [x, 0, 0], [0, Math.PI / 2, 0], [1, 1, 1.5]), piece(new TorusGeometry(.466, .012, 6, 34), '#42464a', [x, 0, 0], [0, Math.PI / 2, 0], [1, 1, 3.2]), piece(pipe(.06, .13, .06, 12), '#4b3826', [x, 0, 0], ACROSS));
        for (let i = 0; i < 10; i++) out.push(piece(box(.028, .43, .035).translate(0, .22, 0), '#7a5d3f', [x, 0, 0], [i * Math.PI / 5, 0, 0]));
    }
    return join(out);
};

/** A street pump of cast iron with its basin; the handle is drawn apart. It faces +z. */
const buildIronPump = () => join([
    piece(pipe(.17, .1, .15, 18), '#2d4438', [0, .05, 0]), piece(pipe(.1, 1.05, .085, 18), '#35513f', [0, .6, 0]), piece(pipe(.125, .06, .125, 18), '#2d4438', [0, .34, 0]), piece(pipe(.125, .06, .125, 18), '#2d4438', [0, 1.08, 0]),
    piece(pipe(.11, .2, .1, 18), '#35513f', [0, 1.2, 0]), piece(new SphereGeometry(.11, 16, 10), '#2d4438', [0, 1.31, 0], [0, 0, 0], [1, .8, 1]), piece(pipe(.012, .1, .03, 8), '#b08d4c', [0, 1.44, 0]),
    piece(pipe(.036, .24, .03, 12), '#2d4438', [0, .97, .16], [Math.PI / 2 - .2, 0, 0]), piece(pipe(.034, .07, .034, 12), '#2d4438', [0, .92, .27]),
    piece(box(.56, .22, .5), '#8d8980', [0, .11, .36]), piece(box(.44, .02, .38), '#4a5a60', [0, .225, .36]),
]);
/** The same work done by a wooden shaft, before iron was cheap. */
const buildWoodPump = () => join([
    piece(box(.24, 1.36, .24), '#75583a', [0, .68, 0]), piece(box(.3, .06, .3), '#5a4229', [0, 1.38, 0]), piece(box(.255, .045, .255), '#3a3531', [0, .5, 0]), piece(box(.255, .045, .255), '#3a3531', [0, 1.14, 0]),
    piece(pipe(.045, .3, .04, 10), '#5a4229', [0, .95, .24], [Math.PI / 2 - .16, 0, 0]), piece(box(.07, .2, .05), '#5a4229', [0, 1.36, -.12]),
    piece(box(.52, .26, .86), '#6b4f33', [0, .13, .56]), piece(box(.42, .02, .74), '#50626a', [0, .255, .56]),
]);
const buildHandle = () => join([piece(box(.035, .04, .3), '#22272a', [0, 0, -.12]), piece(box(.032, .62, .035), '#22272a', [0, -.28, -.28], [.16, 0, 0]), piece(new SphereGeometry(.03, 10, 8), '#22272a', [0, -.6, -.33])]);

/** A brass bell on a scrolled arm that stands out from the wall, with its chain. Origin at the wall, 2.2 m up. */
const buildArm = () => join([piece(box(.05, .34, .025), '#2a2d2f', [0, -.05, .012]), piece(box(.022, .022, .4), '#2a2d2f', [0, .07, .2]), piece(new TorusGeometry(.13, .009, 6, 18, Math.PI / 2), '#2a2d2f', [0, -.07, .02], [0, -Math.PI / 2, 0]), piece(new SphereGeometry(.018, 8, 6), '#b08d4c', [0, .07, .41])]);
const buildBell = () => join([piece(pipe(.1, .13, .045, 16), '#c09a4f', [0, -.12, 0]), piece(pipe(.112, .02, .104, 16), '#a9853f', [0, -.19, 0]), piece(new SphereGeometry(.046, 12, 8), '#c09a4f', [0, -.055, 0]), piece(new SphereGeometry(.022, 8, 6), '#5a4524', [0, -.2, 0]), piece(pipe(.005, .56, .005, 5), '#8d8a80', [0, -.46, 0]), piece(new TorusGeometry(.028, .007, 6, 14), '#8d8a80', [0, -.77, 0])]);

/** A basket of iron bars on three legs, full of glowing coal. */
const buildBasket = () => {
    const out: BufferGeometry[] = [];
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; out.push(piece(box(.022, .42, .012), '#2b2624', [Math.sin(a) * .27, .62, Math.cos(a) * .27], [Math.cos(a) * .14, 0, -Math.sin(a) * .14])); }
    for (const [y, r] of [[.42, .245], [.62, .27], [.82, .3]]) out.push(piece(new TorusGeometry(r, .014, 6, 26), '#2b2624', [0, y, 0], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; out.push(piece(box(.03, .5, .03), '#2b2624', [Math.sin(a) * .25, .21, Math.cos(a) * .25], [-Math.cos(a) * .2, 0, Math.sin(a) * .2])); }
    out.push(piece(pipe(.25, .03, .25, 20), '#1d1a19', [0, .42, 0]));
    return join(out);
};

const OLD = new Set<EnvironmentId>(['philadelphia', 'paris-1789', 'senate-1825', 'senate-1825-dusk', 'springfield', 'samarkand-day', 'seoul-1945']);
const LOAD: Partial<Record<EnvironmentId, keyof typeof LOADS>> = { 'senate-1825': 'wood', 'senate-1825-dusk': 'wood', 'petrograd-1917': 'wood', 'london-1940': 'sacks', 'seoul-1945': 'sacks', 'paris-1789': 'sacks', philadelphia: 'crates' };

interface Scene { metre: number; floor: number }

/** It is somewhere else tomorrow: no wall in the plan of the street, but on the list of what moves. */
const HERE_TODAY = { passable: true };
function Cart({ pastime, metre, floor, load }: { pastime: Pastime; load: keyof typeof LOADS } & Scene) {
    const root = useRef<Group>(null), wheels = useRef<Group>(null), body = useRef<Group>(null);
    // people make way for it, and nobody walks through it
    const mover = useMemo((): Mover => ({ x: pastime.at[0], z: pastime.at[1], r: metre * .75, cart: pastime.id }), [pastime, metre]);
    useEffect(() => {
        cartAt.set(pastime.id, { x: pastime.at[0], z: pastime.at[1], facing: pastime.facing, roll: 0 });
        return () => { cartAt.delete(pastime.id); walker.movers = walker.movers.filter(m => m !== mover); };
    }, [pastime, mover]);
    useFrame((_, delta) => {
        const at = cartAt.get(pastime.id);
        if (!at || !root.current || !wheels.current || !body.current) return;
        if (!walker.movers.includes(mover)) walker.movers.push(mover);
        mover.x = at.x; mover.z = at.z;
        const pushed = useLeisure.getState().on?.id === pastime.id && useSettled.getState().down;
        root.current.position.set(at.x, floor, at.z);
        root.current.rotation.y = at.facing;
        wheels.current.rotation.x = at.roll;
        // lifted off its props while it is pushed
        body.current.rotation.x += ((pushed ? .07 + Math.sin(at.roll * 5) * .004 : 0) - body.current.rotation.x) * (1 - Math.exp(-Math.min(delta, .1) * 8));
    });
    return <group ref={root} scale={metre} userData={HERE_TODAY}>
        <group position={[0, .468, .18]}><group ref={body}><Model build={LOADS[load]} position={[0, -.468, -.18]} {...plain} /></group></group>
        <group ref={wheels} position={[0, .468, .18]}><Model build={buildWheels} {...plain} /></group>
    </group>;
}

function Pump({ pastime, metre, floor, old }: { pastime: Pastime; old: boolean } & Scene) {
    const handle = useRef<Group>(null), water = useRef<Mesh>(null);
    useFrame(({ clock }) => {
        const since = clock.elapsedTime - (struck.get(pastime.id) ?? -99), on = since < 2.6;
        if (handle.current) handle.current.rotation.x = on ? Math.sin(since * 7) * .42 * Math.min(1, (2.6 - since) * 2) : 0;
        if (water.current) {
            const run = Math.min(1, Math.max(0, (since - .45) * 3)) * Math.min(1, Math.max(0, (3.4 - since) * 1.6));
            water.current.visible = run > .02;
            water.current.scale.set(run * (.9 + Math.sin(since * 31) * .1), 1, run * (.9 + Math.sin(since * 27) * .1));
        }
    });
    const drop = old ? .6 : .66, out = old ? .41 : .27;
    return <group position={[pastime.at[0], floor, pastime.at[1]]} rotation-y={pastime.facing} scale={metre}>
        <Model build={old ? buildWoodPump : buildIronPump} {...(old ? plain : iron)} />
        <group ref={handle} position={[0, old ? 1.42 : 1.26, old ? -.1 : -.06]}><Model build={buildHandle} {...iron} /></group>
        <mesh ref={water} visible={false} position={[0, .235 + drop / 2, out]}><cylinderGeometry args={[.016, .028, drop, 8]} /><meshStandardMaterial color="#d7e6ea" transparent opacity={.72} roughness={.05} /></mesh>
    </group>;
}

/** The wall behind a bell, looked for from the street: how far out it stands is up to each house. */
function wallBehind({ at, facing }: Pastime, scene: Object3D, metre: number, floor: number) {
    const sx = Math.sin(facing), sz = Math.cos(facing), out = metre * 1.6, ray = new Raycaster(new Vector3(at[0] + sx * out, floor + metre * 2.1, at[1] + sz * out), new Vector3(-sx, 0, -sz), 0, metre * 4.2);
    const walls: Object3D[] = [];
    scene.traverseVisible(node => { if (solid(node)) walls.push(node); });
    const hit = ray.intersectObjects(walls, false)[0];
    return hit ? { x: hit.point.x, z: hit.point.z, facing, roll: 0 } : null;
}

/** Rung, and somebody inside answers through the door. */
function Door({ pastime, place, metre, floor }: { pastime: Pastime; place: EnvironmentId } & Scene) {
    const { t } = useTranslation('components-experience');
    const root = useRef<Group>(null), bell = useRef<Group>(null), sought = useRef(false);
    const [heard, setHeard] = useState(false);
    useEffect(() => () => void wallAt.delete(pastime.id), [pastime]);
    useFrame(({ clock, scene }) => {
        // once the street stands, which is when its plan has been drawn
        if (!sought.current && walker.plan) {
            sought.current = true;
            const wall = wallBehind(pastime, scene, metre, floor);
            if (wall) { wallAt.set(pastime.id, wall); root.current?.position.set(wall.x, floor, wall.z); }
        }
        const since = clock.elapsedTime - (struck.get(pastime.id) ?? -99);
        if (bell.current) bell.current.rotation.x = since < 4 ? Math.sin(since * 13) * .62 * Math.exp(-since * 1.1) : 0;
        const now = since > 1.3 && since < 5.6;
        if (now !== heard) setHeard(now);
    });
    return <group ref={root} position={[pastime.at[0], floor, pastime.at[1]]} rotation-y={pastime.facing} scale={metre}>
        <group position={[0, 2.2, 0]}>
            <Model build={buildArm} {...iron} />
            <group ref={bell} position={[0, .06, .34]}><Model build={buildBell} {...iron} /></group>
        </group>
        {heard && <Html center position={[0, 2.35, .5]} zIndexRange={[17, 0]} style={{ pointerEvents: 'none' }}><p className="mv-murmur" role="status">{t(`words.${place}.${pastime.id}`)}</p></Html>}
    </group>;
}

export function Pastimes({ place, metre, floor }: { place: EnvironmentId } & Scene) {
    const old = OLD.has(place);
    return <>{pastimesOf(place).map(p => {
        const at: Triple = [p.at[0], floor, p.at[1]];
        if (p.kind === 'cart') return <Cart key={p.id} pastime={p} metre={metre} floor={floor} load={LOAD[place] ?? 'crates'} />;
        if (p.kind === 'pump') return <Pump key={p.id} pastime={p} metre={metre} floor={floor} old={old && place !== 'seoul-1945'} />;
        if (p.kind === 'door') return <Door key={p.id} pastime={p} place={place} metre={metre} floor={floor} />;
        if (p.there) return null;
        if (p.kind === 'fire') return <group key={p.id}>
            <Model build={buildBasket} position={at} scale={metre} {...plain} />
            <Fire position={[at[0], floor + .44 * metre, at[2]]} scale={metre * .17} />
        </group>;
        return <Model key={p.id} build={old ? buildPlank : buildParkBench} position={at} rotation={[0, p.facing, 0]} scale={metre} {...plain} />;
    })}</>;
}
