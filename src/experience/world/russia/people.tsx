import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../../types';
import { geometryBuilder, palette as p, seeded, type Builder } from './geometry';
import { WorldMaterial } from './materials';

type Costume = 'rebel' | 'loyal' | 'courier' | 'delegate';
const costumes = {
    rebel: { coat: '#334c40', skirt: '#263a32', collar: '#9e4144', sash: '#d7caba', pants: '#556068', hat: '#22282c', hair: '#2f2420' },
    loyal: { coat: '#293745', skirt: '#293542', collar: '#903232', sash: '#d7bc78', pants: '#333f4f', hat: '#201f25', hair: '#573831' },
    courier: { coat: '#60413a', skirt: '#543832', collar: '#c69b68', sash: '#a17d57', pants: '#42434d', hat: '#483229', hair: '#513b2c' },
    delegate: { coat: '#394b58', skirt: '#273540', collar: '#977554', sash: '#d0c1a6', pants: '#465157', hat: '#392b27', hair: '#5a4740' },
};

function leg(b: Builder, color: string, side: number, x = 0, y = 0) {
    b.beam(color,[x,y,0],[x+side*.015,y-.92,.023],.142,.126);
    b.beam('#292c30',[x+side*.015,y-.90,.025],[x+side*.029,y-1.33,.065],.139,.126);
    b.oval('#25282a',[.167,.11,.235],[x+side*.032,y-1.335,.12]);
}

function body(b: Builder, costume: Costume, variant: number, arms: boolean, legs = true) {
    const { oval, column, box, beam } = b;
    const c = costumes[costume];
    const skin = ['#bd8d71','#c69b80','#a87861','#cba68e'][variant % 4];
    const fur = costume === 'courier';
    const officer = costume === 'loyal' || (costume === 'rebel' && variant === 2);
    column(c.skirt,.365,.492,1.18,[0,1.54,0],10);
    oval(c.coat,[.49,.68,.282],[0,2.27,.005]);
    column(c.collar,.185,.232,.22,[0,2.89,.028],10);
    if (fur) oval('#95725d',[.34,.17,.29],[0,2.91,.18]);
    for(const side of [-1,1]){
        if (legs) leg(b,c.pants,side,side*.182,1.45);
        if (officer) oval(c.sash,[.18,.075,.2],[side*.43,2.64,.013]);
        if (arms) {
            beam(c.coat,[side*.431,2.58,0],[side*.55,2.13,.065],.155,.113);
            beam(c.coat,[side*.55,2.13,.065],[side*.44,1.81,.27],.115,.091);
            beam(c.collar,[side*.48,1.95,.20],[side*.449,1.85,.254],.109,.103);
            oval(skin,[.102,.135,.09],[side*.43,1.75,.31]);
        }
        for (const step of [0,1,2,3]) oval(p.gold,[.034,.034,.02],[side*.12,2.61-step*.15,.252+Math.sin(step)*.026]);
    }
    box('#303034',[.74,.128,.17],[0,2.02,.235]);
    box(c.sash,[.155,.126,.051],[.05,2.019,.337]);
    if (costume !== 'delegate') {
        if (fur) {
            box('#3c2926',[.50,.49,.22],[-.37,1.73,.13],[0,0,-.09]);
            box('#9c744d',[.5,.19,.04],[-.37,1.87,.266],[0,0,-.09]);
        }
        box(c.sash,[.123,.846,.037],[0,2.409,.278],[0,0,.57]);
    }
    oval(skin,[.219,.286,.21],[0,3.16,.058]);
    oval(c.hair,[.224,.207,.216],[0,3.23,-.027]);
    oval(skin,[.202,.22,.155],[0,3.143,.147]);
    for (const side of [-1,1]){
        oval(skin,[.057,.087,.067],[side*.208,3.17,.064]);
        oval('#473632',[.034,.015,.012],[side*.077,3.181,.291]);
        oval(c.hair,[.04,.12,.045],[side*.178,3.15,.18]);
    }
    oval(skin,[.056,.081,.053],[0,3.13,.298]);
    oval('#80574b',[.075,.019,.019],[0,3.061,.274]);
    if(variant%3===1) oval(c.hair,[.10,.037,.022],[0,3.085,.285]);
    if (costume === 'delegate') {
        oval(c.hair,[.229,.17,.222],[0,3.35,.022],[0,0,.32]);
        return;
    }
    if (fur) {
        column(c.hat,.23,.29,.26,[0,3.431,.025],12);
        oval('#655045',[.25,.19,.29],[0,3.53,.001]);
        return;
    }
    column(c.hat,.271,.206,.43,[0,3.53,.023],12);
    column(c.hat,.276,.279,.072,[0,3.766,.023],12);
    oval('#27292c',[.246,.041,.185],[0,3.315,.2],[.12,0,0]);
    oval(c.sash,[.086,.099,.031],[0,3.552,.26]);
    oval(c.collar,[.036,.056,.023],[0,3.56,.287]);
    if(officer) oval('#a84a45',[.083,.14,.078],[0,3.858,.065],[0,0,-.22]);
}

function makeSoldier(costume: Costume, variant: number) {
    const b = geometryBuilder();
    body(b, costume, variant, true, false);
    if (variant < 2) {
        b.box('#4c3b35',[.32,.51,.16],[.3,1.9,-.235],[0,0,.11]);
        b.box('#a3947d',[.067,.42,.201],[.31,1.92,-.253],[0,0,.11]);
    }
    return b.build()[0].geometry;
}

type SquareAction = 'gathered' | 'truce';

function Standard({ position, side, planted }: { position: Vec3; side: -1 | 1; planted: boolean }) {
    const cloth = useRef<THREE.Mesh<THREE.PlaneGeometry>>(null);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const geometry = useMemo(() => {
        const geometry = new THREE.PlaneGeometry(2.12, 1.29, 24, 12);
        const positions = geometry.attributes.position;
        const color = new THREE.Color();
        const colors = new Float32Array(positions.count * 3);
        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i), y = positions.getY(i);
            const crest = Math.abs((x+.21)*.85) + Math.abs(y) < .19;
            const seam = Math.abs(y) > .48 || Math.abs(x) > .88;
            color.set(crest || seam ? (side === -1 ? '#d3ae6b' : '#98634a') : (side === -1 ? '#754046' : '#bfa46b'));
            color.toArray(colors, i * 3);
        }
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        return geometry;
    }, [side]);
    useEffect(() => () => geometry.dispose(), [geometry]);
    useFrame(({ clock }) => {
        if (!cloth.current || reduced) return;
        const positions = cloth.current.geometry.attributes.position;
        const time = clock.getElapsedTime();
        for (let i=0;i<positions.count;i++){
            const x=positions.getX(i)+1.06;
            positions.setZ(i, x * .25 * Math.sin(time * 3.1 - x * 2.1 + positions.getY(i)));
        }
        positions.needsUpdate = true;
    });
    return <group position={position} rotation={[0,.2 * side,planted ? .1 * side : 0]}>
        <mesh position={[0,2.62,0]}><cylinderGeometry args={[.045,.055,5.02,8]} /><meshStandardMaterial color={p.oak} /></mesh>
        <mesh position={[0,5.2,0]}><octahedronGeometry args={[.15]} /><meshStandardMaterial color={p.gold} metalness={.5} roughness={.42} /></mesh>
        <mesh ref={cloth} position={[1.067,4.27,.022]} geometry={geometry}>
            <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={.92} />
        </mesh>
    </group>;
}

function RegimentColumns({ side, variant, action, beatId }: { side: -1 | 1; variant: number; action: SquareAction; beatId: string | null }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const limbs = useRef<(THREE.InstancedMesh | null)[]>([]);
    const progress = useRef({ action, beatId, time: 0 });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const costume = side < 0 ? 'rebel' : 'loyal';
    const geometry = useMemo(() => makeSoldier(costume, variant), [costume, variant]);
    const boots = useMemo(() => [-1,1].map(side => {
        const builder = geometryBuilder();
        leg(builder,costumes[costume].pants,side);
        return builder.build()[0].geometry;
    }), [costume]);
    const placements = useMemo(() => {
        const random = seeded(521 + variant * 11 + side * 883);
        const rows = window.innerWidth < 768 ? 5 : 10;
        return Array.from({ length: rows * 4 }, (_, index) => {
            const i = index * 3 + variant;
            const file = Math.floor(i / 12);
            const rank = i % 12;
            return {
                x: side * (9.6 + file * 1.53) + (random()-.5)*.5,
                z: -6.4 + rank * 1.24 + (file > 3 ? 3.4 : 0) + (random()-.5)*.56,
                height: .85 + random()*.19,
                angle: -side*(.72 + random()*.51),
                phase: random()*Math.PI*2,
            };
        });
    },[side,variant]);
    const pose = useMemo(() => new THREE.Object3D(), []);
    const stride = useMemo(() => new THREE.Object3D(), []);
    const matrix = useMemo(() => new THREE.Matrix4(), []);
    useEffect(() => () => geometry.dispose(), [geometry]);
    useEffect(() => () => boots.forEach(boot => boot.dispose()), [boots]);
    useFrame((_,delta) => {
        if (!ref.current) return;
        if (progress.current.action !== action || progress.current.beatId !== beatId && beatId !== 'ending') {
            progress.current = { action, beatId, time: 0 };
        }
        const timer = progress.current;
        timer.time += Math.min(delta,.25);
        const retreat = action === 'truce';
        const time = reduced ? 0 : timer.time;
        for (const [i,a] of placements.entries()){
            const lag=Math.max(0,time - i*.16 - variant*.27);
            const distance = retreat ? reduced ? 13 : Math.min(23,lag*2.16) : 0;
            const walking = retreat && distance > .01 && distance < 23;
            const motion = a.phase + lag * 9;
            pose.position.set(a.x + side*distance,.23 + (walking ? Math.max(0,Math.sin(motion))*.16 : 0),a.z - distance*(side===-1?.35:.26));
            const withdrawalAngle = (Math.PI / 2 + .28) * side;
            const turn = retreat ? THREE.MathUtils.lerp(a.angle, withdrawalAngle, reduced ? 1 : Math.min(1, lag * 2)) : a.angle;
            pose.rotation.set(walking ? Math.sin(motion)*.048 : 0, turn, walking ? Math.cos(motion)*.035 : Math.sin(time*1.15+a.phase)*.018);
            pose.scale.setScalar(a.height);
            pose.updateMatrix();
            ref.current.setMatrixAt(i,pose.matrix);
            for (const [index, mesh] of limbs.current.entries()) {
                if (!mesh) continue;
                const legSide = index === 0 ? -1 : 1;
                stride.position.set(legSide*.182,1.45,0);
                stride.rotation.x = walking ? legSide * Math.sin(motion) * .38 : 0;
                stride.updateMatrix();
                mesh.setMatrixAt(i,matrix.multiplyMatrices(pose.matrix,stride.matrix));
                mesh.instanceMatrix.needsUpdate = true;
            }
        }
        ref.current.instanceMatrix.needsUpdate = true;
    });
    return <>
        <instancedMesh ref={ref} args={[geometry, undefined, placements.length]} castShadow receiveShadow frustumCulled={false}>
            <WorldMaterial finish="matte" />
        </instancedMesh>
        {boots.map((boot, index) => <instancedMesh key={index} ref={mesh => { limbs.current[index] = mesh; }}
            args={[boot, undefined, placements.length]} receiveShadow frustumCulled={false}>
            <WorldMaterial finish="matte" />
        </instancedMesh>)}
    </>;
}

export function Regiments({ action, beatId }: { action: SquareAction; beatId: string | null }) {
    const banners = useRef<THREE.Group>(null);
    const elapsed = useRef(0);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    useFrame((_, dt) => {
        if (!banners.current) return;
        elapsed.current += Math.min(dt,.25);
        const progress = reduced ? 13 : Math.min(23,Math.max(0,elapsed.current-.65)*2.16);
        for (const [i, flag] of banners.current.children.entries()) {
            const side = i===0?-1:1;
            flag.position.x = side * (9.2 + (action==='truce'?progress:0));
            flag.position.z = 4.8 - (action==='truce'?progress*.32:0);
        }
    });
    return <>
        {([-1,1] as const).flatMap(side=>[0,1,2].map(variant=><RegimentColumns key={`${side}:${variant}`} side={side} variant={variant} action={action} beatId={beatId} />))}
        <group ref={banners} key={action}>
            <Standard side={-1} position={[-9.2,.21,4.8]} planted={action==='gathered'} />
            <Standard side={1} position={[9.2,.21,4.8]} planted={action==='gathered'} />
        </group>
    </>;
}

export function Person({ position, costume, variant = 0, angle = 0, pose = 'idle', moving = false }: {
    position: Vec3; costume: Costume; variant?: number; angle?: number;
    pose?: 'idle' | 'sign' | 'agree' | 'talk'; moving?: boolean;
}) {
    const root = useRef<THREE.Group>(null);
    const gaze = useRef<THREE.Group>(null);
    const hand = useRef<THREE.Group>(null);
    const moment = useRef(0);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const geometry = useMemo(() => {
        const b = geometryBuilder();
        body(b,costume,variant,false,false);
        const legs=[-1,1].map(side=>{const shape=geometryBuilder();leg(shape,costumes[costume].pants,side);return shape.build()[0].geometry});
        const skin = ['#bd8d71','#c69b80','#a87861','#cba68e'][variant%4];
        const arms = [-1,1].map(side=>{
            const arm = geometryBuilder();
            const signing = side === 1 && pose === 'sign';
            const speaking = side === 1 && pose === 'talk';
            const reaching = signing || speaking;
            const elbow: Vec3 = [side * .13, signing ? .11 : -.36, reaching ? .31 : .034];
            const wrist: Vec3 = [
                side * (reaching ? -.105 : .104),
                signing ? .006 : speaking ? .02 : -.85,
                signing ? .98 : speaking ? .73 : .13,
            ];
            arm.beam(costumes[costume].coat,[0,0,0],elbow,.156,.124);
            arm.beam(costumes[costume].coat,elbow,wrist,.124,.095);
            arm.oval(costumes[costume].collar,[.109,.102,.14],wrist);
            arm.oval(skin,[.104,.087,.095],[wrist[0],wrist[1]-(reaching?.011:.137),wrist[2]+(reaching?.13:.01)]);
            if(signing){
                arm.beam('#ead8ae',[wrist[0]+.055,wrist[1]+.47,wrist[2]-.25],[wrist[0],wrist[1]-.10,wrist[2]+.36],.034,.011);
                arm.oval('#ceb991',[.089,.26,.027],[wrist[0]+.038,wrist[1]+.31,wrist[2]-.15],[-.59,0,-.16]);
            }
            return arm.build()[0].geometry;
        });
        return { torso:b.build()[0].geometry, arms,legs };
    },[costume,variant,pose]);
    useEffect(()=>()=>{ geometry.torso.dispose();geometry.legs.forEach(l=>l.dispose());geometry.arms.forEach(arm=>arm.dispose()); },[geometry]);
    useFrame((_,dt)=>{
        if(!root.current || !gaze.current || !hand.current || reduced) return;
        moment.current += Math.min(dt,.25);
        const time = moment.current;
        const breath = Math.sin(time*1.74+variant);
        if (moving) {
            const walk = Math.min(1,time/5.5);
            root.current.position.x = position[0] + walk*5.4;
            root.current.position.z = position[2] - walk*2.2;
            for(let i=0;i<2;i++){
                const limb=root.current.children[i];
                const swing=walk<1?Math.sin(time*4.18+i*Math.PI)*.196:0;
                limb.rotation.x=swing;
                limb.position.y=1.45*Math.cos(swing)+(walk<1?Math.max(0,Math.cos(time*4.18+i*Math.PI))*.068:0);
            }
            root.current.rotation.z = walk < 1 ? Math.sin(time*7)*.025 : 0;
        }
        gaze.current.rotation.y = breath*.026 + (pose==='talk' ? Math.sin(time*1.35)*.10 : 0);
        gaze.current.rotation.x = pose==='sign' ? .082 + breath*.016 : pose==='agree' ? Math.max(0, Math.sin((time-1.2)*2))*.047 : breath*.014;
        hand.current.rotation.x = pose==='sign' ? Math.sin(time*4.5)*.068 : breath*(pose==='talk' ? .12 : .03);
        hand.current.rotation.y = pose==='sign' ? Math.sin(time*3)*.12 : pose==='talk' ? breath*.11 : 0;
    });
    return <group ref={root} position={position} rotation={[0,angle,0]}>
        {geometry.legs.map((l,i)=><mesh key={i} geometry={l} position={[i?.182:-.182,1.45,0]} castShadow><WorldMaterial finish="matte"/></mesh>)}
        <group ref={gaze}>
            <mesh geometry={geometry.torso} castShadow><WorldMaterial finish="matte" /></mesh>
            {geometry.arms.map((arm,i)=><group ref={i===1?hand:undefined} key={i} position={[i===0?-.416:.416,2.57,.025]}>
                <mesh geometry={arm} castShadow><WorldMaterial finish="matte" /></mesh>
            </group>)}
        </group>
    </group>;
}
