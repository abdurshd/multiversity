import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DetailMesh, type Detail } from './terrain';
import { Plume } from './atmosphere';
import { deckPlanks } from '../textures';
import type { Vec3 } from '../../types';

export function Hull({ length, width, height, color, deckColor = '#655c50', carrier = false }: {
    length: number; width: number; height: number; color: string; deckColor?: string; carrier?: boolean;
}) {
    const hull = useMemo(() => {
        const contour = new THREE.Shape();
        const w = width / 2, l = length / 2;
        contour.moveTo(-w * .7, -l);
        contour.quadraticCurveTo(-w, -l * .72, -w, -l * .33);
        contour.lineTo(-w, l * .6);
        contour.quadraticCurveTo(-w * .86, l * .8, -w * .1, l);
        contour.lineTo(w * .1, l);
        contour.quadraticCurveTo(w * .86, l * .8, w, l * .6);
        contour.lineTo(w, -l * .33);
        contour.quadraticCurveTo(w, -l * .72, w * .7, -l);
        contour.closePath();
        const deck = new THREE.Shape([
            new THREE.Vector2(-w, -.49 * length), new THREE.Vector2(w, -.49 * length),
            new THREE.Vector2(w * 1.2, -.41 * length), new THREE.Vector2(w * 1.2, .36 * length),
            new THREE.Vector2(w * .87, .49 * length), new THREE.Vector2(-w * .87, .49 * length),
            new THREE.Vector2(-w * 1.2, .36 * length), new THREE.Vector2(-w * 1.2, -.41 * length),
        ]);
        const extrude = (shape: THREE.Shape, depth: number) => new THREE.ExtrudeGeometry(shape, {
            depth, bevelEnabled: false, curveSegments: 8,
        }).rotateX(Math.PI / 2);
        return { body: extrude(contour, height), deck: extrude(carrier ? deck : contour, .48) };
    }, [length, width, height, carrier]);
    useEffect(() => () => { hull.body.dispose(); hull.deck.dispose(); }, [hull]);
    const texture = useMemo(deckPlanks, []);
    return (
        <group rotation={[0, Math.PI, 0]}>
            <mesh position={[0, height, 0]} geometry={hull.body} castShadow receiveShadow>
                <meshStandardMaterial color={color} roughness={.73} metalness={.16} userData={{ grain: 'metal' }} />
            </mesh>
            <mesh position={[0, height + .45, 0]} geometry={hull.deck} receiveShadow>
                <meshStandardMaterial color={deckColor} map={texture} roughness={.87} userData={{ grain: 'metal' }} />
            </mesh>
        </group>
    );
}

export function Wake({ position, length, width, angle = 0 }: { position: Vec3; length: number; width: number; angle?: number }) {
    const uniforms = useMemo(() => ({ time: { value: 0 } }), []);
    useFrame(({ clock }) => { uniforms.time.value = clock.elapsedTime; });
    return (
        <group position={position} rotation={[0, angle, 0]}>
            <mesh position={[0, 0, length * .5]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[width, length]} />
                <shaderMaterial uniforms={uniforms} transparent depthWrite={false} vertexShader={`
                    varying vec2 vUv;
                    void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
                `} fragmentShader={`
                    varying vec2 vUv;
                    uniform float time;
                    void main(){
                        float x=abs(vUv.x-.5);
                        float y=1.-vUv.y;
                        float arm=exp(-abs(x-(.045+y*.43))*38.);
                        float core=exp(-x*(19.-y*8.))*.48;
                        float ripple=.6+.25*sin(x*76.+y*53.-time*3.)+.15*sin(y*123.+x*43.-time*2.);
                        float alpha=(arm*.65+core)*ripple*(1.-smoothstep(.42,1.,y))*smoothstep(0.,.09,y);
                        gl_FragColor=vec4(.73,.83,.82,alpha);
                        #include <colorspace_fragment>
                    }
                `} />
            </mesh>
        </group>
    );
}

export function CarrierIsland({ position, low = false }: { position: Vec3; low?: boolean }) {
    const parts = useMemo<Detail[]>(() => {
        const result: Detail[] = [
            [[0, 2.6, 0], [5, 5.2, 20], '#535e66'],
            [[0, 5.7, 3], [5.6, 1.3, 12], '#76848b'],
            [[0, 7.4, 3.6], [4.7, 2.8, 8.2], '#7d8a8c'],
            [[0, 8.95, 3.8], [5.2, .42, 9.2], '#444e54'],
            [[0, 7, -5.2], [4, 9, 6.2], '#687379'],
            [[0, 11.7, -5.2], [4.4, .85, 6.6], '#303b41'],
            [[0, 13.8, 4], [.44, 9.4, .44], '#38434a'],
            [[0, 13, 4], [7.4, .22, .25], '#38434a'],
            [[0, 17.6, 4], [5.8, .17, .2], '#525b55'],
            [[0, 18.6, 4], [5.8, .17, .2], '#525b55'],
        ];
        for (let i = -4; i <= 4; i++) {
            result.push([[i * .59, 18.1, 4], [.09, 1.2, .13], '#525b55']);
        }
        for (let i = 0; i < 7; i++) {
            for (const side of [-1, 1]) result.push([[2.36 * side, 7.65, .5 + i], [.09, .68, .75], '#263c4a']);
        }
        for (let i = -2; i <= 2; i++) result.push([[i * .84, 7.65, 7.76], [.64, .69, .09], '#2c4857']);
        return result;
    }, []);
    return <group position={position} scale={low ? .72 : 1}><DetailMesh parts={parts} shadows grain="metal" /></group>;
}

export function CarrierDeck({ length = 196, width = 30, height = 8, gray = false }: { length?: number; width?: number; height?: number; gray?: boolean }) {
    const parts = useMemo<Detail[]>(() => {
        const result: Detail[] = [];
        const y = height + .47;
        for (let z = -length * .45; z < length * .47; z += 4.6) {
            result.push([[0, y, z], [width * .9, .02, .085], z % 3 > 1 ? '#67594b' : '#797268']);
        }
        for (let z = -length * .43; z < length * .43; z += 8) {
            result.push([[0, y + .02, z], [.46, .022, 4.1], '#cfc6aa']);
            for (const side of [-1, 1]) {
                result.push([[side * width * .43, y + .02, z], [.15, .022, 6.5], '#9e927b']);
                result.push([[side * width * .36, y + .018, z + 1.8], [.36, .028, .08], '#41464a']);
            }
        }
        for (const side of [-1, 1]) {
            result.push([[side * width * .45, y - 1, 2], [1.8, .37, length * .69], '#68737a']);
            result.push([[side * width * .48, y - .26, 2], [.12, .14, length * .69], '#828b8e']);
            for (let z = -length * .3; z < length * .35; z += 6) {
                result.push([[side * width * .48, y - .5, z], [.13, .7, .13], '#858d86']);
            }
        }
        for (const z of [-length * .27, length * .19]) {
            result.push([[0, y + .016, z], [11, .025, 6.8], gray ? '#646569' : '#706052']);
        }
        return result;
    }, [length, width, height, gray]);
    return (
        <>
            <Hull length={length - 8} width={width * .88} height={height} color={gray ? '#59615c' : '#5f6f7b'} deckColor={gray ? '#777367' : '#99866c'} carrier />
            <DetailMesh parts={parts} grain="none" />
        </>
    );
}

export function ShipMotion({ position, rotation = 0, speed = 0, travel = 40, storm = false, turn = 0, children }: {
    position: Vec3; rotation?: number; speed?: number; travel?: number; storm?: boolean; turn?: number; children: ReactNode;
}) {
    const ref = useRef<THREE.Group>(null);
    const time = useRef(0);
    useFrame((_, delta) => {
        time.current += Math.min(delta, .1);
        const t = time.current;
        if (!ref.current) return;
        const distance = travel * (1 - Math.exp(-t * Math.abs(speed) / travel)) * Math.sign(speed);
        const heading = rotation + turn * (1 - Math.exp(-t * .24));
        ref.current.position.set(position[0] + Math.sin(heading) * distance,
            position[1] + Math.sin(t * 1.5 + position[0]) * (storm ? .72 : .14),
            position[2] + Math.cos(heading) * distance);
        ref.current.rotation.set(Math.sin(t * 1.22 + position[2]) * (storm ? .07 : .012), heading,
            Math.cos(t * 1.7 + position[0]) * (storm ? .045 : .01));
    });
    return <group ref={ref} position={position} rotation={[0, rotation, 0]}>{children}</group>;
}

export function PacificCarrier({ position, rotation, burning = false }: { position: Vec3; rotation: number; burning?: boolean }) {
    const trim = useMemo<Detail[]>(() => [
        [[0, 8.66, 55], [16, .03, 1.2], '#dbceab'],
        [[0, 8.66, 61], [16, .03, 1.2], '#dbceab'],
        [[0, 8.66, 67], [16, .03, 1.2], '#dbceab'],
    ], []);
    return (
        <ShipMotion position={position} rotation={rotation} speed={burning ? 1.4 : 2.5}>
            <CarrierDeck width={32} length={155} height={8.2} gray />
            <CarrierIsland position={[-13, 8.64, 17]} low />
            <DetailMesh parts={trim} grain="none" />
            <Wake position={[0, 1.8, 67]} length={125} width={63} />
            {burning && <>
                <Plume position={[1, 8.8, -13]} height={56} width={1.3} />
                <Plume position={[-6, 8.8, -2]} height={30} color="#5a5047" delay={.3} />
                <pointLight position={[0, 12, -12]} color="#ff6725" intensity={1650} distance={47} />
                {[-5, 0, 4].map((x, i) => (
                    <mesh key={x} position={[x, 9.3, -13]} scale={[1.4, 1.2 + i, 2.3]}>
                        <icosahedronGeometry args={[1, 0]} />
                        <meshBasicMaterial color={i % 2 ? '#ffb15a' : '#ed5026'} />
                    </mesh>
                ))}
            </>}
        </ShipMotion>
    );
}
