import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { b, InstancedBoxes } from '../world/modern/kit';
import { mulberry32 } from '../world/parts';
import { buildElephant } from './machines';
import { landforms } from './landforms';
import { groundPhoto } from '../look/photo';
import { Wood, type Planted } from '../look/Wood';
import { soilTexture } from '../look/relief';
import { groundNoise } from '../world/textures';
import { useBattleHud, type BattleState } from './battleSim';
import type { BattleDeployment, BattleSide } from '../types';

const earth = '#765337', shadow = '#3a302a', straw = '#c29852';

/** The skin of the ground each battle is fought on: the colours of the land around it, and a drier one for the crowns of the hills. */
const GROUNDS: Record<string, [base: string, other: string, crown: string]> = {
    marne: ['#86964f', '#9c9a55', '#a89c58'], pusan: ['#6f8a44', '#8a9a4c', '#8f9552'], yorktown: ['#7f9150', '#9a8a52', '#a3965c'],
    'steppe-revolt': ['#ad9c78', '#90805f', '#b7a47c'], 'gates-of-europe': ['#b5a077', '#998357', '#b8a274'], 'china-campaign': ['#ad9c78', '#90805f', '#b9a780'],
    chosin: ['#e6e9ee', '#d4d9e0', '#f2f5f8'], kaiserschlacht: ['#5a4a38', '#4a3d2e', '#6a5a45'], alamein: ['#e2d6c0', '#d5c4a4', '#efe4cd'], cuba: ['#6f8a44', '#8a9a4c', '#93994f'], sudeten: ['#7d8a4c', '#9a8a4a', '#97934f'],
};
const earthy = (hex: string) => { const c = new THREE.Color(hex), { h, s, l } = c.getHSL({ h: 0, s: 0, l: 0 }); return c.setHSL(h, s * .72, l); };

/** The low hills of the field, in the same skin as the land they rise from, so that no edge shows. */
function Crests({id, compact}:{id:string; compact:boolean}) {
    const sand = id === 'alamein';
    const texture = useMemo(() => sand ? groundNoise('#c4ad86', [260 / 19, 194 / 19], 163) : soilTexture(groundPhoto(GROUNDS[id][0]) === 'grass'), [id, sand]);
    const terrain=useMemo(()=>{
        const resolution=compact ? 92 : 170;
        const geo=new THREE.PlaneGeometry(260,194,resolution,Math.round(resolution*.75)).rotateX(-Math.PI/2);
        const vertices=geo.attributes.position, uv=geo.attributes.uv;
        const colors=new THREE.BufferAttribute(new Float32Array(vertices.count*4),4);
        const [base, other, crown] = GROUNDS[id].map(earthy), tone = new THREE.Color();
        const height=landforms[id]!;
        const wave = (x: number, z: number) => Math.sin(x * .021) * Math.cos(z * .017) + Math.sin(x * .043 + 1.7) * Math.cos(z * .037 + .6) * .5;
        for(let i=0;i<vertices.count;i++){
            const x=vertices.getX(i),z=vertices.getZ(i),h=height(x,z);
            // Sink unused faces. Keep the existing crossing surface above this mesh.
            vertices.setY(i,h<=.03 || (id==='pusan' && Math.abs(x+4)<4) ? -.54 : h);
            if (!sand) uv.setXY(i, x / 21, z / 21);
            // the open slopes dry out, the folds stay darker
            const steep = Math.hypot(height(x + 2, z) - height(x - 2, z), height(x, z + 2) - height(x, z - 2)) / 4, patch = Math.sin(x * .19 + Math.sin(z * .11) * 2) * Math.sin(z * .17 + Math.sin(x * .09) * 2);
            tone.copy(base).lerp(other, THREE.MathUtils.clamp((wave(x * 3.1, z * 3.1) + 1.4) / 2.8, 0, 1)).lerp(crown, THREE.MathUtils.clamp(h * .09 + patch * .3, 0, .7)).multiplyScalar(1 - Math.min(.22, steep * .4));
            colors.setXYZW(i,tone.r,tone.g,tone.b,THREE.MathUtils.smoothstep(h,.04,.95));
        }
        geo.setAttribute('color',colors);
        geo.computeVertexNormals();
        return geo;
    },[id,compact,sand]);
    useEffect(() => () => terrain.dispose(), [terrain]);
    return <mesh geometry={terrain} receiveShadow castShadow renderOrder={-2}>
        <meshStandardMaterial map={texture} vertexColors transparent roughness={.96} userData={{ grain: 'ground' }} />
    </mesh>;
}

function works(id: string, field: BattleDeployment) {
    const pieces: ReturnType<typeof b>[] = [], rocks: typeof pieces = [], tufts: typeof pieces = [];
    const rand = mulberry32(474);
    const y = (x: number, z: number) => field.elevation?.(x, z) ?? 0;
    const coast = id === 'omaha';
    const desert = id === 'alamein' || id === 'mars';
    const winter = id === 'chosin' || id === 'philadelphia-raid';
    const rubble = ['odeon', 'sa', 'bendler', 'bastille', 'convoy', 'coup'].includes(id);
    if (coast) {
        for (let i = 0; i < 980; i++) {
            const x = rand() * 212 - 106, z = -17 + Math.sin(x * .08) * 4 + rand() * 7;
            const size = .32 + rand() * 1.28;
            rocks.push(b(x, y(x,z) + .09, z, size, size * .72, size, ['#525453','#747372','#a69679'][i % 3], [rand(),rand(),rand()]));
        }
        for (let x = -102; x < 103; x += 3) {
            // the engineers have blown lanes through the wire
            if (Math.abs(x - 9) < 7 || Math.abs(x + 76) < 5 || Math.abs(x + 24) < 6 || Math.abs(x - 41) < 5 || Math.abs(x + 49) < 4) continue;
            const z = -7;
            pieces.push(b(x, 1, z, .21, 2.4, .21, shadow, [.22,0,0]));
            for (const h of [.65, 1.45]) pieces.push(b(x + 1.5, h, z, 3.2, .085, .1, '#2b2924'));
            for (let i = 0; i < 3; i++) pieces.push(b(x + i, 1.23, z, .1, 1.13, .11, shadow, [.3, 0, -.8]));
        }
    }
    if (coast || id === 'yorktown' || id === 'kaiserschlacht' || id === 'sudeten' || id === 'pusan') {
        for (let i = 0; i < 90; i++) {
            const x = i * 2 - 90;
            const z = (coast ? -57 : id === 'pusan' ? 22 : field.objective.at[1]) + Math.sin(x * .2) * 2;
            if (Math.abs(x - field.objective.at[0]) < 8) continue;
            pieces.push(b(x, y(x,z) + .16, z, 2.2, .22, 3, shadow));
            for (const edge of [-1, 1]) {
                const pz = z + edge * 1.75;
                pieces.push(b(x, y(x,pz) + .56, pz, 2.25, 1.35, 1.3, earth, [.22 * edge,0,.1 * rand()]),
                    b(x, y(x,pz) + 1.34, pz, 1.97, .44, .92, i % 2 ? '#9a875e' : '#88724a'));
            }
        }
    }
    if (id === 'yorktown') for (const side of [-1,1]) {
        for (let i = 0; i < 28; i++) {
            const a = i / 28 * Math.PI * 2, x = side * 46 + Math.sin(a) * 11, z = -34 + Math.cos(a) * 11;
            pieces.push(b(x,1.3,z,2.7,2.8,4,earth,[0,a,0]), b(x,2.88,z,2.7,.5,3,'#7a863e',[0,a,0]),
                b(x + Math.sin(a)*2,2,z + Math.cos(a)*2,.41,4.7,.41,shadow,[.36,a,0]));
        }
    }
    // broken paving beside the fight, low enough to step over
    if (rubble && id !== 'convoy') for (const side of [-1,1]) for (let j = 0; j < 4; j++) {
        const cx = side * (20 + rand() * 14), cz = field.objective.at[1] + (j-1.5) * 17;
        for (let i = 0; i < 26; i++) {
            const far = rand() * rand() * 4.4, turn = rand() * 6.3, x = cx + Math.cos(turn) * far, z = cz + Math.sin(turn) * far * .7, s = .22 + rand() * .42;
            rocks.push(b(x, y(x,z) + Math.max(0, .5 - far * .16) * rand(), z, s * 1.5, s, s * 1.2, ['#8b7566','#9a9186','#84796c'][i % 3], [rand(),rand()*6,rand()]));
        }
        if (id==='bastille') for (let i=0;i<5;i++) pieces.push(b(cx+i*1.6,1.8,cz,1.45,3.8,.46,earth,[.32,0,-.2]));
    }
    // sandbags in front of those who hold the ground
    const bags: Partial<Record<string, [number, number, number][]>> = {
        odeon: [[-13, -15.5, 11], [13, -15.5, 11]], sa: [[-20, -38, 15], [20, -38, 15], [-42, -40, 10], [42, -40, 10]],
        bendler: [[-15, -43, 14], [15, -43, 14]], convoy: [[-13, -42, 11], [13, -42, 11]],
    };
    for (const [cx, cz, long] of bags[id] ?? []) for (let row = 0; row < 3; row++) for (let deep = 0; deep < 2 - (row >> 1); deep++) for (let i = 0; i < long; i++) {
        const along = (i - (long - 1) / 2 + (row % 2) * .5) * 1.12, x = cx + along, z = cz - deep * .8 - (along * along) * .012 * Math.sign(cz > -30 ? -1 : 1) + (rand() - .5) * .14;
        rocks.push(b(x, y(x,z) + .26 + row * .4, z, 1.02, .5, .8, ['#a8976f','#9c8a62','#b3a37c'][(i + row) % 3], [(rand()-.5)*.12, (rand()-.5)*.25, (rand()-.5)*.1]));
    }
    if (!coast && !rubble && id !== 'gettysburg') {
        for (let i=0;i<400;i++) {
            const x = (rand() > .5 ? 1 : -1) * (37 + rand() * 55), z = rand() * 158 - 90;
            const h = desert || winter ? rand()*2.2+.22 : rand()*.84+.25;
            const tint = winter ? '#c1d9e8' : desert ? id === 'mars' ? '#98432c' : '#c08f56' : i % 2 ? straw : '#647133';
            if (desert || winter) rocks.push(b(x,y(x,z)+h*.16,z,h*.8,h*.7,h*1.1,tint,[rand()*.5,rand()*6,rand()*.45]));
            else tufts.push(b(x,y(x,z)+h*.6,z,h*1.7,h*1.2,h*1.7,i % 2 ? '#a08d55' : '#6d7644',[0,rand()*6,0]));
        }
    }
    if (['marne','antietam','valmy','marengo','yorktown'].includes(id)) {
        for (const s of [-1,1]) for (let j=0;j<20;j++) {
            const x = s * (40 + j*1.4), z = -22 + j*.65;
            for(let i=0;i<24;i++) tufts.push(b(x+rand()*.5, y(x,z+i)+.8, z+i, 1.7, 1.7, 1.7, j%2 ? '#b39a55' : '#9a8848', [0,rand()*6,0]));
        }
    }
    return { pieces, rocks, tufts };
}

/** Weathered boulder, cut from a sphere by a few flat faces. */
function boulder() {
    const g = new THREE.IcosahedronGeometry(.62, 2), at = g.attributes.position, v = new THREE.Vector3();
    const cuts = Array.from({ length: 9 }, (_, i) => new THREE.Vector3(Math.sin(i * 2.4), Math.cos(i * 1.7) * .8, Math.sin(i * 4.1 + 1)).normalize());
    for (let i = 0; i < at.count; i++) {
        v.fromBufferAttribute(at, i);
        cuts.forEach((n, k) => { const over = v.dot(n) - (.4 + k % 3 * .05); if (over > 0) v.addScaledVector(n, -over); });
        at.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
}

/** A clump of dry grass or corn: thin blades leaning out of one root. */
function tuft() {
    const at: number[] = [], normal: number[] = [];
    for (let i = 0; i < 15; i++) {
        const a = i * 2.4, r = .06 + (i % 5) * .05, lean = .1 + (i % 4) * .09, h = .72 + (i * 7 % 5) * .09, w = .035;
        const x = Math.cos(a) * r, z = Math.sin(a) * r, sx = -Math.sin(a) * w, sz = Math.cos(a) * w;
        at.push(x - sx, -.5, z - sz, x + sx, -.5, z + sz, x + Math.cos(a) * lean, h - .5, z + Math.sin(a) * lean);
        normal.push(...[0, 1, 2].flatMap(() => [Math.cos(a) * .4, .9, Math.sin(a) * .4]));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
    return g;
}

function Scatter({ items, shape }: { items: ReturnType<typeof b>[]; shape: 'boulder' | 'tuft' }) {
    const geometry = useMemo(() => shape === 'tuft' ? tuft() : boulder(), [shape]);
    useEffect(() => () => geometry.dispose(), [geometry]);
    const ref = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const mesh = ref.current;
        if (!mesh) return;
        const spot = new THREE.Object3D(), tone = new THREE.Color();
        items.forEach(({ at, size, color, rotation }, i) => {
            spot.position.set(...at);
            spot.scale.set(...size);
            spot.rotation.set(...(rotation ?? [0, 0, 0]));
            spot.updateMatrix();
            mesh.setMatrixAt(i, spot.matrix);
            mesh.setColorAt(i, tone.set(color));
        });
        mesh.computeBoundingSphere();
    }, [items]);
    return <instancedMesh ref={ref} args={[geometry, undefined, items.length]} castShadow={shape === 'boulder'} receiveShadow>
        <meshStandardMaterial roughness={.95} side={shape === 'tuft' ? THREE.DoubleSide : THREE.FrontSide} />
    </instancedMesh>;
}

/** Elephants walk ahead of their companies and leave gaps on loss. */
function Elephants({ sim, side }: { sim: BattleState; side: BattleSide }) {
    const mesh = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const shape = useMemo(buildElephant, []);
    const company = useMemo(() => sim.units.filter(u => u.side === side && u.type === 'infantry').slice(0, 36).filter((_, i) => i % 13 === 0), [sim, side]);
    useEffect(() => () => shape.dispose(), [shape]);
    useFrame(() => {
        if (!mesh.current) return;
        let n = 0;
        for (const unit of company) {
            if (unit.state === 'dead') continue;
            const x = unit.x + 7 * Math.sin(unit.heading), z = unit.z + 7 * Math.cos(unit.heading);
            dummy.position.set(x, (sim.deployment?.elevation?.(x, z) ?? 0) + .05 * Math.sin(sim.time * 4 + n), z);
            dummy.rotation.set(.02 * Math.sin(sim.time * 4 + n), unit.heading, .03 * Math.sin(sim.time * 2 + n));
            dummy.scale.setScalar(1.75);
            dummy.updateMatrix();
            mesh.current.setMatrixAt(n++, dummy.matrix);
        }
        mesh.current.count = n;
        mesh.current.instanceMatrix.needsUpdate = true;
    });
    return <instancedMesh ref={mesh} args={[shape, undefined, company.length]} frustumCulled={false} castShadow>
        <meshStandardMaterial vertexColors roughness={.82} />
    </instancedMesh>;
}

const AIRY = { airy: true };
/** A round in flight: two crossed slivers of light, bright at the head and gone at the tail. */
const streak = (() => {
    const at: number[] = [], paint: number[] = [];
    for (const [x, y] of [[.5, 0], [0, .5]]) for (const [cx, cy, cz, k] of [[x, y, .3, .35], [-x, -y, .3, .35], [0, 0, -.5, 0], [x, y, .3, .35], [0, 0, .5, 1], [-x, -y, .3, .35]]) { at.push(cx, cy, cz); paint.push(k, k, k); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(paint, 3));
    return g;
})();

function Salvos({ sim }: { sim: BattleState }) {
    const trails = useRef<THREE.InstancedMesh>(null);
    const helper = useMemo(() => new THREE.Object3D(), []);
    const glow = useMemo(() => new THREE.Color(), []);
    const modern = sim.config.era !== 'musket';
    const field = sim.deployment!;
    const sea = sim.config.id === 'omaha';
    useFrame(({ camera }) => {
        const lines = trails.current;
        if (!lines) return;
        // seen from among the men they would be planks in the air
        lines.visible = !sim.leader && camera.position.y - (field.elevation?.(camera.position.x, camera.position.z) ?? 0) > 9;
        const t = sim.time;
        const fronts = useBattleHud.getState().lines;
        if (!fronts || sim.outcome) {
            lines.count = 0;
            return;
        }
        let n = 0;
        // Thin streaks between the distant lines.
        for (let i = 0; i < 18; i++) {
            const f = (t * (modern ? 1.58 : .39) + i * .37) % 1;
            const side = i % 2 && !sea ? 'player' : 'enemy';
            const from = fronts[side].edge, to = fronts[side === 'player' ? 'enemy' : 'player'].edge;
            if (!from.length || !to.length) continue;
            const [start,sz] = from[(i*5)%from.length], [tx,tz] = to[(i*3)%to.length];
            const x = start + (tx - start) * f;
            const z = sz + (tz - sz) * f;
            const ground = field.elevation?.(start,sz) ?? 0;
            const lift = modern ? 1.4 : 15;
            if (f < .91 && (modern || i < 4) && n < 128) {
                helper.position.set(x, (ground + 3.6) * (1-f) + (field.elevation?.(x,z) ?? 0)*f + 4*lift*f*(1-f), z);
                helper.rotation.set(-Math.atan2(4*lift*(1-2*f)-ground,Math.hypot(tx-start,tz-sz)),Math.atan2(tx-start,tz-sz),0,'YXZ');
                helper.scale.set(modern ? .13 : .3, modern ? .13 : .3, modern ? 6.4 : .5);
                helper.updateMatrix();
                lines.setMatrixAt(n,helper.matrix);
                lines.setColorAt(n++,glow.set(i%2 ? '#ffb24a' : '#ffdf9a').multiplyScalar(2.4));
            }
        }
        lines.count=n;
        lines.instanceMatrix.needsUpdate=true;
        if (lines.instanceColor) lines.instanceColor.needsUpdate=true;
    });
    return <instancedMesh frustumCulled={false} ref={trails} args={[streak, undefined, 128]} dispose={null} renderOrder={4} userData={AIRY}>
        <meshBasicMaterial vertexColors transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
    </instancedMesh>;
}

/** Hedgerows between the fields, on the wings and behind the lines where nobody marches: from, to, and how often a tree stands in them. */
const HEDGES: Record<string, [number, number, number, number, number][]> = {
    marengo: [[58, -54, 63, 14, 5], [63, 14, 100, 22, 6], [-60, -52, -64, 6, 6], [-64, 6, -100, 2, 5], [-14, 21, 40, 26, 7], [66, -30, 104, -34, 6], [-66, -24, -104, -28, 6]],
    valmy: [[8, 30, 82, -2, 6], [82, -2, 104, 18, 5], [-96, 18, -62, 46, 6], [-104, -62, -72, -92, 5], [8, 30, 14, 74, 7], [-62, 46, -20, 60, 7]],
    marne: [[62, 6, 66, 60, 6], [66, 60, 104, 66, 6], [-66, 48, -104, 40, 6]],
    convoy: [[44, -44, 47, 60, 5], [-46, -40, -48, 62, 6]],
};
function Hedges({ id, field, compact }: { id: string; field: BattleDeployment; compact: boolean }) {
    const plants = useMemo(() => {
        const random = mulberry32(id.length * 31), out: Planted[] = [], warm = id === 'marengo';
        for (const [x, z, u, v, every] of HEDGES[id]) {
            const long = Math.hypot(u - x, v - z), n = Math.round(long / 2.1), gate = 3 + Math.floor(random() * (n - 6));
            for (let i = 0; i < n; i++) {
                // a gap where carts go through
                if (Math.abs(i - gate) < 2) continue;
                const f = (i + random() * .6) / n, px = x + (u - x) * f + random() * 1.1 - .55, pz = z + (v - z) * f + random() * 1.1 - .55, tree = i % (every * 2) === every;
                out.push({ at: [px, (field.elevation?.(px, pz) ?? 0) - .1, pz], tall: tree ? 7 + random() * 4 : 2.2 + random() * 1.5, species: tree ? 'oak' : 'bush', leaf: (warm ? ['#5d7434', '#6d7f3a', '#75803f'] : ['#586b35', '#6d7539', '#7d7140'])[Math.floor(random() * 3)] });
            }
        }
        return out;
    }, [id, field]);
    return <Wood trees={plants} shadow={!compact} />;
}

export function FieldDetails({ sim, reduced, compact }: {sim: BattleState; reduced: boolean; compact: boolean}) {
    const {id, era} = sim.config;
    const { pieces, rocks, tufts } = useMemo(() => works(id,sim.deployment!), [id,sim]);
    return <>
        {landforms[id] && <Crests id={id} compact={compact} />}
        {HEDGES[id] && <Hedges id={id} field={sim.deployment!} compact={compact} />}
        {rocks.length > 0 && <Scatter items={rocks} shape="boulder" />}
        {tufts.length > 0 && <Scatter items={tufts} shape="tuft" />}
        {pieces.length > 0 && <InstancedBoxes items={pieces} shadow />}
        {id === 'gates-of-europe' && <Elephants sim={sim} side="player" />}
        {!reduced && (era === 'musket' || era === 'modern' || era === 'ww2') && <Salvos sim={sim}/>}
    </>;
}
