import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { mulberry32 } from '../parts';
import { softSprite } from '../textures';

const atmosphere = {
    town: { zenith: '#313550', horizon: '#ac6b52', haze: '#93776f', near: 105, far: 360 },
    city: { zenith: '#6d8faf', horizon: '#d7c6ab', haze: '#c9baa4', near: 140, far: 400 },
    harbor: { zenith: '#2d3a57', horizon: '#aa785e', haze: '#887571', near: 105, far: 380 },
    battle: { zenith: '#6f8fa8', horizon: '#d2c4a4', haze: '#c2b69b', near: 108, far: 344 },
};

export function CivilAtmosphere({ place }: { place: keyof typeof atmosphere }) {
    const scene = useThree(s => s.scene);
    const look = atmosphere[place];
    useEffect(() => {
        const previous = scene.fog;
        const local = new THREE.Fog(look.haze, look.near, look.far);
        scene.fog = local;
        return () => { if (scene.fog === local) scene.fog = previous; };
    }, [look, scene]);
    const uniforms = useMemo(() => ({
        zenith: { value: new THREE.Color(look.zenith) },
        horizon: { value: new THREE.Color(look.horizon) },
    }), [look]);
    const stars = useMemo(() => {
        const random = mulberry32(1860);
        const points = new Float32Array(260 * 3);
        for (let i = 0; i < points.length; i += 3) {
            const side = random() * Math.PI * 2;
            const up = 0.23 + random() * 1.2;
            points[i] = 658 * Math.cos(side) * Math.cos(up);
            points[i + 1] = 658 * Math.sin(up);
            points[i + 2] = 658 * Math.sin(side) * Math.cos(up);
        }
        return points;
    }, []);
    return <group>
        <mesh frustumCulled={false}>
            <sphereGeometry args={[680, 32, 18]} />
            <shaderMaterial fog={false} side={THREE.BackSide} uniforms={uniforms}
                vertexShader={`
                    varying vec3 ray;
                    void main() {
                        ray = position;
                        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                    }
                `}
                fragmentShader={`
                    varying vec3 ray;
                    uniform vec3 zenith;
                    uniform vec3 horizon;
                    void main() {
                        vec3 dir = normalize(ray);
                        float h = max(0.0, dir.y);
                        float feather = smoothstep(-0.02, 0.79, h);
                        vec3 sky = mix(horizon, zenith, feather);
                        float bands = cos(dir.x * 13.0 - h * 28.0)
                            * sin(dir.z * 7.0 + dir.x * 4.0 - h * 26.0);
                        sky += vec3(0.10, 0.077, 0.057) * smoothstep(0.38, 0.95, bands)
                            * smoothstep(0.02, 0.13, h) * (1.0 - smoothstep(0.23, 0.62, h));
                        gl_FragColor = vec4(sky, 1.0);
                        #include <tonemapping_fragment>
                        #include <colorspace_fragment>
                    }
                `} />
        </mesh>
        {place === 'town' && <points>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[stars, 3]} />
            </bufferGeometry>
            <pointsMaterial map={softSprite()} color="#dfdbd8" size={1.8} transparent opacity={0.64} fog={false} depthWrite={false} />
        </points>}
    </group>;
}
