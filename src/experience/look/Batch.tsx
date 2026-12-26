/* Draws everything that stands still in a few strokes. The parts of a set stay where they are in the scene; the copies here are
   drawn in their place, joined by material. A part that starts to move, fades or leaves is given back to itself at once. */
import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
    Box3, BufferAttribute, BufferGeometry, Color, Group, Matrix3, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Vector3, type InstancedMesh, type InterleavedBufferAttribute, type Object3D, type Texture,
} from 'three';
import { cut } from '../director/cut';
import { Groves, isWood, standing } from './grove';

/** Corners one piece may have before it is worth asking whether the eye or the sun sees it at all. */
const PIECE = 48000;
const LARGEST = 14000, FULL = 260000, KNOWN = new Set(['position', 'normal', 'uv', 'color']);
type Plain = MeshStandardMaterial | MeshBasicMaterial;

interface Part {
    mesh: Mesh<BufferGeometry, Plain>;
    material: Plain; shape: BufferGeometry;
    layers: number; place: Matrix4; from: number; count: number;
    glow: number; opacity: number; colour: number;
}
interface Sheaf { mesh: Mesh; parts: Part[] }

const print = (t: Texture | null | undefined) => t ? `${t.source.uuid},${t.repeat.x},${t.repeat.y},${t.offset.x},${t.offset.y},${t.rotation},${t.wrapS},${t.channel},${t.userData.relief ?? ''}` : '';

/** Two materials with the same mark look the same but for their colour. */
function mark(m: Plain) {
    const shared = [m.type, m.side, m.alphaTest, m.fog, m.toneMapped, m.vertexColors, m.polygonOffset, m.depthWrite, m.depthTest, print(m.map), print(m.alphaMap), print(m.aoMap), print(m.lightMap)];
    if (m instanceof MeshBasicMaterial) return shared.join('|');
    return [...shared, m.roughness, m.metalness, m.flatShading, m.envMapIntensity, m.emissive.getHex(), m.emissiveIntensity, print(m.emissiveMap), print(m.normalMap), m.normalScale.x, print(m.bumpMap), m.bumpScale, print(m.roughnessMap),
        print(m.metalnessMap), m.userData.grain ?? '', m.userData.finished ?? '', m.name].join('|');
}

const own = (o: object, key: string) => Object.prototype.hasOwnProperty.call(o, key);
const glowOf = (m: Plain) => m instanceof MeshStandardMaterial ? m.emissiveIntensity * (1 + m.emissive.getHex()) : 0;

function plain(o: Object3D): o is Mesh<BufferGeometry, Plain> {
    const mesh = o as Mesh & { isInstancedMesh?: boolean; isSkinnedMesh?: boolean; isBatchedMesh?: boolean };
    if (!mesh.isMesh || mesh.isInstancedMesh || mesh.isSkinnedMesh || mesh.isBatchedMesh || Array.isArray(mesh.material) || mesh.renderOrder || mesh.layers.mask !== 1 || mesh.userData.twin || mesh.userData.airy) return false;
    const m = mesh.material, g = mesh.geometry;
    if (m.type !== 'MeshStandardMaterial' && m.type !== 'MeshBasicMaterial' || m.transparent || !m.visible || own(m, 'onBeforeCompile') || m.userData.grain === 'ground' || mesh.customDepthMaterial || own(mesh, 'onBeforeRender')) return false;
    const { position, normal } = g.attributes;
    return !!position && !!normal && position.count <= LARGEST && !Object.keys(g.morphAttributes).length && g.drawRange.count === Infinity && g.drawRange.start === 0 && Object.keys(g.attributes).every(name => KNOWN.has(name));
}

/** Whether a press on it, or on what it belongs to, means something. */
function handled(o: Object3D | null) {
    for (; o; o = o.parent) if ((o as Object3D & { __r3f?: { eventCount?: number } }).__r3f?.eventCount) return true;
    return false;
}

const cornersOf = ({ shape }: Part) => shape.index?.count ?? shape.attributes.position.count;
const middles = new Box3(), across = new Vector3();

/** Parts that stand near each other stay together, so that what lies behind the eye can be left out. */
function pieces(parts: { part: Part; middle: Vector3 }[]): Part[][] {
    const whole = parts.reduce((sum, { part }) => sum + cornersOf(part), 0);
    if (whole <= PIECE || parts.length < 4) return [parts.map(({ part }) => part)];
    middles.setFromPoints(parts.map(({ middle }) => middle)).getSize(across);
    const along = across.x > across.z ? 'x' : 'z';
    if (across[along] < 1) return [parts.map(({ part }) => part)];
    parts.sort((a, b) => a.middle[along] - b.middle[along]);
    let half = 0, i = 0;
    while (i < parts.length - 1 && half < whole / 2) half += cornersOf(parts[i++].part);
    return [...pieces(parts.slice(0, i)), ...pieces(parts.slice(i))];
}

function middleOf({ shape, place }: Part) {
    if (!shape.boundingSphere) shape.computeBoundingSphere();
    return shape.boundingSphere!.center.clone().applyMatrix4(place);
}

const p = new Vector3(), n = new Vector3(), turn = new Matrix3(), size = new Vector3(), tint = new Color();

function join(parts: Part[], keep: boolean) {
    let vertices = 0, corners = 0;
    for (const { shape } of parts) { vertices += shape.attributes.position.count; corners += shape.index?.count ?? shape.attributes.position.count; }
    const at = new Float32Array(vertices * 3), out = new Float32Array(vertices * 3), uv = new Float32Array(vertices * 2), paint = keep ? null : new Float32Array(vertices * 3), index = new Uint32Array(corners);
    // the grain of a surface lies in the part's own space
    const grainAt = new Float32Array(vertices * 3), grainOut = new Float32Array(vertices * 3);
    let v = 0, c = 0, mapped = false, coloured = false;
    for (const part of parts) {
        const { shape, place, material } = part, { position, normal, uv: sheet, color } = shape.attributes as Record<string, BufferAttribute | InterleavedBufferAttribute | undefined> & { position: BufferAttribute; normal: BufferAttribute };
        turn.getNormalMatrix(place);
        size.setFromMatrixScale(place);
        tint.copy(material.color);
        const mirrored = place.determinant() < 0;
        for (let i = 0; i < position.count; i++) {
            const k = (v + i) * 3;
            p.fromBufferAttribute(position, i);
            grainAt[k] = p.x * size.x; grainAt[k + 1] = p.y * size.y; grainAt[k + 2] = p.z * size.z;
            p.applyMatrix4(place).toArray(at, k);
            n.fromBufferAttribute(normal, i);
            grainOut[k] = n.x / size.x; grainOut[k + 1] = n.y / size.y; grainOut[k + 2] = n.z / size.z;
            n.applyMatrix3(turn).normalize().toArray(out, k);
            if (sheet) { uv[(v + i) * 2] = sheet.getX(i); uv[(v + i) * 2 + 1] = sheet.getY(i); mapped = true; }
            if (paint) {
                const own = material.vertexColors && color;
                paint[k] = tint.r * (own ? own.getX(i) : 1); paint[k + 1] = tint.g * (own ? own.getY(i) : 1); paint[k + 2] = tint.b * (own ? own.getZ(i) : 1);
                coloured = true;
            }
        }
        part.from = c;
        part.count = shape.index?.count ?? position.count;
        for (let i = 0; i < part.count; i++) {
            const j = mirrored ? i - i % 3 + (3 - i % 3) % 3 : i;
            index[c + i] = v + (shape.index ? shape.index.getX(j) : j);
        }
        v += position.count;
        c += part.count;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(at, 3));
    g.setAttribute('normal', new BufferAttribute(out, 3));
    if (mapped) g.setAttribute('uv', new BufferAttribute(uv, 2));
    if (paint && coloured) g.setAttribute('color', new BufferAttribute(paint, 3));
    g.setAttribute('grainAt', new BufferAttribute(grainAt, 3));
    g.setAttribute('grainOut', new BufferAttribute(grainOut, 3));
    g.setIndex(new BufferAttribute(index, 1));
    g.computeBoundingSphere();
    return g;
}

/** Joins the parts of every scene once they have come to rest. */
export function Batch() {
    const scene = useThree(s => s.scene);
    const home = useMemo(() => { const g = new Group(); g.matrixAutoUpdate = false; g.name = 'still'; return g; }, []);
    const state = useMemo(() => ({ sheaves: [] as Sheaf[], seen: new WeakMap<Mesh, Matrix4>(), lively: new WeakMap<Mesh, number>(), wait: .05, groves: new Groves(home) }), [home]);

    useEffect(() => { if (import.meta.env.DEV) Object.assign(window, { stage: { scene, state } }); }, [scene, state]);
    useEffect(() => () => {
        for (const { mesh, parts } of state.sheaves) {
            for (const part of parts) part.mesh.layers.mask = part.layers;
            home.remove(mesh); mesh.geometry.dispose(); (mesh.material as Plain).dispose();
        }
        state.sheaves = [];
        state.groves.clear();
    }, [state, home]);

    // runs last of all that moves things, first of all that draws
    useFrame((_, delta) => {
        for (const sheaf of state.sheaves) {
            const index = sheaf.mesh.geometry.index!;
            let changed = false;
            sheaf.parts = sheaf.parts.filter(part => {
                const { mesh, material, shape, place } = part, now = mesh.matrixWorld.elements, was = place.elements;
                const same = mesh.material === material && mesh.geometry === shape && material.opacity === part.opacity && material.color.getHex() === part.colour && glowOf(material) === part.glow
                    && now[12] === was[12] && now[13] === was[13] && now[14] === was[14] && now[0] === was[0] && now[5] === was[5] && now[8] === was[8] && now[1] === was[1] && mesh.castShadow === sheaf.mesh.castShadow && standing(mesh, scene);
                if (same) return true;
                mesh.layers.mask = part.layers;
                state.lively.set(mesh, (state.lively.get(mesh) ?? 0) + 1);
                (index.array as Uint32Array).fill(0, part.from, part.from + part.count);
                changed = true;
                return false;
            });
            if (changed) index.needsUpdate = true;
        }
        if (state.sheaves.some(sheaf => !sheaf.parts.length)) state.sheaves = state.sheaves.filter(sheaf => {
            if (sheaf.parts.length) return true;
            const { mesh } = sheaf;
            home.remove(mesh);
            mesh.geometry.dispose();
            if (!state.sheaves.some(other => other.parts.length && other.mesh.material === mesh.material)) (mesh.material as Plain).dispose();
            return false;
        });

        state.groves.check(scene);

        state.wait -= Math.min(delta, .1);
        if (state.wait > 0 || !cut.shown) return;
        state.wait = cut.closed || !cut.warm ? .1 : .7;
        const heaps = new Map<string, Part[]>(), woods: InstancedMesh[] = [];
        scene.traverseVisible(o => {
            const wood = isWood(o);
            if (!wood && !plain(o) || (state.lively.get(o) ?? 0) > 2 || handled(o)) return;
            const before = state.seen.get(o);
            if (!before || !before.equals(o.matrixWorld)) { state.seen.set(o, (before ?? new Matrix4()).copy(o.matrixWorld)); return; }
            if (wood) { woods.push(o); return; }
            const material = o.material, key = `${mark(material)}|${o.castShadow}|${o.receiveShadow}`;
            const heap = heaps.get(key);
            const part: Part = { mesh: o, material, shape: o.geometry, layers: o.layers.mask, place: o.matrixWorld.clone(), from: 0, count: 0, glow: glowOf(material), opacity: material.opacity, colour: material.color.getHex() };
            if (heap) heap.push(part); else heaps.set(key, [part]);
        });
        state.groves.gather(woods);
        for (const heap of heaps.values()) {
            if (heap.length < 3) continue;
            // one heap at a time, no larger than a card likes to swallow
            const parts: Part[] = [];
            let vertices = 0;
            for (const part of heap) {
                vertices += part.shape.attributes.position.count;
                if (vertices > FULL) break;
                parts.push(part);
            }
            if (parts.length < 3) continue;
            const [{ material: first, mesh: { castShadow, receiveShadow } }] = parts, material = first.clone();
            material.color.set('#ffffff');
            material.vertexColors = true;
            material.userData = { ...first.userData, joined: true };
            for (const piece of pieces(parts.map(part => ({ part, middle: middleOf(part) })))) {
                if (piece.length < 2) continue;
                const mesh = new Mesh(join(piece, false), material);
                mesh.castShadow = castShadow;
                mesh.receiveShadow = receiveShadow;
                mesh.matrixAutoUpdate = false;
                mesh.userData.twin = true;
                for (const part of piece) part.mesh.layers.mask = 0;
                home.add(mesh);
                state.sheaves.push({ mesh, parts: piece });
            }
        }
    }, .5);
    return <primitive object={home} />;
}
