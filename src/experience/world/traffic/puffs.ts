/* Dust from wheels, spray from puddles, snow, breath and the smoke of chimneys: soft spots that grow and fade, all in one draw. */
import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, NormalBlending, Points, ShaderMaterial } from 'three';
import { picture } from '../../look/pace';
import { softSprite } from '../textures';

const ROOM = 150;
const tone = new Color();

export class Puffs {
    readonly points: Points;
    private next = 0;
    private age = new Float32Array(ROOM).fill(9);
    private life = new Float32Array(ROOM).fill(1);
    private move = new Float32Array(ROOM * 3);
    private from = new Float32Array(ROOM);
    private to = new Float32Array(ROOM);
    private thick = new Float32Array(ROOM);
    private fall = new Float32Array(ROOM);
    private at = new Float32Array(ROOM * 3);
    private look = new Float32Array(ROOM * 2);
    private paint = new Float32Array(ROOM * 3);

    constructor() {
        const shape = new BufferGeometry();
        for (const [name, data, size] of [['position', this.at, 3], ['look', this.look, 2], ['paint', this.paint, 3]] as const) shape.setAttribute(name, new BufferAttribute(data, size).setUsage(DynamicDrawUsage));
        this.points = new Points(shape, new ShaderMaterial({
            uniforms: { spot: { value: softSprite() }, view: { value: 900 } }, transparent: true, depthWrite: false, blending: NormalBlending,
            vertexShader: 'attribute vec2 look; attribute vec3 paint; uniform float view; varying float vThick; varying vec3 vPaint; void main() { vThick = look.y; vPaint = paint; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = min(380., look.x * view / max(.1, -p.z)); }',
            fragmentShader: 'uniform sampler2D spot; varying float vThick; varying vec3 vPaint; void main() { float a = texture2D(spot, gl_PointCoord).a * vThick; if (a < .004) discard; gl_FragColor = vec4(vPaint, a); #include <colorspace_fragment>\n }'.replace(' #include', '\n#include'),
        }));
        this.points.frustumCulled = false;
        this.points.renderOrder = 3;
        this.points.userData.passable = true;
    }

    /** One soft spot at x, y, z that drifts with vx, vy, vz, grows from one size to another and is gone after `life` seconds. */
    puff(x: number, y: number, z: number, vx: number, vy: number, vz: number, small: number, large: number, life: number, thick: number, colour: string, fall = 0) {
        const i = this.next = (this.next + 1) % ROOM, a = i * 3;
        this.at[a] = x; this.at[a + 1] = y; this.at[a + 2] = z;
        this.move[a] = vx; this.move[a + 1] = vy; this.move[a + 2] = vz;
        this.from[i] = small; this.to[i] = large; this.life[i] = life; this.thick[i] = thick; this.fall[i] = fall; this.age[i] = 0;
        tone.set(colour); this.paint[a] = tone.r; this.paint[a + 1] = tone.g; this.paint[a + 2] = tone.b;
    }

    run(dt: number, view: number) {
        for (let i = 0; i < ROOM; i++) {
            const k = this.age[i] / this.life[i];
            if (k >= 1) { this.look[i * 2 + 1] = 0; continue; }
            this.age[i] += dt;
            const a = i * 3, slow = Math.exp(-dt * .9);
            this.move[a + 1] -= this.fall[i] * dt;
            for (let c = 0; c < 3; c++) { this.at[a + c] += this.move[a + c] * dt; this.move[a + c] *= slow; }
            this.look[i * 2] = this.from[i] + (this.to[i] - this.from[i]) * Math.sqrt(k);
            this.look[i * 2 + 1] = this.thick[i] * Math.min(1, k * 7) * (1 - k) ** 1.4;
        }
        (this.points.material as ShaderMaterial).uniforms.view.value = view * picture.share;
        for (const name of ['position', 'look', 'paint']) this.points.geometry.attributes[name].needsUpdate = true;
    }

    dispose() { this.points.geometry.dispose(); (this.points.material as ShaderMaterial).dispose(); }
}
