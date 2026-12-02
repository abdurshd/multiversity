import { useLayoutEffect, useMemo, useRef } from 'react';
import { InstancedMesh, Object3D } from 'three';

type Patch = [x: number, y: number, z: number, width: number, depth: number];

export function ContactPatches({ patches, strength = .23 }: { patches: Patch[]; strength?: number }) {
    const mesh = useRef<InstancedMesh>(null);
    const uniforms = useMemo(() => ({ strength: { value: strength } }), [strength]);
    useLayoutEffect(() => {
        const instanced = mesh.current;
        if (!instanced) return;
        const patch = new Object3D();
        patch.rotation.x = -Math.PI / 2;
        for (const [index, [x, y, z, width, depth]] of patches.entries()) {
            patch.position.set(x, y, z);
            patch.scale.set(width, depth, 1);
            patch.updateMatrix();
            instanced.setMatrixAt(index, patch.matrix);
        }
        instanced.instanceMatrix.needsUpdate = true;
    }, [patches]);
    return <instancedMesh ref={mesh} args={[undefined, undefined, patches.length]} frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial transparent depthWrite={false} uniforms={uniforms}
            vertexShader={`
                varying vec2 patchUv;
                void main() {
                    patchUv = uv * 2.0 - 1.0;
                    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
                }
            `}
            fragmentShader={`
                uniform float strength;
                varying vec2 patchUv;
                void main() {
                    float weight = 1.0 - smoothstep(0.05, 1.0, length(patchUv));
                    gl_FragColor = vec4(0.15, 0.19, 0.24, weight * weight * strength);
                }
            `}
        />
    </instancedMesh>;
}
