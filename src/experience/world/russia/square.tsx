import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { geometryBuilder, palette as p, seeded, type Builder } from './geometry';
import { ContactPatches } from './grounding';
import { Scenery } from './materials';
import { Building } from '../Building';
import { canvasTexture } from '../textures';
import { buildAdmiralty, buildSenate, buildSite } from './civic';
import { battalions, GENERAL, HOLLOW, hollowSquare, METRE, SITE } from './drill';
import { Horseman } from './horseman';
import { streetProps } from './props';
import { Surface } from './surfaces';

function riverCity(b: Builder, dusk: boolean) {
    const { box, profile, column, oval } = b;
    const random = seeded(618);
    const facades = ['#9b8e87','#b0a496','#ac8b75','#a79c82','#858f91','#b49b8d'];
    let edge = -162;
    for (let n = 0; n < 27; n++) {
        const width = 8 + random() * 8, height = 6.5 + random() * 8, depth = 6.8 + random() * 5;
        const x = edge + width / 2;
        edge += width + .36 + random() * 1.2;
        const z = -77 - random() * 4;
        box(facades[n % facades.length],[width,height,depth],[x,height/2,z-depth/2]);
        box('#bbb5a7',[width+.4,.33,depth+.52],[x,height-.03,z-depth/2]);
        if (n % 4 === 0) {
            profile('#5a6572',[[-width*.5,0],[0,2.47],[width*.5,0]],depth+.3,[x,height,z-depth]);
            profile('#bec9d3',[[-width*.51,.02],[0,2.63],[width*.51,.02],[width*.47,.02],[0,2.54],[-width*.47,.02]],depth+.41,[x,height,z-depth-.05]);
        } else {
            const ridge = 1.34 + random()*1.42;
            profile('#69747e',[[-width*.52,0],[-width*.39,ridge],[width*.36,ridge],[width*.52,0]],depth+.45,[x,height,z-depth]);
            box('#d2dce1',[width*.71,.12,depth*.94],[x,height+ridge+.045,z-depth*.52]);
        }
        box('#687075',[.59,1.59,.79],[x+width*.22,height+2.11,z-2.8]);
        const windows = Math.floor(width / 2.15);
        for (let floor = 0; floor < Math.floor((height - .6) / 2.65); floor++) for (let i = 0; i < windows; i++) {
            const wx = x + (i - (windows - 1)/2)*width/(windows + .63);
            const y = 1.72 + floor * 2.65;
            const light = dusk && random() > .67;
            box('#bfb4a4',[.93,1.24,.15],[wx,y,z+.05]);
            box(light ? '#bb8255' : '#516577',[.67,1.02,.12],[wx,y,z+.15],undefined,light?'lit':undefined);
        }
    }
    // The central spire is set close enough to read behind the two formations.
    const x = 3, z = -89;
    box('#b6a184',[29,10.3,14],[x,5.15,z]);
    box(p.trim,[29.8,.4,14.7],[x,10.35,z]);
    box('#8a8274',[8.9,9.7,9.3],[x,14.85,z]);
    box(p.trim,[9.36,.46,9.62],[x,19.47,z]);
    for (const dx of [-3.7,3.7]) column(p.trim,.19,.24,8.17,[x+dx,14.52,z+4.84]);
    box('#4c5862',[2.14,4.17,.22],[x,14.4,z+4.72]);
    oval('#cbbb96',[1.01,1.01,.1],[x,16.4,z+4.89]);
    b.beam('#515761',[x,16.4,z+5],[x+.45,16.81,z+5],.037);
    b.beam('#515761',[x,16.4,z+5],[x-.11,17.01,z+5],.032);
    column('#aaa389',2.52,3.42,2.42,[x,20.86,z],8);
    column('#a89772',2.01,2.2,3.9,[x,23.87,z],8);
    for (let i = 0; i < 8; i++) {
        const a = Math.PI * i / 4;
        column(p.trim,.12,.16,3.76,[x+2.02*Math.cos(a),23.86,z+2.02*Math.sin(a)],8);
    }
    column(p.gold,1.71,2.42,2.09,[x,26.8,z],8,undefined,'metal');
    column('#d6aa57',.2,1.63,12,[x,33.67,z],8,undefined,'metal');
    column('#e2b96a',.035,.17,1.7,[x,40.28,z],8,undefined,'metal');
    oval('#d7ab5d',[.29,.29,.29],[x,40.88,z],undefined,'metal');
    box('#d8bb7c',[1.22,.08,.061],[x,41.37,z],undefined,'metal');
}

function embankment(b: Builder) {
    const { box, column, beam } = b;
    const random = seeded(84), bankZ = -41;
    box('#737e84',[260,2.8,2.6],[0,-1.11,bankZ]);
    box('#99a6ab',[258,.23,2.9],[0,.21,bankZ]);
    box('#778187',[258,.12,.22],[0,-.53,bankZ - 1.31]);
    for (let x = -116; x < 116; x += 6.8) {
        const height = .99 + random() * .16;
        box('#808d93',[.74,height,.87],[x,.30+height/2,bankZ]);
        box('#a3aeb0',[.95,.17,.97],[x,.37+height,bankZ]);
        box(p.powder,[.77,.09,.89],[x,.47+height,bankZ]);
        for (const y of [.69,1.21]) box(p.iron,[6.07,.043,.061],[x+3.4,y,bankZ]);
        for (let spindle=1;spindle<11;spindle++) {
            const sx = x + .43 + spindle*.54;
            column(p.iron,.024,.032,.65,[sx,.93,bankZ],6);
            if (spindle%3===0) beam('#51616a',[sx-.12,.85,bankZ],[sx+.12,1.1,bankZ],.019);
        }
    }
}

function winterGround(b: Builder) {
    const { oval, beam } = b;
    const random = seeded(1825);
    // Rounded bands break up the straight quay and lead the eye across the ice.
    for (let i=0;i<80;i++){
        const x=(random()-.5)*287, z=-43 - random()*30;
        oval(i%4===0?'#bbcdd9':'#a8becb',[1+random()*9,.008,.05+random()*1.3],[x,.202,z],[0,random()*.3,0]);
    }
    for (let i=0;i<33;i++){
        let x = (random()-.5)*235, z=-43-random()*27;
        for(let segment=0;segment<6;segment++){
            const nx=x+1.8+random()*5, nz=z+(random()-.46)*2.7;
            beam(i%3===0?'#dfebef':'#6c92a8',[x,.222,z],[nx,.222,nz],.023+random()*.029);
            if(segment%2===0) beam('#a5beca',[x,.228,z],[x-1.2,.228,z+(random()-.5)*3.9],.017);
            x=nx;z=nz;
        }
    }
    // banks of swept snow along the quay, the walls and the edges of the square
    for (let i=0;i<120;i++) {
        const quay = i % 2 === 0, x = quay ? (i-60)*1.9 : (i % 4 === 1 ? -31 : 31) + (random()-.5)*6, z = quay ? -37.4 + random()*1.6 : -18 + random()*56;
        b.add(new THREE.SphereGeometry(1, 12, 6).scale(1.5+random()*1.9, .34+random()*.52, .9+random()*1.1), i % 3 ? '#e6eef5' : '#d9e4ed', [x,.1,z], [0,random()*3,0]);
    }
    for (const [sx,sz,stepX,stepZ,total] of [[-18,23,.51,-.51,30],[1,20,-.23,-.73,32],[-8,5,-.73,-.24,22],[8,5,.69,-.32,24],[14.5,12.8,-.63,-.31,15]]) {
        for(let i=0;i<total;i++){
            const left=i%2 ? -.21 : .21;
            const x=sx+stepX*i+left,z=sz+stepZ*i;
            oval('#aebcc7',[.11,.009,.225],[x,.236,z],[0,Math.atan2(stepX,stepZ)+left*.66,0]);
        }
    }
}

function buildArchitecture(dusk: boolean) {
    const b = geometryBuilder();
    embankment(b);
    streetProps(b,dusk);
    return b.build();
}


function buildRiverCity(dusk: boolean) {
    const b = geometryBuilder();
    riverCity(b, dusk);
    return b.build();
}

function buildGround() {
    const b = geometryBuilder();
    winterGround(b);
    return b.build();
}

function FallingSnow({ dusk }: { dusk: boolean }) {
    const points = useRef<THREE.Points>(null);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const geometry = useMemo(() => {
        const random = seeded(95);
        const values = new Float32Array(520 * 3);
        for (let i = 0; i < values.length; i += 3) {
            values[i] = random() * 123 - 61;
            values[i + 1] = random() * 32;
            values[i + 2] = random() * 86 - 47;
        }
        return new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(values, 3));
    }, []);
    const flake = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 32;
        const context = canvas.getContext('2d');
        if (context) {
            const falloff = context.createRadialGradient(16, 16, 2, 16, 16, 16);
            falloff.addColorStop(0, '#fff');
            falloff.addColorStop(.34, '#ffffffe0');
            falloff.addColorStop(1, '#ffffff00');
            context.fillStyle = falloff;
            context.fillRect(0, 0, 32, 32);
        }
        return new THREE.CanvasTexture(canvas);
    }, []);
    useEffect(() => () => { geometry.dispose(); flake.dispose(); }, [geometry, flake]);
    useFrame((_, delta) => {
        if (!points.current || reduced) return;
        const dt = Math.min(delta, .05);
        const positions = geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            positions.setX(i, positions.getX(i) > 62 ? -62 : positions.getX(i) + dt * (.62 + i % 7 * .13));
            const y = positions.getY(i) - dt * (1.21 + i % 5 * .35);
            positions.setY(i, y < .12 ? 32 : y);
        }
        positions.needsUpdate = true;
    });
    return <points ref={points} geometry={geometry} frustumCulled={false}>
        <pointsMaterial map={flake} color={dusk ? '#dbe9f6' : '#f8fcff'} size={.24} sizeAttenuation transparent opacity={.86} alphaTest={.055} depthWrite={false} />
    </points>;
}

const squareContacts: [number,number,number,number,number][] = [
    [-18,.273,-8,7.5,5.6], [-19,.266,19,5.8,5.1], [14.5,.262,12.2,4.6,2.4], [1,.268,18,2.9,1.95],
        ...[[-28,-16],[-7,-20],[15,-20],[31,-12],[-13,16],[14.4,21],[25,13]]
        .map(([x,z]): [number,number,number,number,number] => [x,.255,z,1.15,.85]),
];

/** Snow that six thousand boots, horses, sledges and gun wheels have been over since the morning. */
const TROD = { w: 84, d: 66, x: 0, z: 4 };
function trodden() {
    return canvasTexture('senate-trodden', 2048, (ctx, size) => {
        const random = seeded(14), kx = size / TROD.w, kz = size / TROD.d;
        const put = (x: number, z: number) => [(x - TROD.x + TROD.w / 2) * kx, (z - TROD.z + TROD.d / 2) * kz] as const;
        const stain = (x: number, z: number, r: number, tone: string) => {
            const [u, v] = put(x, z), g = ctx.createRadialGradient(u, v, 0, u, v, r * kx);
            g.addColorStop(0, tone); g.addColorStop(1, 'rgba(120,135,155,0)'); ctx.fillStyle = g; ctx.fillRect(u - r * kx, v - r * kx, r * 2 * kx, r * 2 * kx);
        };
        const print = (x: number, z: number, turn: number, long: number) => {
            const [u, v] = put(x, z);
            ctx.save(); ctx.translate(u, v); ctx.rotate(turn); ctx.fillStyle = `rgba(${96 + random() * 40 | 0},${112 + random() * 36 | 0},${136 + random() * 34 | 0},${.22 + random() * .26})`;
            ctx.beginPath(); ctx.ellipse(0, 0, kx * .1, kz * long * .5, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(250,253,255,.35)'; ctx.beginPath(); ctx.ellipse(kx * .1, 0, kx * .035, kz * long * .5, 0, 0, 7); ctx.fill(); ctx.restore();
        };
        // dirty, packed snow where the regiments stand and between them
        for (const post of [...hollowSquare(11), ...battalions(12)]) { if (random() > .4) stain(post.x, post.z, 1.5 + random() * 1.6, 'rgba(112,118,128,.2)'); for (let i = 0; i < 9; i++) print(post.x + (random() - .5) * 2, post.z + (random() - .5) * 2, random() * 6, .4); }
        for (let i = 0; i < 90; i++) stain((random() - .5) * 62, -14 + random() * 44, 2 + random() * 5, `rgba(${120 + random() * 24 | 0},${126 + random() * 20 | 0},${136 + random() * 20 | 0},.13)`);
        for (let i = 0; i < 9000; i++) { const x = (random() + random() + random() - 1.5) * 50, z = 5 + (random() + random() - 1) * 30; print(x, z, random() * 6, .34 + random() * .12); }
        // ruts of sledges and of the guns
        ctx.lineCap = 'round';
        for (const [x0, z0, x1, z1, bend] of [[40, -14, 10, 0, 4], [40, -6, 10, 3, 3], [40, 2, 11, 6, 2], [-40, 30, 40, 27, 5], [-40, -16, 40, -19, -3], [14, 13, -30, 33, 4], [20, 34, -6, -30, 3]]) for (const side of [-.75, .75]) {
            const [u0, v0] = put(x0, z0 + side), [u1, v1] = put(x1, z1 + side), [um, vm] = put((x0 + x1) / 2 + side, (z0 + z1) / 2 + bend + side);
            ctx.strokeStyle = 'rgba(98,112,134,.36)'; ctx.lineWidth = kx * .2; ctx.beginPath(); ctx.moveTo(u0, v0); ctx.quadraticCurveTo(um, vm, u1, v1); ctx.stroke();
            ctx.strokeStyle = 'rgba(248,252,255,.4)'; ctx.lineWidth = kx * .07; ctx.beginPath(); ctx.moveTo(u0, v0 + kz * .16); ctx.quadraticCurveTo(um, vm + kz * .16, u1, v1 + kz * .16); ctx.stroke();
        }
        stain(HOLLOW.x, HOLLOW.z, 6, 'rgba(120,124,132,.25)'); stain(GENERAL[0], GENERAL[2], 4, 'rgba(120,128,138,.2)');
        // let the edge fade out
        ctx.globalCompositeOperation = 'destination-in';
        for (const [x0, y0, x1, y1] of [[0, 0, size, 0], [0, 0, 0, size]]) { const g = ctx.createLinearGradient(x0, y0, x1, y1); for (const [k, a] of [[0, 0], [.12, 1], [.88, 1], [1, 0]]) g.addColorStop(k, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, size, size); }
    });
}

/** Holes in the river ice, black water with broken slabs at the edge. */
function buildBrokenIce() {
    const b = geometryBuilder(), random = seeded(26);
    for (const [x, z, r] of [[1, -50, 3], [7, -53, 2.2], [-5, -48, 1.8]]) {
        b.add(new THREE.CircleGeometry(r, 13).scale(1.3, .8, 1), '#16242f', [x, .215, z], [-Math.PI / 2, 0, r], 'polished');
        for (let i = 0; i < 15; i++) { const a = i * .42, d = r * (.92 + random() * .4); b.box(i % 3 ? '#b9d0dd' : '#dfebf2', [.7 + random() * .9, .16, .5 + random() * .6], [x + Math.cos(a) * d * 1.3, .28, z + Math.sin(a) * d * .8], [random() * .4 - .2, random() * 3, random() * .4 - .2]); }
    }
    return b.build();
}

export function SquareSet({ dusk, deserted, broken = false }: { dusk: boolean; deserted: boolean; broken?: boolean }) {
    const architecture = useMemo(() => () => buildArchitecture(dusk), [dusk]);
    const skyline = useMemo(() => () => buildRiverCity(dusk), [dusk]);
    const tracks = useMemo(trodden, []);
    return <>
        <Surface kind="snow" width={170} depth={113} position={[0,.205,16]} repeat={[12,12]} />
        <mesh rotation-x={-Math.PI / 2} position={[TROD.x, .222, TROD.z]} receiveShadow><planeGeometry args={[TROD.w, TROD.d]} /><meshStandardMaterial map={tracks} transparent roughness={.95} depthWrite={false} polygonOffset polygonOffsetFactor={-1} /></mesh>
        <Surface kind="ice" width={320} depth={35} position={[0,.197,-59]} repeat={[22,4]} />
        <Scenery build={architecture} castShadow />
        <Scenery build={skyline} />
        <Scenery build={buildGround} />
        {(broken || deserted) && <Scenery build={buildBrokenIce} />}
        <group position={[-57, .2, -21]} rotation-y={.42} scale={METRE}><Building build={buildSenate} lit={dusk ? .3 : .06} clean /></group>
        <group position={[60, .2, -22]} rotation-y={-.34} scale={METRE}><Building build={buildAdmiralty} lit={dusk ? .3 : .06} clean /></group>
        <group position={SITE.at} rotation-y={SITE.turn} scale={METRE}><Building build={buildSite} lit={0} /></group>
        <Horseman at={[-18, .2, -8]} scale={1.6} />
        <ContactPatches patches={squareContacts} strength={.35} />
        <FallingSnow dusk={dusk} />
        {dusk && <>
            <hemisphereLight args={[deserted ? '#9fb7d8' : '#ced8ef', '#6b5b65', deserted ? .38 : .54]} />
            <pointLight position={[-13,4.93,16]} color="#ffab57" intensity={39} distance={17} decay={2} />
            <pointLight position={[14.4,4.93,21]} color="#ffb26e" intensity={46} distance={21} decay={2} />
            <pointLight position={[-7,4.93,-20]} color="#ffae64" intensity={40} distance={16} decay={2} />
        </>}
        <pointLight position={[-19,2.9,22.5]} color="#ffd2a3" intensity={dusk ? 31 : 16} distance={13} decay={2} />
    </>;
}
