/* A street that lives without the player: traffic, people at work, animals, wind. One crowd, one mesh and one cloud of dust for all of it. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Euler, Matrix4, Quaternion, Vector3, type PerspectiveCamera } from 'three';
import { groundOf, sound } from '../../audio/sound';
import { Crowd, type Live } from '../../people/Crowd';
import type { ClipName } from '../../people/clips';
import { useFigures } from '../../people/models';
import { walker } from '../../walk/walkState';
import type { EnvironmentId } from '../../types';
import { perform } from './acts';
import { COMPANY } from './company';
import { handsOf, type Hands } from './hands';
import { linger } from './leisure';
import { PLACES, type Plan } from './places';
import { Puffs } from './puffs';
import { Stock } from './stock';
import { buildRing } from './tools';
import { traffic } from './traffic';
import { standing } from './water';

const RINGS = 7;
/** For places where people are about but nothing drives. */
const ALONE: Plan = {};
const matrix = new Matrix4(), at = new Vector3(), flat = new Quaternion().setFromEuler(new Euler()), size = new Vector3();

export function Street({ place, metre, floor }: { place: EnvironmentId; metre: number; floor: number }) {
    const plan = PLACES[place] ?? (COMPANY[place] ? ALONE : null);
    return plan ? <Living plan={plan} place={place} metre={metre} floor={floor} /> : null;
}

function Living({ plan, place, metre, floor }: { plan: Plan; place: EnvironmentId; metre: number; floor: number }) {
    const known = useRef(new Map<string, Hands>());
    const stage = useMemo(() => {
        const stock = new Stock(), puffs = new Puffs(), hands = known.current;
        const set = { metre, floor, stock, puffs, ground: groundOf(place), hands: (kind: string, clip: ClipName) => hands.get(`${kind}:${clip}`) ?? null };
        const troupes = [...plan.lanes?.length ? [traffic(plan.lanes, set)] : [], ...perform(plan.acts ?? [], set), ...linger(COMPANY[place] ?? [], set)];
        const rings = Array.from({ length: RINGS }, () => ({ copy: stock.add(buildRing), x: 0, y: 0, z: 0, age: 9 }));
        stock.seal();
        const members = troupes.flatMap(t => t.members), holds = troupes.flatMap(t => t.holds ?? []);
        return { stock, puffs, troupes, rings, members, clips: [...new Set(troupes.flatMap(t => t.clips ?? []))], movers: troupes.flatMap(t => t.movers ?? []), holds, kinds: [...new Set(holds.map(h => `c-${h[0]}`))] };
    }, [plan, place, metre, floor]);
    useEffect(() => {
        walker.movers = stage.movers;
        return () => { walker.movers = []; stage.stock.dispose(); stage.puffs.dispose(); };
    }, [stage]);
    const figures = useFigures(stage.kinds);
    useEffect(() => {
        for (const [kind, clip] of stage.holds) {
            const figure = figures?.find(f => f.model === `c-${kind}`), key = `${kind}:${clip}`;
            const hands = figure && !known.current.has(key) && handsOf(figure, clip);
            if (hands) known.current.set(key, hands);
        }
    }, [figures, stage]);
    const drive = useMemo(() => (live: Live[], now: number, dt: number) => {
        let first = 0;
        const step = Math.min(dt, .1);
        for (const t of stage.troupes) { t.run(live, first, now, step); first += t.members.length; }
    }, [stage]);
    const foot = useRef({ x: 0, z: 0 });
    useFrame(({ camera, size: view }, delta) => {
        const dt = Math.min(delta, .1), lens = camera as PerspectiveCamera;
        walker.lens.copy(camera.position);
        stage.puffs.run(dt, view.height / (2 * Math.tan((lens.fov ?? 50) * Math.PI / 360)));
        // water that somebody steps into
        const { x, z } = walker.position;
        if (walker.active && standing.size && Math.hypot(x - foot.current.x, z - foot.current.z) > metre * .72) {
            foot.current.x = x; foot.current.z = z;
            for (const { mesh, pools, height } of standing) {
                matrix.copy(mesh.matrixWorld).invert();
                at.set(x, 0, z).applyMatrix4(matrix);
                if (!pools.some(([u, v, wide, deep]) => ((at.x - u) / (wide * .55)) ** 2 + ((at.z - v) / (deep * .55)) ** 2 < 1)) continue;
                const y = at.set(at.x, height, at.z).applyMatrix4(mesh.matrixWorld).y;
                sound.splash();
                for (let i = 0; i < 7; i++) { const a = i / 7 * 6.3 + x, v = (.6 + i % 3 * .25) * metre; stage.puffs.puff(x, y + .03 * metre, z, Math.sin(a) * v, (1.1 + i % 2 * .5) * metre, Math.cos(a) * v, .035 * metre, .11 * metre, .5, .75, '#dfe6ea', 5.2 * metre); }
                const ring = stage.rings.reduce((a, b) => b.age > a.age ? b : a);
                ring.x = x; ring.y = y + .012 * metre; ring.z = z; ring.age = 0;
                break;
            }
        }
        for (const r of stage.rings) {
            r.age += dt;
            if (r.age < 1.5) stage.stock.set(r.copy, matrix.compose(at.set(r.x, r.y, r.z), flat, size.setScalar((.12 + r.age * .55) * metre).setY(metre * (1.5 - r.age) * .3)));
            else if (r.age < 9) { r.age = 9; stage.stock.hide(r.copy); }
        }
    });
    // Where nobody acts there is still wind: the crowd drives the troupes only when it has members
    const idle = !stage.members.length;
    useFrame(({ clock }, delta) => { if (idle) drive([], clock.elapsedTime, delta); });
    return <>
        {stage.stock.mesh && <primitive object={stage.stock.mesh} dispose={null} />}
        <primitive object={stage.puffs.points} dispose={null} />
        {!idle && <Crowd members={stage.members} metre={metre} clips={stage.clips} drive={drive} />}
    </>;
}
