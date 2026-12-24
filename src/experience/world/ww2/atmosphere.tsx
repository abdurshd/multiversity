import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';
import type { Vec3 } from '../../types';

export function Water({ color, y, z, size, shore = false, rough = false, depth = size }: {
    color: string; y: number; z: number; size: number; shore?: boolean; rough?: boolean; depth?: number;
}) {
    const uniforms = useMemo(() => ({
        ink: { value: new THREE.Color(color) },
        time: { value: 0 }, shore: { value: shore ? 1 : 0 }, swell: { value: rough ? 1.8 : 0.7 },
    }), [color, shore, rough]);
    useFrame(({ clock }) => { uniforms.time.value = clock.elapsedTime; });
    return (
        <mesh position={[0, y, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[size, depth, 40, 72]} />
            <shaderMaterial uniforms={uniforms} vertexShader={`
                uniform float time, swell;
                varying vec3 world;
                void main() {
                    world = (modelMatrix * vec4(position, 1.)).xyz;
                    world.y += swell * (sin(world.z*.14 + world.x*.065 + time*1.3) + .45*sin(world.x*.21 - world.z*.26 + time));
                    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
                }
            `} fragmentShader={`
                uniform vec3 ink;
                uniform float time, shore, swell;
                varying vec3 world;
                float bank(float x) { return 76. + 4.*sin(x*.035) + 2.*sin(x*.087); }
                void main() {
                    float distanceToBeach = world.z - bank(world.x);
                    float tide = 1.2*sin(time*.85 + world.x*.022);
                    if (shore > .5 && distanceToBeach < tide) discard;
                    vec2 p = world.xz;
                    float a = sin(p.y*.34 + p.x*.15 + time*1.6 + sin(p.x*.17 - time)*1.25);
                    float b = sin(p.x*.49 - p.y*.83 + time + .8*cos(p.y*.21));
                    float c = sin(p.x*.84 + p.y*1.14 + time*1.7);
                    float crest = smoothstep(.76, 1.22, a*.64 + b*.37 + c*.22);
                    float angle = 1. - abs(normalize(cameraPosition - world).y);
                    float distanceFade = exp(-length(cameraPosition - world)*.003);
                    vec3 pigment = ink * (.71 + .18*a + .08*b) + vec3(.066,.12,.15)*pow(angle,4.);
                    pigment += vec3(.26,.34,.34) * crest * swell * distanceFade;
                    if (shore > .5) {
                        float edge = distanceToBeach - tide;
                        float froth = 1. - smoothstep(.4, 4.2 + b, edge);
                        float breakers = sin(edge * .43 + a * .36 + time * 1.7);
                        froth += smoothstep(.66, .98, breakers) * (1.-smoothstep(8.,40.,edge)) * .82;
                        froth += smoothstep(.87, 1., a*.8 + b*.2) * (1. - smoothstep(3., 16., edge)) * .58;
                        pigment = mix(pigment,vec3(.81,.94,.96),clamp(froth * (.8 + .2*c),0.,.92));
                    }
                    gl_FragColor = vec4(pigment,1.);
                    #include <tonemapping_fragment>
                    #include <colorspace_fragment>
                }
            `} />
        </mesh>
    );
}

export function Plume({ position, height, color = '#413c3b', width = 1, delay = 0 }: {
    position: Vec3; height: number; color?: string; width?: number; delay?: number;
}) {
    const ref = useRef<THREE.Group>(null);
    const puffs = useMemo(() => {
        const rand = mulberry32(38);
        return Array.from({ length: 12 }, (_, index) => ({
            material: new THREE.SpriteMaterial({
                color, map: softSprite(), transparent: true, depthWrite: false, opacity: 0,
                rotation: rand() * Math.PI,
            }),
            spread: rand() - .5, phase: index / 12,
        }));
    }, [color]);
    useEffect(() => () => { puffs.forEach(({ material }) => material.dispose()); }, [puffs]);
    const age = useRef(0);
    useFrame((_, delta) => {
        age.current += Math.min(delta, 0.1);
        if (!ref.current) return;
        for (const [index, sprite] of ref.current.children.entries()) {
            const { material, spread, phase } = puffs[index];
            const life = (phase + age.current * .16) % 1;
            const scale = height * (.11 + life * .42) * width;
            sprite.position.set(height * (life * life * .7 + spread * life * .27), life * height, spread * life * height * .46);
            sprite.scale.set(scale, scale * .85, 1);
            material.opacity = age.current < delay ? 0 : Math.min(1, life * 9) * Math.pow(1 - life, .8) * .66;
        }
    });
    return <group ref={ref} position={position}>{puffs.map(({ material, phase }) => <sprite key={phase} material={material} />)}</group>;
}

export function Rain({ center, span = 95 }: { center: Vec3; span?: number }) {
    const ref = useRef<THREE.LineSegments>(null);
    const { offsets, positions } = useMemo(() => {
        const rand = mulberry32(948);
        return {
            offsets: Array.from({ length: 540 }, () => [rand(), rand(), rand()]),
            positions: new Float32Array(540 * 6),
        };
    }, []);
    useFrame(({ clock }) => {
        const attr = ref.current?.geometry.getAttribute('position');
        if (!attr) return;
        const t = clock.elapsedTime;
        for (const [index, [px, py, pz]] of offsets.entries()) {
            const x = ((px + t * .19) % 1 - .5) * span;
            const y = ((py + t * .55) % 1) * 46;
            const z = (pz - .5) * span;
            attr.setXYZ(index * 2, x, 46 - y, z);
            attr.setXYZ(index * 2 + 1, x + .52, 45 - y, z + .16);
        }
        attr.needsUpdate = true;
    });
    return (
        <lineSegments ref={ref} position={center} frustumCulled={false}>
            <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
            <lineBasicMaterial color="#b3c5d7" transparent opacity={.28} depthWrite={false} />
        </lineSegments>
    );
}
