import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Vec3 } from '../../types';

export type Finish = 'matte' | 'polished' | 'metal' | 'lit';
export type Part = { finish: Finish; geometry: THREE.BufferGeometry };

export const palette = {
    snow: '#d9e3ea', powder: '#eaf0f5', granite: '#879299', graniteDark: '#606b72',
    plaster: '#b49368', trim: '#d4c5a3', shadow: '#696457', glass: '#3c566c',
    slate: '#475562', iron: '#2c3540', gold: '#b99253', brass: '#957348',
    oak: '#654131', darkOak: '#402b24', oakEdge: '#9d7150',
    teal: '#49625c', red: '#813d3f', wax: '#8d2735', paper: '#e6c99a',
    ink: '#6b4e3a', bronze: '#477c73', lantern: '#ffb955',
};

export function seeded(seed: number) {
    return () => {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        return seed / 4294967296;
    };
}

export function geometryBuilder() {
    const parts = new Map<Finish, THREE.BufferGeometry[]>();
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const scale = new THREE.Vector3(1, 1, 1);
    const color = new THREE.Color();

    function add(geometry: THREE.BufferGeometry, swatch: string, p: Vec3, r: Vec3 = [0, 0, 0], finish: Finish = 'matte') {
        const flat = geometry.index ? geometry.toNonIndexed() : geometry;
        if (flat !== geometry) geometry.dispose();
        matrix.compose(position.set(...p), quaternion.setFromEuler(euler.set(...r)), scale);
        flat.applyMatrix4(matrix);
        color.set(swatch);
        const values = new Float32Array(flat.attributes.position.count * 3);
        for (let i = 0; i < values.length; i += 3) color.toArray(values, i);
        flat.setAttribute('color', new THREE.BufferAttribute(values, 3));
        const batch = parts.get(finish);
        if (batch) batch.push(flat);
        else parts.set(finish, [flat]);
    }

    function box(swatch: string, size: Vec3, p: Vec3, r?: Vec3, finish?: Finish) {
        add(new THREE.BoxGeometry(...size), swatch, p, r, finish);
    }

    function oval(swatch: string, size: Vec3, p: Vec3, r?: Vec3, finish?: Finish) {
        const radius = Math.max(...size);
        const segments = radius < .26 ? 7 : radius < .63 ? 10 : 14;
        add(new THREE.SphereGeometry(1, segments, Math.ceil(segments * .64)).scale(...size), swatch, p, r, finish);
    }

    function column(swatch: string, top: number, base: number, height: number, p: Vec3, sides = 12, r?: Vec3, finish?: Finish) {
        add(new THREE.CylinderGeometry(top, base, height, sides), swatch, p, r, finish);
    }

    function beam(swatch: string, from: Vec3, to: Vec3, base: number, top = base, finish?: Finish) {
        const a = new THREE.Vector3(...from);
        const b = new THREE.Vector3(...to);
        const direction = b.clone().sub(a);
        const rotation = new THREE.Euler().setFromQuaternion(new THREE.Quaternion()
            .setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize()));
        column(swatch, top, base, direction.length(), a.lerp(b, .5).toArray(), 8, [rotation.x, rotation.y, rotation.z], finish);
    }

    function profile(swatch: string, outline: [number, number][], depth: number, p: Vec3, r?: Vec3) {
        const shape = new THREE.Shape();
        outline.forEach(([x, y], index) => index ? shape.lineTo(x, y) : shape.moveTo(x, y));
        shape.closePath();
        add(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), swatch, p, r);
    }

    function build(): Part[] {
        return Array.from(parts, ([finish, batch]) => {
            const geometry = mergeGeometries(batch);
            batch.forEach((part) => part.dispose());
            if (!geometry) throw new Error('Unable to merge Russia world geometry');
            return { finish, geometry };
        });
    }

    return { add, box, oval, column, beam, profile, build };
}

export type Builder = ReturnType<typeof geometryBuilder>;

