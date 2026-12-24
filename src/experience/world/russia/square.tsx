import { LikenessHead } from '../likeness/Head';
import { useLikeness } from '../likeness/useLikeness';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { geometryBuilder, palette as p, seeded, type Builder } from './geometry';
import { ContactPatches } from './grounding';
import { Scenery } from './materials';
import { monument, streetProps } from './props';
import { Surface } from './surfaces';

function cityWindow(b: Builder, x: number, y: number, z: number, height: number, lit: boolean, ornate: boolean) {
    const { box, profile } = b;
    box(p.shadow, [1.45,height,.12], [x,y,z]);
    box(lit ? '#bb8758' : p.glass, [1.13,height - .29,.09], [x,y,z + .07], undefined, lit ? 'lit' : 'polished');
    for (const side of [-1,1]) box(p.trim, [.13,height,.19], [x + side * .7,y,z + .065]);
    for (const row of [-.47,0,.46]) box(p.trim, [1.31,.095,.15], [x,y + height * row,z + .14]);
    box(p.trim, [.071,height * .87,.085], [x,y,z + .13]);
    box(p.granite, [1.59,.13,.35], [x,y - height / 2,z + .17]);
    box('#b6a68a', [1.58,.13,.27], [x,y + height / 2,z + .15]);
    if (ornate) profile(p.trim, [[-.88,0],[0,.39],[.88,0]], .13, [x,y + height / 2 + .055,z + .1]);
}

function civicWing(b: Builder, center: number, width: number, depth: number, height: number, swatch: string, dusk: boolean) {
    const { box, column, profile } = b;
    const back = -32, front = back + depth / 2;
    box(swatch, [width,height,depth], [center,height / 2,back]);
    for (const [y, trimHeight, lip, color] of [[.45,.9,.56,p.granite],[2.9,.12,.11,p.shadow],[4.95,.33,.25,p.trim],[9.05,.23,.24,p.trim],[height - .81,.27,.48,p.trim],[height - .36,.4,.71,p.trim]] as const) {
        box(color, [width + lip,trimHeight,depth + lip], [center,y,back]);
    }
    for (let course = 0; course < 8; course++) {
        box('#8f775d', [width,.032,.03], [center,.97 + course * .46,front + .018]);
    }
    profile(p.slate, [[-width / 2 - .47,0],[-width * .46,1.72],[width * .46,1.72],[width / 2 + .47,0]], depth + .86,
        [center,height,back - depth / 2 - .43]);
    box(p.snow, [width * .92,.093,depth * .87], [center,height + 1.76,back - .34]);
    for (let k = 0; k < 6; k++) {
        const x = center + width * (.15 * k - .38);
        box(k % 2 ? '#c8d4de' : p.powder, [width * .12,.1,.42 + k % 3 * .23], [x,height + .165,front + .25]);
    }
    for (let bay = 0; bay < 11; bay++) {
        const x = center + (bay - 5) * width / 12;
        if (Math.abs(bay - 5) <= 1) continue;
        cityWindow(b,x,2.8,front+.068,1.85,dusk && bay % 3 === 0,false);
        cityWindow(b,x,6.94,front+.068,2.8,dusk && bay % 4 === 1,true);
        cityWindow(b,x,height - 2.25,front+.068,1.94,dusk && bay % 4 === 2,false);
        if (bay % 2 === 1) box('#a18b70', [.23,height - 5.26,.23], [x + width / 24,(height + 4.4) / 2,front + .03]);
    }
    const portico = width * .27;
    box('#7c6e5f',[portico,8.85,.56],[center,4.68,front+.22]);
    box('#2f3538',[2.08,3.62,.57],[center,2.51,front+.55]);
    box('#57483d',[1.81,3.35,.61],[center,2.48,front+.62]);
    box(dusk ? '#ce9257' : '#69838d',[1.46,.57,.64],[center,3.55,front+.69],undefined,dusk ? 'lit' : 'polished');
    for (const side of [-1,1]) cityWindow(b,center+side*2.75,6.3,front+.66,2.51,dusk,true);
    cityWindow(b,center,6.3,front+.66,2.87,dusk,true);
    for (const i of [-1.5,-.5,.5,1.5]) {
        const x = center + i * (portico / 3.25), z = front + 1.45;
        box(p.trim,[.84,.25,.84],[x,.81,z]);
        column('#c3b393',.27,.32,7.38,[x,4.61,z],14);
        for (const y of [1.08,8.33]) column(p.trim,.37,.38,.18,[x,y,z],14);
        box(p.trim,[.76,.2,.69],[x,8.49,z]);
    }
    box(p.trim,[portico + .63,.59,2.1],[center,8.89,front + .85]);
    profile(p.trim,[[-portico*.55,0],[0,2.03],[portico*.55,0]],.48,[center,9.12,front+1.46]);
    profile('#827662',[[-portico*.44,.18],[0,1.64],[portico*.44,.18]],.075,[center,9.12,front+1.95]);
    for (let step = 0; step < 3; step++) box(p.granite,[portico + .9,.18,1.7],[center,.23 + step*.16,front + 2.06 - step*.28]);
    for(const dx of [-width*.29,width*.31]) {
        box(p.red,[.94,2,1.15],[center+dx,height+1.75,back-1]);
        box(p.snow,[1.16,.16,1.32],[center+dx,height+2.83,back-1]);
    }
}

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
    const { box, oval, beam } = b;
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
    for (let i=0;i<390;i++){
        const z=-30+Math.floor(i/9)*1.34;
        const x=(i%9-4)*.78 + Math.sin(z*.12)*1.52 + (Math.floor(i/9)%2)*.31;
        if (random() < .19 + Math.abs(i%9-4)*.145) continue;
        box(['#a1a9ac','#b9c2c4','#89959c','#b0b9be'][i%4],[.67+random()*.05,.043,1.12],[x,.243,z],[0,random()*.18,0]);
    }
    for (let i=0;i<320;i++) {
        const x=(random()-.5)*109, z=(random()-.51)*80;
        const hue = i % 5 === 0 ? '#b9c8d4' : i % 3 === 0 ? '#dce7ee' : '#d4e0e8';
        const drift = new THREE.CircleGeometry(1, 7).scale(.28 + random() * 2, .11 + random() * .81, 1);
        b.add(drift,hue,[x,.229,z],[-Math.PI / 2,0,(random()-.5)*.8]);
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
    civicWing(b,-44,35,16,13.6,'#b89973',dusk);
    civicWing(b,47,42,17.5,15.3,'#a38562',dusk);
    embankment(b);
    monument(b);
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
    [-44,.271,-23,19,3.1], [47,.271,-22.5,21,3.3],
    ...[[-28,-16],[-7,-20],[15,-20],[31,-12],[-13,16],[7,20],[25,13]]
        .map(([x,z]): [number,number,number,number,number] => [x,.255,z,1.15,.85]),
];

function MonumentRiderHead() {
    const profile = useLikeness('peter-the-great');
    return <group position={[-17.25, 8.65, -7.96]} rotation={[.045, 1.09, -.075]} scale={.78}>
        <LikenessHead profile={profile} bronze="#678e79" />
    </group>;
}

export function SquareSet({ dusk, deserted }: { dusk: boolean; deserted: boolean }) {
    const architecture = useMemo(() => () => buildArchitecture(dusk), [dusk]);
    const skyline = useMemo(() => () => buildRiverCity(dusk), [dusk]);
    const fogColor = deserted ? '#77859b' : dusk ? '#a6a1a7' : '#a8b7c7';
    const scene = useThree(state => state.scene);
    useLayoutEffect(() => {
        const original = scene.fog;
        const haze = new THREE.Fog(fogColor, 34, 205);
        scene.fog = haze;
        return () => { if (scene.fog === haze) scene.fog = original; };
    }, [fogColor, scene]);
    return <>
        <Surface kind="snow" width={170} depth={113} position={[0,.205,16]} repeat={[12,12]} />
        <Surface kind="ice" width={320} depth={35} position={[0,.197,-59]} repeat={[22,4]} />
        <Scenery build={architecture} castShadow />
        <MonumentRiderHead />
        <Scenery build={skyline} />
        <Scenery build={buildGround} />
        <ContactPatches patches={squareContacts} strength={.35} />
        <FallingSnow dusk={dusk} />
        {dusk && <>
            <hemisphereLight args={[deserted ? '#9fb7d8' : '#ced8ef', '#6b5b65', deserted ? .38 : .54]} />
            <pointLight position={[-13,4.93,16]} color="#ffab57" intensity={39} distance={17} decay={2} />
            <pointLight position={[7,4.93,20]} color="#ffb26e" intensity={46} distance={21} decay={2} />
            <pointLight position={[-7,4.93,-20]} color="#ffae64" intensity={40} distance={16} decay={2} />
        </>}
        <pointLight position={[-19,2.9,22.5]} color="#ffd2a3" intensity={dusk ? 31 : 16} distance={13} decay={2} />
    </>;
}
