/* While the lines fight, the wounded are fetched: two men come up from the rear, lift one who fell, and carry him back. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BattleConfig, BattleSide } from '../types';
import type { ClipName } from '../people/clips';
import { Crowd, type Live, type Member } from '../people/Crowd';
import { formationHeading } from './deployment';
import { isModernEra, usesFirearms, type BattleState, type Unit } from './battleSim';
import { buildStretcher, paintedMetal } from './machines';
import { FIELD_METRE } from './Troops';

const CLIPS: ClipName[] = ['walk', 'run', 'carry', 'crouch', 'lie', 'breathe'];
/** Men who carry no weapon, in the cloth of their time. */
function orderlies(config: BattleConfig): [bearer: string, wounded: string, tint?: string] {
    if (config.orders === 'future' && config.id !== 'coup') return ['spacesuit', 'spacesuit', '#e8eef2'];
    if (isModernEra(config)) return ['general', 'general'];
    if (!usesFirearms(config)) return ['timurid-man', 'timurid-man'];
    return config.id === 'antietam' || config.id === 'gettysburg' ? ['general', 'general'] : ['colonial-worker', 'colonial-man-2'];
}
/** In wool that the sun has faded, so that they differ from the men in the line. */
const pale = (hex: string) => `#${new THREE.Color(hex).offsetHSL(0, -.12, .06).getHexString()}`;

interface Team { side: BattleSide; x: number; z: number; heading: number; step: 'wait' | 'out' | 'lift' | 'back'; clock: number; load: Unit | null; home: [number, number] }
const spot = new THREE.Object3D(), away = new THREE.Matrix4().makeScale(0, 0, 0);
/** Metres from the ground to the canvas while it is carried. */
const HIGH = .73;

export function Bearers({ sim, compact, elevation, shadow }: { sim: BattleState; compact: boolean; elevation: (x: number, z: number) => number; shadow?: boolean }) {
    const { config } = sim, each = compact ? 1 : 3;
    const teams = useMemo<Team[]>(() => (['player', 'enemy'] as const).flatMap(side => Array.from({ length: each }, (_, i): Team => {
        const field = sim.deployment, at = field?.[side].at ?? [0, side === 'player' ? 45 : -42], heading = field ? formationHeading(field, side) : 0;
        const width = (field?.[side].width ?? 60) * .5, off = (i - (each - 1) / 2) * width * .8, back = 34;
        const home: [number, number] = [at[0] + Math.cos(heading) * off - Math.sin(heading) * back, at[1] - Math.sin(heading) * off - Math.cos(heading) * back];
        return { side, x: home[0], z: home[1], heading, step: 'wait', clock: i * 1.7, load: null, home };
    })), [sim, each]);
    const members = useMemo<Member[]>(() => {
        const [bearer, wounded, tint] = orderlies(config);
        return teams.flatMap(({ side }): Member[] => [bearer, bearer, wounded].map((kind, i) => ({ kind, position: [0, -60, 0], clip: i === 2 ? 'lie' : 'walk', tint: tint ?? pale(config[side].color) })));
    }, [teams, config]);
    const live = useRef<Live[] | null>(null), canvas = useRef<THREE.InstancedMesh>(null);
    const shape = useMemo(() => buildStretcher(), []), paint = useMemo(paintedMetal, []);
    useEffect(() => () => { shape.dispose(); paint.dispose(); }, [shape, paint]);
    const taken = useMemo(() => new Set<Unit>(), []);
    const last = useRef(0);

    useFrame(({ clock }) => {
        const men = live.current, mesh = canvas.current;
        if (!men || !mesh) return;
        const dt = Math.min(Math.max(sim.time - last.current, 0), .1), now = clock.elapsedTime;
        last.current = sim.time;
        teams.forEach((team, n) => {
            const [front, rear, wounded] = [men[n * 3], men[n * 3 + 1], men[n * 3 + 2]];
            team.clock += dt;
            let going = 0;
            const go = (x: number, z: number, pace: number) => {
                const dx = x - team.x, dz = z - team.z, gap = Math.hypot(dx, dz), turn = Math.atan2(dx, dz) - team.heading;
                if (gap < .6) return true;
                team.heading += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 3);
                const step = Math.min(gap, pace * FIELD_METRE * dt);
                team.x += dx / gap * step; team.z += dz / gap * step;
                going = pace;
                return false;
            };
            if (team.step === 'wait' && team.clock > 4) {
                // one who lies behind his own line, not under the feet of those who fight
                const fallen = sim.units.filter(u => u.side === team.side && u.state === 'dead' && u.type !== 'cavalry' && u.deadT > 2 && !taken.has(u));
                const free = fallen.filter(u => !sim.units.some(v => v.side !== u.side && v.state !== 'dead' && (v.x - u.x) ** 2 + (v.z - u.z) ** 2 < 90))
                    .sort((a, b) => Math.hypot(a.x - team.x, a.z - team.z) - Math.hypot(b.x - team.x, b.z - team.z))[0];
                if (free) { taken.add(free); team.load = free; team.step = 'out'; }
                team.clock = 0;
            } else if (team.step === 'out' && team.load && go(team.load.x, team.load.z, 2.6)) { team.step = 'lift'; team.clock = 0; }
            else if (team.step === 'lift' && team.clock > 1.8) { team.step = 'back'; team.clock = 0; }
            else if (team.step === 'back' && go(team.home[0], team.home[1], 1.35)) { team.step = 'wait'; team.clock = 2; }

            const { x, z, heading, step } = team, sin = Math.sin(heading), cos = Math.cos(heading), hidden = step === 'wait';
            const loaded = step === 'back', lifting = step === 'lift';
            [front, rear].forEach((man, i) => {
                const off = (i ? -1.13 : 1.13) * FIELD_METRE;
                man.x = x + sin * off; man.z = z + cos * off;
                man.y = elevation(man.x, man.z);
                man.facing = heading + (lifting ? i ? 0 : Math.PI : 0);
                const clip: ClipName = lifting ? 'crouch' : going > 2 ? 'run' : loaded ? 'carry' : 'walk';
                if (man.clip !== clip) man.since = now - i * .4;
                man.clip = clip;
                man.rate = loaded ? 1.35 : .95;
                man.hidden = hidden;
            });
            // the middle pair has no litter: one man takes the wounded one under the arms and drags him back
            const drags = n % 3 === 1;
            if (drags) {
                rear.hidden = true;
                if (loaded || lifting) {
                    front.facing = heading + Math.PI;
                    front.x = x + sin * .72 * FIELD_METRE; front.z = z + cos * .72 * FIELD_METRE;
                    front.y = elevation(front.x, front.z);
                    front.rate = -.8;
                }
            }
            const height = lifting ? .16 + Math.max(0, team.clock - 1.2) * .9 : loaded ? HIGH : .75;
            wounded.x = x - sin * .18 * FIELD_METRE; wounded.z = z - cos * .18 * FIELD_METRE;
            wounded.y = elevation(x, z) + (drags ? .06 : height) * FIELD_METRE;
            wounded.facing = heading;
            wounded.hidden = hidden || step === 'out' || lifting && team.clock < .7;
            if (hidden || drags) mesh.setMatrixAt(n, away);
            else {
                spot.position.set(x, elevation(x, z) + height * FIELD_METRE, z);
                spot.rotation.set(0, heading, 0);
                spot.scale.setScalar(FIELD_METRE);
                spot.updateMatrix();
                mesh.setMatrixAt(n, spot.matrix);
            }
        });
        mesh.instanceMatrix.needsUpdate = true;
    });
    return <>
        <Crowd members={members} metre={FIELD_METRE} clips={CLIPS} live={live} drive={still} shadow={shadow} />
        <instancedMesh ref={canvas} args={[shape, paint, teams.length]} frustumCulled={false} castShadow />
    </>;
}
const still = () => undefined;
