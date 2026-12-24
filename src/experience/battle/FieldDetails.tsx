import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { b, InstancedBoxes } from '../world/modern/kit';
import { mulberry32 } from '../world/parts';
import { buildElephant } from './machines';
import { landforms } from './landforms';
import { groundNoise, softSprite } from '../world/textures';
import { useBattleHud, type BattleState } from './battleSim';
import type { BattleDeployment, BattleSide } from '../types';

const earth = '#765337', shadow = '#3a302a', straw = '#c29852';

const palettes: Record<string,string[]> = {
    chosin: ['#9dacbe','#e1eaf2','#d3e2e5'],
    alamein: ['#a47b49','#d7ad72','#d2a162'],
    cuba: ['#346542','#87a746','#7c9739'],
    kaiserschlacht: ['#463b34','#7e6a51','#695744'],
    marne: ['#677232','#a8a249','#cfab54'],
    pusan: ['#3e5b34','#86a248','#95aa63'],
};

function Crests({id, compact}:{id:string; compact:boolean}) {
    const texture=useMemo(()=>groundNoise('#fff9dc',[27,20],170),[]);
    const terrain=useMemo(()=>{
        const resolution=compact ? 92 : 150;
        const geo=new THREE.PlaneGeometry(260,194,resolution,Math.round(resolution*.75)).rotateX(-Math.PI/2);
        const vertices=geo.attributes.position;
        const colors=new THREE.BufferAttribute(new Float32Array(vertices.count*4),4);
        const palette=(palettes[id] ?? ['#716136','#b7a261','#899342']).map(c=>new THREE.Color(c));
        const tone=new THREE.Color();
        const height=landforms[id]!;
        for(let i=0;i<vertices.count;i++){
            const x=vertices.getX(i),z=vertices.getZ(i),h=height(x,z);
            // Sink unused faces. Keep the existing crossing surface above this mesh.
            vertices.setY(i,h<=.06 || (id==='pusan' && Math.abs(x+4)<4) ? -.54 : h);
            const stripe=Math.sin(x*.48+z*.28)*.09;
            tone.copy(palette[0]).lerp(palette[x+z>2 ? 1 : 2],Math.min(1,.38+h*.12+stripe));
            // the foot of each hill dissolves into the field around it
            colors.setXYZW(i,tone.r,tone.g,tone.b,THREE.MathUtils.smoothstep(h,.08,1.7));
        }
        geo.setAttribute('color',colors);
        geo.computeVertexNormals();
        return geo;
    },[id,compact]);
    return <mesh geometry={terrain} receiveShadow castShadow>
        <meshStandardMaterial map={texture} vertexColors alphaHash roughness={.96} userData={{ grain: 'ground' }} />
    </mesh>;
}

function works(id: string, field: BattleDeployment) {
    const pieces: ReturnType<typeof b>[] = [], rocks: typeof pieces = [], tufts: typeof pieces = [];
    const rand = mulberry32(474);
    const y = (x: number, z: number) => field.elevation?.(x, z) ?? 0;
    const coast = id === 'omaha';
    const desert = id === 'alamein' || id === 'mars';
    const winter = id === 'chosin' || id === 'philadelphia-raid';
    const rubble = ['odeon', 'sa', 'bendler', 'bastille', 'convoy', 'coup', 'philadelphia-raid'].includes(id);
    if (coast) {
        for (let i = 0; i < 980; i++) {
            const x = rand() * 212 - 106, z = -17 + Math.sin(x * .08) * 4 + rand() * 7;
            const size = .32 + rand() * 1.28;
            rocks.push(b(x, y(x,z) + .09, z, size, size * .72, size, ['#525453','#747372','#a69679'][i % 3], [rand(),rand(),rand()]));
        }
        for (let x = -102; x < 103; x += 3) {
            if (Math.abs(x - 9) < 7 || Math.abs(x + 76) < 5) continue;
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
    if (rubble) for (const side of [-1,1]) {
        for (let j = 0; j < 5; j++) {
            const cx = side * (19 + rand() * 14), cz = field.objective.at[1] + (j-2) * 15;
            for (let i = 0; i < 35; i++) {
                const x = cx + rand()*9, z = cz + rand()*5;
                (i % 3 ? pieces : rocks).push(b(x,y(x,z)+rand()*.45,z,1.2,.72,.74,i % 2 ? '#8b6550' : '#9a9186',[rand(),rand(),rand()]));
            }
            if (id==='bastille') for (let i=0;i<5;i++) pieces.push(b(cx+i*1.6,1.8,cz,1.45,3.8,.46,earth,[.32,0,-.2]));
        }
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

function Salvos({ sim }: { sim: BattleState }) {
    const trails = useRef<THREE.InstancedMesh>(null);
    const smoke = useRef<THREE.InstancedMesh>(null);
    const helper = useMemo(() => new THREE.Object3D(), []);
    const glow = useMemo(() => new THREE.Color(), []);
    const modern = sim.config.era !== 'musket';
    const field = sim.deployment!;
    const sea = sim.config.id === 'omaha';
    useFrame(({camera}) => {
        const dust = smoke.current, lines = trails.current;
        if (!dust || !lines) return;
        const t = sim.time;
        const fronts = useBattleHud.getState().lines;
        if (!fronts || sim.outcome) {
            lines.count = 0;
            dust.count = 0;
            return;
        }
        let n = 0, m = 0;
        for (const impact of sim.impacts) {
            if (!impact.big) continue;
            for(let i=0;i<10 && n<120;i++) {
                const a = impact.t, r = a * (3 + i * .58);
                const x = impact.x + Math.cos(i * 2.4) * r, z = impact.z + Math.sin(i * 2.4) * r;
                const y = .2 + (field.elevation?.(x,z) ?? 0) + a * (9 + i * 1.35 - 13 * a);
                if (y < 0) continue;
                helper.position.set(x,y,z);
                helper.rotation.set(a * 4,i,.8 * Math.cos(i));
                helper.scale.set(.36, 1.25, .41);
                helper.updateMatrix();
                lines.setMatrixAt(n,helper.matrix);
                lines.setColorAt(n++,glow.set(i % 3 ? '#493129' : '#b8996a'));
            }
        }
        // Thin instanced streaks and drifting smoke above the distant lines.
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
                helper.rotation.set(Math.PI/2 - Math.atan2(4*lift*(1-2*f)-ground,Math.hypot(tx-start,tz-sz)),Math.atan2(tx-start,tz-sz),0,'YXZ');
                helper.scale.set(.055,modern ? 5.2 : .3,.055);
                helper.updateMatrix();
                lines.setMatrixAt(n,helper.matrix);
                lines.setColorAt(n++,glow.set(i%2 ? '#ffc259' : '#fff3b1'));
            }
            if (i < 9) {
                const age = (t * .24 + i * .321) % 1;
                helper.position.set(start + age * 10,ground + 2.1 + age*6,sz - 1 + age*4);
                helper.quaternion.copy(camera.quaternion);
                helper.scale.set(7+age*19,3+age*9,1).multiplyScalar(Math.sin(Math.PI*age));
                helper.updateMatrix();
                dust.setMatrixAt(m++,helper.matrix);
            }
        }
        dust.count=m;
        lines.count=n;
        dust.instanceMatrix.needsUpdate=lines.instanceMatrix.needsUpdate=true;
        if (lines.instanceColor) lines.instanceColor.needsUpdate=true;
    });
    return <>
        <instancedMesh frustumCulled={false} ref={trails} args={[undefined,undefined,128]}>
            <boxGeometry /><meshBasicMaterial toneMapped={false}/>
        </instancedMesh>
        <instancedMesh frustumCulled={false} ref={smoke} args={[undefined,undefined,9]}>
            <planeGeometry /><meshBasicMaterial map={softSprite()} color={modern ? '#685c50' : '#f3eddb'} transparent opacity={.44} depthWrite={false}/>
        </instancedMesh>
    </>;
}

export function FieldDetails({ sim, reduced, compact }: {sim: BattleState; reduced: boolean; compact: boolean}) {
    const {id, era} = sim.config;
    const { pieces, rocks, tufts } = useMemo(() => works(id,sim.deployment!), [id,sim]);
    return <>
        {landforms[id] && <Crests id={id} compact={compact} />}
        {rocks.length > 0 && <Scatter items={rocks} shape="boulder" />}
        {tufts.length > 0 && <Scatter items={tufts} shape="tuft" />}
        {pieces.length > 0 && <InstancedBoxes items={pieces} shadow />}
        {id === 'gates-of-europe' && <Elephants sim={sim} side="player" />}
        {!reduced && (era === 'musket' || era === 'modern' || era === 'ww2') && <Salvos sim={sim}/>}
    </>;
}
