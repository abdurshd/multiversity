import { Matrix4, Plane, Vector3, Vector4, type PerspectiveCamera, type Texture } from 'three';

/** Shared by every reflecting surface. Mode 0: no picture. 1: picture ready. 2: the picture is being drawn, so the surface itself stays out of it. */
export const mirror = {
    map: { value: null as Texture | null },
    matrix: { value: new Matrix4() },
    mode: { value: 0 },
};

const flip = new Matrix4(), plane = new Plane(), clip = new Vector4(), corner = new Vector4(), up = new Vector3(0, 1, 0), at = new Vector3();
const HALF = new Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
const TURN = new Matrix4().makeScale(1, -1, 1);

/** Places `lens` under the level `y`, looking up along the mirrored line of sight of `camera`. */
export function underside(camera: PerspectiveCamera, lens: PerspectiveCamera, y: number) {
    camera.updateMatrixWorld();
    // mirrored in the level, then turned over within the lens so that triangles keep their winding
    flip.set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1);
    lens.matrixAutoUpdate = false;
    lens.matrixWorldAutoUpdate = false;
    lens.matrixWorld.copy(flip).multiply(camera.matrixWorld).multiply(TURN);
    lens.matrixWorldInverse.copy(lens.matrixWorld).invert();
    lens.near = camera.near;
    lens.far = camera.far;
    // a view shifted sideways or up for the panels must shift the other way here
    lens.projectionMatrix.copy(camera.projectionMatrix);
    lens.projectionMatrix.elements[9] *= -1;
    mirror.matrix.value.copy(HALF).multiply(lens.projectionMatrix).multiply(lens.matrixWorldInverse);
    // nothing below the surface may show: the near plane is laid along it (Lengyel, "Oblique View Frustum")
    plane.setFromNormalAndCoplanarPoint(up, at.set(0, y, 0)).applyMatrix4(lens.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const e = lens.projectionMatrix.elements;
    corner.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    clip.multiplyScalar(2 / clip.dot(corner));
    e[2] = clip.x;
    e[6] = clip.y;
    e[10] = clip.z + 1 - .003;
    e[14] = clip.w;
    lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();
}
