/* Everything that moves in a street, drawn in one go: many shapes and many copies of each in a single mesh. */
import { BatchedMesh, DoubleSide, Matrix4, MeshStandardMaterial, type BufferGeometry, type Texture } from 'three';

const NOWHERE = new Matrix4().makeScale(0, 0, 0);

export class Stock {
    private shapes: BufferGeometry[] = [];
    private known = new Map<() => BufferGeometry, number>();
    private asked: number[] = [];
    mesh: BatchedMesh | null = null;

    /** Asks for one more copy of a shape. Shapes are built once, however many copies there are. */
    add(build: () => BufferGeometry) {
        let shape = this.known.get(build);
        if (shape === undefined) {
            const g = build(), plain = g.index ? g.toNonIndexed() : g;
            shape = this.shapes.push(plain) - 1;
            this.known.set(build, shape);
        }
        return this.asked.push(shape) - 1;
    }

    /** How high a copy reaches, in metres. Ask before `seal`. */
    top(copy: number) {
        const shape = this.shapes[this.asked[copy]];
        shape.computeBoundingBox();
        return shape.boundingBox?.max.y ?? 0;
    }

    /** Call once, when everything has been asked for. */
    seal() {
        if (!this.asked.length) return null;
        const material = new MeshStandardMaterial({ vertexColors: true, roughness: .66, metalness: .08, side: DoubleSide });
        material.userData.grain = 'none';
        const mesh = new BatchedMesh(this.asked.length, this.shapes.reduce((n, g) => n + g.attributes.position.count, 0), 0, material);
        const ids = this.shapes.map(g => mesh.addGeometry(g));
        for (const shape of this.asked) mesh.setMatrixAt(mesh.addInstance(ids[shape]), NOWHERE);
        this.shapes.forEach(g => g.dispose());
        this.shapes = [];
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        mesh.sortObjects = false;
        mesh.userData.passable = mesh.userData.airy = true;
        return this.mesh = mesh;
    }

    set(copy: number, matrix: Matrix4) { this.mesh?.setMatrixAt(copy, matrix); }
    hide(copy: number) { this.mesh?.setMatrixAt(copy, NOWHERE); }

    dispose() {
        if (!this.mesh) return;
        this.mesh.geometry.dispose();
        (this.mesh.material as MeshStandardMaterial).dispose();
        // its own dispose() throws the tables of places away for good; like this a mesh that is shown again finds them
        const { _matricesTexture: places, _indirectTexture: order } = this.mesh as unknown as Record<'_matricesTexture' | '_indirectTexture', Texture | null>;
        places?.dispose();
        order?.dispose();
    }
}
