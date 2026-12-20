import { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type V3 = [number, number, number];

/** Bake the small, opaque pieces of a set into one vertex-colored mesh. */
class SetPieces {
    private pieces: THREE.BufferGeometry[] = [];

    add(color: string, source: THREE.BufferGeometry, position: V3, rotation: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]) {
        const g = source.index ? source.toNonIndexed() : source;
        if (g !== source) source.dispose();
        const matrix = new THREE.Matrix4().compose(
            new THREE.Vector3(...position),
            new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
            new THREE.Vector3(...scale),
        );
        g.applyMatrix4(matrix);
        const tint = new THREE.Color(color);
        const colors = new Float32Array(g.attributes.position.count * 3);
        for (let i = 0; i < colors.length; i += 3) tint.toArray(colors, i);
        g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        this.pieces.push(g);
    }

    box(color: string, size: V3, p: V3, r?: V3) {
        this.add(color, new THREE.BoxGeometry(...size), p, r);
    }

    cylinder(color: string, top: number, base: number, height: number, p: V3, sides = 12) {
        this.add(color, new THREE.CylinderGeometry(top, base, height, sides), p);
    }

    orb(color: string, size: V3, p: V3, rotation?: V3) {
        this.add(color, new THREE.SphereGeometry(1, 12, 8), p, rotation, size);
    }

    rod(color: string, a: V3, b: V3, radius: number) {
        const start = new THREE.Vector3(...a);
        const end = new THREE.Vector3(...b);
        const axis = end.clone().sub(start);
        const center = start.lerp(end, 0.5);
        const rotation = new THREE.Euler().setFromQuaternion(
            new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.clone().normalize()),
        );
        this.add(
            color,
            new THREE.CylinderGeometry(radius, radius, axis.length(), 5),
            [center.x, center.y, center.z],
            [rotation.x, rotation.y, rotation.z],
        );
    }

    finish() {
        const geometry = mergeGeometries(this.pieces);
        this.pieces.forEach((piece) => piece.dispose());
        if (!geometry) throw new Error('Unable to merge Timur set geometry');
        return geometry;
    }
}

export function TimurSet({ build, shadows = false }: { build: () => THREE.BufferGeometry; shadows?: boolean }) {
    const geometry = useMemo(build, [build]);
    useEffect(() => () => geometry.dispose(), [geometry]);
    return (
        <mesh geometry={geometry} castShadow={shadows} receiveShadow>
            <meshStandardMaterial vertexColors roughness={0.89} side={THREE.DoubleSide} />
        </mesh>
    );
}

export { SetPieces };
